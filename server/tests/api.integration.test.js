import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import { clearTestDatabase, setupTestDatabase, teardownTestDatabase } from './setup.js';

async function registerAgent(userData) {
  const agent = request.agent(app);
  const res = await agent.post('/api/v1/auth/register').send(userData);
  return { agent, res };
}

describe('SkillSwap REST API Integration Tests', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  it('registers, prevents duplicates, logs in, rejects invalid login, and guards protected routes', async () => {
    // Protected route without cookie fails
    const unauthRes = await request(app).get('/api/v1/auth/me');
    expect(unauthRes.status).toBe(401);

    // Registration succeeds and sets httpOnly cookie
    const { agent, res: regRes } = await registerAgent({
      fullName: 'Alice Johnson',
      email: 'alice@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    expect(regRes.status).toBe(201);
    expect(regRes.body.data.user.email).toBe('alice@example.com');
    expect(regRes.body.data.user.passwordHash).toBeUndefined();
    expect(regRes.headers['set-cookie']).toBeDefined();

    // Duplicate registration fails with 409
    const dupRes = await request(app).post('/api/v1/auth/register').send({
      fullName: 'Alice Duplicate',
      email: 'alice@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    expect(dupRes.status).toBe(409);

    // Authenticated /auth/me works
    const meRes = await agent.get('/api/v1/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.fullName).toBe('Alice Johnson');

    // Invalid login fails
    const badLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'alice@example.com',
      password: 'WrongPassword1',
    });
    expect(badLogin.status).toBe(401);

    // Valid login succeeds
    const goodLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'alice@example.com',
      password: 'Password123',
    });
    expect(goodLogin.status).toBe(200);
    expect(goodLogin.body.data.user.passwordHash).toBeUndefined();
  });

  it('updates user profile, manages skills with canonical alias resolution, and prevents duplicate skills', async () => {
    const { agent } = await registerAgent({
      fullName: 'Bob Smith',
      email: 'bob@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    const profileRes = await agent.patch('/api/v1/users/me').send({
      bio: 'Backend engineer teaching Python.',
      location: { city: 'Kathmandu', country: 'Nepal' },
      languages: ['English', 'Nepali'],
      preferredMode: 'Online',
      timezone: 'Asia/Kathmandu',
      availability: [{ day: 'Sat', slot: 'Morning' }],
      onboardingCompleted: true,
    });
    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.user.location.city).toBe('Kathmandu');

    // Add offered skill using alias "python" -> canonicalizes to "Python Programming"
    const addOffered = await agent.post('/api/v1/users/me/skills/offered').send({
      skillName: 'python',
      category: 'Programming and Technology',
      proficiencyLevel: 'Advanced',
      description: 'Web backends and scripting.',
      preferredFormat: 'Online',
    });
    expect(addOffered.status).toBe(201);
    expect(addOffered.body.data.user.skillsOffered[0].canonicalSlug).toBe('python-programming');

    // Duplicate offered skill blocked
    const dupSkill = await agent.post('/api/v1/users/me/skills/offered').send({
      skillName: 'Python Programming',
      category: 'Programming and Technology',
      proficiencyLevel: 'Expert',
    });
    expect(dupSkill.status).toBe(409);

    // Add and delete wanted skill
    const addWanted = await agent.post('/api/v1/users/me/skills/wanted').send({
      skillName: 'Graphic Design',
      category: 'Design and Creativity',
      currentLevel: 'Beginner',
      learningGoal: 'Design social graphics.',
    });
    expect(addWanted.status).toBe(201);
    const wantedId = addWanted.body.data.user.skillsWanted[0]._id;

    const delRes = await agent.delete(`/api/v1/users/me/skills/${wantedId}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.data.user.skillsWanted).toHaveLength(0);
  });

  it('executes full exchange lifecycle: reciprocal matching, request, session, completion, review, and authorization checks', async () => {
    // Register User A (teaches Python, wants Graphic Design)
    const { agent: agentA, res: regA } = await registerAgent({
      fullName: 'Alice Python',
      email: 'alice.flow@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    const userAId = regA.body.data.user._id;

    // Register User B (teaches Graphic Design, wants Python)
    const { agent: agentB, res: regB } = await registerAgent({
      fullName: 'Bob Design',
      email: 'bob.flow@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    const userBId = regB.body.data.user._id;

    // Register User C (non-reciprocal: teaches Graphic Design, wants Guitar)
    const { agent: agentC } = await registerAgent({
      fullName: 'Charlie Music',
      email: 'charlie.flow@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    });

    await agentA.post('/api/v1/users/me/skills/offered').send({
      skillName: 'Python Programming',
      category: 'Programming and Technology',
      proficiencyLevel: 'Expert',
      preferredFormat: 'Online',
    });
    await agentA.post('/api/v1/users/me/skills/wanted').send({
      skillName: 'Graphic Design',
      category: 'Design and Creativity',
      currentLevel: 'Beginner',
    });

    await agentB.post('/api/v1/users/me/skills/offered').send({
      skillName: 'Graphic Design',
      category: 'Design and Creativity',
      proficiencyLevel: 'Advanced',
      preferredFormat: 'Online',
    });
    await agentB.post('/api/v1/users/me/skills/wanted').send({
      skillName: 'Python Programming',
      category: 'Programming and Technology',
      currentLevel: 'Beginner',
    });

    await agentC.post('/api/v1/users/me/skills/offered').send({
      skillName: 'Graphic Design',
      category: 'Design and Creativity',
      proficiencyLevel: 'Advanced',
    });
    await agentC.post('/api/v1/users/me/skills/wanted').send({
      skillName: 'Acoustic Guitar',
      category: 'Music and Arts',
      currentLevel: 'Beginner',
    });

    // Discover matches for A -> only Bob should appear, not Charlie or Alice
    const matchRes = await agentA.get('/api/v1/matches');
    expect(matchRes.status).toBe(200);
    expect(matchRes.body.data.matches).toHaveLength(1);
    expect(matchRes.body.data.matches[0].partner._id).toBe(userBId);
    expect(matchRes.body.data.matches[0].compatibility.score).toBeGreaterThanOrEqual(80);

    // Send exchange request A -> B
    const reqRes = await agentA.post('/api/v1/exchange-requests').send({
      recipientId: userBId,
      offeredSkillSlug: 'python-programming',
      wantedSkillSlug: 'graphic-design',
      message: 'Let us swap weekly 1-hour lessons!',
      proposedMode: 'Online',
    });
    expect(reqRes.status).toBe(201);
    const exchangeId = reqRes.body.data.exchangeRequest._id;

    // Duplicate pending request blocked
    const dupReq = await agentA.post('/api/v1/exchange-requests').send({
      recipientId: userBId,
      offeredSkillSlug: 'python-programming',
      wantedSkillSlug: 'graphic-design',
    });
    expect(dupReq.status).toBe(409);

    // Sender A cannot accept their own sent request
    const selfAccept = await agentA
      .patch(`/api/v1/exchange-requests/${exchangeId}`)
      .send({ status: 'Accepted' });
    expect(selfAccept.status).toBe(403);

    // Unrelated User C cannot view or modify request
    const cView = await agentC.get(`/api/v1/exchange-requests/${exchangeId}`);
    expect(cView.status).toBe(403);

    // Recipient B accepts request
    const acceptRes = await agentB
      .patch(`/api/v1/exchange-requests/${exchangeId}`)
      .send({ status: 'Accepted' });
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.data.exchangeRequest.status).toBe('Accepted');

    // User A proposes a session
    const sessionRes = await agentA.post('/api/v1/sessions').send({
      exchangeRequestId: exchangeId,
      title: 'Python Basics for Designers',
      skillSlug: 'python-programming',
      scheduledStart: new Date(Date.now() + 86400000).toISOString(),
      durationMinutes: 60,
      timezone: 'UTC',
      mode: 'Online',
      meetingDetails: 'https://meet.example.com/skillswap-101',
    });
    expect(sessionRes.status).toBe(201);
    const sessionId = sessionRes.body.data.session._id;

    // Review before session completion is rejected
    const earlyReview = await agentB.post(`/api/v1/sessions/${sessionId}/reviews`).send({
      rating: 5,
      comment: 'Too early!',
    });
    expect(earlyReview.status).toBe(400);

    // Unrelated User C cannot modify session
    const cSession = await agentC.patch(`/api/v1/sessions/${sessionId}`).send({ status: 'Confirmed' });
    expect(cSession.status).toBe(403);

    // Recipient B confirms session, then completes it
    const confirmRes = await agentB.patch(`/api/v1/sessions/${sessionId}`).send({ status: 'Confirmed' });
    expect(confirmRes.status).toBe(200);

    const completeRes = await agentA.patch(`/api/v1/sessions/${sessionId}`).send({ status: 'Completed' });
    expect(completeRes.status).toBe(200);

    // Both participants review once; duplicate review rejected
    const reviewB = await agentB.post(`/api/v1/sessions/${sessionId}/reviews`).send({
      rating: 5,
      comment: 'Clear, structured Python walkthrough!',
    });
    expect(reviewB.status).toBe(201);

    const dupReviewB = await agentB.post(`/api/v1/sessions/${sessionId}/reviews`).send({
      rating: 4,
      comment: 'Second try',
    });
    expect(dupReviewB.status).toBe(409);

    // Invalid ObjectId handled cleanly
    const invalidIdRes = await agentA.get('/api/v1/users/not-a-valid-id');
    expect(invalidIdRes.status).toBe(400);

    // Verify User A's reputation updated
    const updatedUserA = await User.findById(userAId);
    expect(updatedUserA.reputation.averageRating).toBe(5);
    expect(updatedUserA.reputation.reviewCount).toBe(1);
  });
});

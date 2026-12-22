import ExchangeRequest from '../models/ExchangeRequest.js';
import Session from '../models/Session.js';
import { SESSION_TRANSITIONS } from '../constants/index.js';
import { AppError } from '../utils/AppError.js';

export async function createSession(userId, payload) {
  const exchange = await ExchangeRequest.findById(payload.exchangeRequestId);
  if (!exchange) {
    throw new AppError('Exchange request not found.', 404, 'REQUEST_NOT_FOUND');
  }

  const isSender = String(exchange.sender) === String(userId);
  const isRecipient = String(exchange.recipient) === String(userId);
  if (!isSender && !isRecipient) {
    throw new AppError('You are not a participant in this exchange request.', 403, 'FORBIDDEN');
  }

  if (exchange.status !== 'Accepted') {
    throw new AppError('Sessions can only be scheduled after an exchange request is accepted.', 400, 'EXCHANGE_NOT_ACCEPTED');
  }

  let teacher;
  let learner;
  let skillName;

  if (payload.skillSlug === exchange.offeredSkill.canonicalSlug) {
    teacher = exchange.sender;
    learner = exchange.recipient;
    skillName = exchange.offeredSkill.skillName;
  } else if (payload.skillSlug === exchange.wantedSkill.canonicalSlug) {
    teacher = exchange.recipient;
    learner = exchange.sender;
    skillName = exchange.wantedSkill.skillName;
  } else {
    throw new AppError('Selected skill is not part of this accepted exchange.', 400, 'INVALID_SESSION_SKILL');
  }

  const startDate = new Date(payload.scheduledStart);
  if (Number.isNaN(startDate.getTime())) {
    throw new AppError('Invalid session start date.', 400, 'INVALID_DATE');
  }

  const session = await Session.create({
    exchangeRequest: exchange._id,
    participants: [exchange.sender, exchange.recipient],
    proposer: userId,
    teacher,
    learner,
    skillName,
    canonicalSlug: payload.skillSlug,
    title: payload.title,
    scheduledStart: startDate,
    durationMinutes: payload.durationMinutes,
    timezone: payload.timezone || 'UTC',
    mode: payload.mode,
    meetingDetails: payload.meetingDetails || '',
    status: 'Proposed',
  });

  return session.populate([
    { path: 'participants', select: 'fullName avatarUrl timezone reputation' },
    { path: 'teacher', select: 'fullName avatarUrl' },
    { path: 'learner', select: 'fullName avatarUrl' },
    { path: 'proposer', select: 'fullName' },
  ]);
}

export async function listUserSessions(userId, { status } = {}) {
  const query = { participants: userId };
  if (status) {
    query.status = status;
  }

  return Session.find(query)
    .populate('participants', 'fullName avatarUrl timezone reputation')
    .populate('teacher', 'fullName avatarUrl')
    .populate('learner', 'fullName avatarUrl')
    .populate('proposer', 'fullName')
    .sort({ scheduledStart: 1 });
}

export async function updateSession(userId, sessionId, payload) {
  const session = await Session.findById(sessionId);
  if (!session) {
    throw new AppError('Learning session not found.', 404, 'SESSION_NOT_FOUND');
  }

  const isParticipant = session.participants.some((p) => String(p) === String(userId));
  if (!isParticipant) {
    throw new AppError('You are not authorized to access or modify this session.', 403, 'FORBIDDEN');
  }

  // Handle status transition if requested
  if (payload.status && payload.status !== session.status) {
    const allowed = SESSION_TRANSITIONS[session.status] || [];
    if (!allowed.includes(payload.status)) {
      throw new AppError(
        `Cannot transition session from ${session.status} to ${payload.status}.`,
        400,
        'INVALID_STATE_TRANSITION'
      );
    }

    if (payload.status === 'Confirmed' && String(session.proposer) === String(userId)) {
      throw new AppError('The partner who received the proposal must confirm this session.', 403, 'FORBIDDEN');
    }

    session.status = payload.status;
    if (payload.status === 'Completed') {
      session.completedAt = new Date();
    }
    if (payload.status === 'Cancelled' && payload.cancellationReason !== undefined) {
      session.cancellationReason = payload.cancellationReason;
    }
  }

  // Handle rescheduling / detail updates when session is not Completed or Cancelled
  const hasScheduleEdits =
    payload.title !== undefined ||
    payload.scheduledStart !== undefined ||
    payload.durationMinutes !== undefined ||
    payload.timezone !== undefined ||
    payload.mode !== undefined ||
    payload.meetingDetails !== undefined;

  if (hasScheduleEdits) {
    if (session.status === 'Completed' || session.status === 'Cancelled') {
      throw new AppError('Completed or cancelled sessions cannot be modified.', 400, 'SESSION_LOCKED');
    }
    if (payload.title !== undefined) session.title = payload.title;
    if (payload.scheduledStart !== undefined) session.scheduledStart = new Date(payload.scheduledStart);
    if (payload.durationMinutes !== undefined) session.durationMinutes = payload.durationMinutes;
    if (payload.timezone !== undefined) session.timezone = payload.timezone;
    if (payload.mode !== undefined) session.mode = payload.mode;
    if (payload.meetingDetails !== undefined) session.meetingDetails = payload.meetingDetails;

    // Rescheduling resets Confirmed back to Proposed by the new proposer so the partner re-confirms
    if (payload.scheduledStart !== undefined && !payload.status && session.status === 'Confirmed') {
      session.status = 'Proposed';
      session.proposer = userId;
    }
  }

  await session.save();
  return session.populate([
    { path: 'participants', select: 'fullName avatarUrl timezone reputation' },
    { path: 'teacher', select: 'fullName avatarUrl' },
    { path: 'learner', select: 'fullName avatarUrl' },
    { path: 'proposer', select: 'fullName' },
  ]);
}

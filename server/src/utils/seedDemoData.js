import bcrypt from 'bcryptjs';
import { env, validateEnv } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { CANONICAL_SKILLS_SEED } from '../constants/skillsSeed.js';
import User from '../models/User.js';
import Skill from '../models/Skill.js';
import ExchangeRequest from '../models/ExchangeRequest.js';
import Session from '../models/Session.js';
import Review from '../models/Review.js';
import { seedCanonicalSkills } from './seedSkills.js';
import { recalculateUserReputation } from '../services/reviewService.js';

const DEMO_PASSWORD = 'Password123!';

const DEMO_PROFILES = [
  {
    fullName: 'Aarav Adhikari',
    email: 'aarav.adhikari@skillswap.dev',
    city: 'Kathmandu',
    country: 'Nepal',
    timezone: 'Asia/Kathmandu',
    languages: ['English', 'Nepali', 'Hindi'],
    preferredMode: 'Online',
    bio: 'Full-stack JavaScript developer helping peers master Node.js and React while learning UI/UX and motion design.',
    availability: [{ day: 'Mon', slot: 'Evening' }, { day: 'Wed', slot: 'Evening' }, { day: 'Sat', slot: 'Morning' }],
    offered: [
      { slug: 'python-programming', level: 'Expert', format: 'Online', desc: 'Clean Python, FastAPI, and automation scripts.' },
      { slug: 'react-js', level: 'Advanced', format: 'Online', desc: 'Component architecture, hooks, and state patterns.' },
      { slug: 'node-js', level: 'Advanced', format: 'Online', desc: 'REST APIs, Express middleware, and MongoDB.' },
    ],
    wanted: [
      { slug: 'graphic-design', level: 'Beginner', goal: 'Design crisp product thumbnails and brand kits.' },
      { slug: 'ui-ux-design', level: 'Intermediate', goal: 'Improve Figma wireframing and typography.' },
      { slug: 'spanish', level: 'Beginner', goal: 'Hold casual travel conversations.' },
    ],
  },
  {
    fullName: 'Maya Lin',
    email: 'maya.lin@skillswap.dev',
    city: 'Singapore',
    country: 'Singapore',
    timezone: 'Asia/Singapore',
    languages: ['English', 'Mandarin Chinese'],
    preferredMode: 'Online',
    bio: 'Brand & visual designer who loves teaching Figma and Graphic Design in exchange for Python and Data Science.',
    availability: [{ day: 'Mon', slot: 'Evening' }, { day: 'Thu', slot: 'Evening' }, { day: 'Sun', slot: 'Afternoon' }],
    offered: [
      { slug: 'graphic-design', level: 'Expert', format: 'Online', desc: 'Brand identity, layout hierarchy, and Illustrator.' },
      { slug: 'ui-ux-design', level: 'Expert', format: 'Online', desc: 'Design systems, prototyping, and usability testing.' },
      { slug: 'mandarin-chinese', level: 'Expert', format: 'Online', desc: 'Conversational Mandarin and pronunciation drills.' },
    ],
    wanted: [
      { slug: 'python-programming', level: 'Beginner', goal: 'Automate creative workflows and learn basics.' },
      { slug: 'data-science', level: 'Beginner', goal: 'Analyze user research metrics with pandas.' },
      { slug: 'acoustic-guitar', level: 'Beginner', goal: 'Learn open chords and strumming.' },
    ],
  },
  {
    fullName: 'Liam OConnor',
    email: 'liam.oconnor@skillswap.dev',
    city: 'London',
    country: 'United Kingdom',
    timezone: 'Europe/London',
    languages: ['English', 'French'],
    preferredMode: 'Hybrid',
    bio: 'Data scientist and weekend guitarist. Happy to trade Python/SQL coaching for photography or French practice.',
    availability: [{ day: 'Tue', slot: 'Evening' }, { day: 'Wed', slot: 'Evening' }, { day: 'Sat', slot: 'Afternoon' }],
    offered: [
      { slug: 'data-science', level: 'Expert', format: 'Online', desc: 'Pandas, scikit-learn, and exploratory analysis.' },
      { slug: 'sql-databases', level: 'Expert', format: 'Online', desc: 'Query optimization, schema design, and aggregations.' },
      { slug: 'acoustic-guitar', level: 'Advanced', format: 'Hybrid', desc: 'Fingerpicking, rhythm, and song arrangement.' },
    ],
    wanted: [
      { slug: 'portrait-photography', level: 'Beginner', goal: 'Master manual exposure and natural lighting.' },
      { slug: 'french', level: 'Intermediate', goal: 'Improve spoken fluency for work trips.' },
      { slug: 'react-js', level: 'Beginner', goal: 'Build interactive data dashboards.' },
    ],
  },
  {
    fullName: 'Sofia Martinez',
    email: 'sofia.martinez@skillswap.dev',
    city: 'Madrid',
    country: 'Spain',
    timezone: 'Europe/Berlin',
    languages: ['Spanish', 'English'],
    preferredMode: 'Online',
    bio: 'Digital marketing strategist & native Spanish speaker looking to level up my JavaScript and TypeScript.',
    availability: [{ day: 'Mon', slot: 'Afternoon' }, { day: 'Wed', slot: 'Evening' }, { day: 'Fri', slot: 'Evening' }],
    offered: [
      { slug: 'spanish', level: 'Expert', format: 'Online', desc: 'Structured grammar and natural daily conversation.' },
      { slug: 'digital-marketing', level: 'Expert', format: 'Online', desc: 'Funnel analytics, paid campaigns, and growth.' },
      { slug: 'seo-content-strategy', level: 'Advanced', format: 'Online', desc: 'Keyword research and technical SEO audits.' },
    ],
    wanted: [
      { slug: 'javascript', level: 'Beginner', goal: 'Write interactive scripts for marketing tools.' },
      { slug: 'typescript', level: 'Beginner', goal: 'Understand typed frontend apps.' },
      { slug: 'video-editing', level: 'Intermediate', goal: 'Cut crisp short-form social reels.' },
    ],
  },
  {
    fullName: 'Kenji Takahashi',
    email: 'kenji.takahashi@skillswap.dev',
    city: 'Tokyo',
    country: 'Japan',
    timezone: 'Asia/Tokyo',
    languages: ['Japanese', 'English'],
    preferredMode: 'Online',
    bio: 'Frontend architect & portrait photographer eager to practice English speaking and learn culinary basics.',
    availability: [{ day: 'Tue', slot: 'Morning' }, { day: 'Thu', slot: 'Evening' }, { day: 'Sun', slot: 'Morning' }],
    offered: [
      { slug: 'typescript', level: 'Expert', format: 'Online', desc: 'Type-safe React architectures and generics.' },
      { slug: 'javascript', level: 'Expert', format: 'Online', desc: 'Modern ES6+, async patterns, and browser APIs.' },
      { slug: 'portrait-photography', level: 'Advanced', format: 'Hybrid', desc: 'Composition, 50mm framing, and color grading.' },
      { slug: 'japanese', level: 'Expert', format: 'Online', desc: 'JLPT N4–N2 prep and conversational pitch.' },
    ],
    wanted: [
      { slug: 'public-speaking', level: 'Intermediate', goal: 'Deliver confident conference talks in English.' },
      { slug: 'culinary-basics', level: 'Beginner', goal: 'Improve knife skills and quick weeknight meals.' },
      { slug: 'digital-marketing', level: 'Beginner', goal: 'Promote photography portfolio online.' },
    ],
  },
  {
    fullName: 'Elena Petrova',
    email: 'elena.petrova@skillswap.dev',
    city: 'Berlin',
    country: 'Germany',
    timezone: 'Europe/Berlin',
    languages: ['English', 'German'],
    preferredMode: 'Hybrid',
    bio: 'Product Manager and classical pianist. Let us exchange Agile product strategy or piano lessons for coding!',
    availability: [{ day: 'Mon', slot: 'Evening' }, { day: 'Thu', slot: 'Afternoon' }, { day: 'Sat', slot: 'Morning' }],
    offered: [
      { slug: 'product-management', level: 'Expert', format: 'Online', desc: 'Roadmapping, PRDs, and user discovery.' },
      { slug: 'piano-keyboard', level: 'Advanced', format: 'Hybrid', desc: 'Sight-reading, chord voicings, and accompaniment.' },
      { slug: 'german', level: 'Expert', format: 'Online', desc: 'B1–C1 conversation and workplace German.' },
    ],
    wanted: [
      { slug: 'sql-databases', level: 'Beginner', goal: 'Write product analytics queries independently.' },
      { slug: 'python-programming', level: 'Beginner', goal: 'Prototype scripts and automate CSV reports.' },
      { slug: 'yoga-mobility', level: 'Beginner', goal: 'Build a daily posture routine.' },
    ],
  },
  {
    fullName: 'Marcus Johnson',
    email: 'marcus.johnson@skillswap.dev',
    city: 'New York',
    country: 'United States',
    timezone: 'America/New_York',
    languages: ['English', 'Spanish'],
    preferredMode: 'Online',
    bio: 'Video editor and public speaking coach helping founders pitch clearly while learning React & Node.js.',
    availability: [{ day: 'Tue', slot: 'Evening' }, { day: 'Thu', slot: 'Evening' }, { day: 'Sun', slot: 'Afternoon' }],
    offered: [
      { slug: 'video-editing', level: 'Expert', format: 'Online', desc: 'DaVinci Resolve pacing, audio cleanup, and color.' },
      { slug: 'public-speaking', level: 'Expert', format: 'Online', desc: 'Storytelling, vocal pacing, and stage presence.' },
      { slug: 'startup-pitching', level: 'Advanced', format: 'Online', desc: 'Investor deck structure and Q&A drills.' },
    ],
    wanted: [
      { slug: 'react-js', level: 'Beginner', goal: 'Build a personal creator showcase site.' },
      { slug: 'node-js', level: 'Beginner', goal: 'Understand backend APIs and authentication.' },
      { slug: 'spanish', level: 'Intermediate', goal: 'Hold fluent business conversations.' },
    ],
  },
  {
    fullName: 'Priya Nair',
    email: 'priya.nair@skillswap.dev',
    city: 'Bengaluru',
    country: 'India',
    timezone: 'Asia/Kolkata',
    languages: ['English', 'Hindi'],
    preferredMode: 'Online',
    bio: 'Math educator & certified yoga instructor passionate about statistics, wellness, and learning baking.',
    availability: [{ day: 'Mon', slot: 'Morning' }, { day: 'Wed', slot: 'Morning' }, { day: 'Sat', slot: 'Evening' }],
    offered: [
      { slug: 'statistics-probability', level: 'Expert', format: 'Online', desc: 'Hypothesis testing, Bayes, and A/B experiments.' },
      { slug: 'linear-algebra', level: 'Expert', format: 'Online', desc: 'Vectors, eigenvalues, and ML math foundations.' },
      { slug: 'yoga-mobility', level: 'Advanced', format: 'Online', desc: 'Desk-worker mobility and breathwork.' },
    ],
    wanted: [
      { slug: 'baking-pastry', level: 'Beginner', goal: 'Bake crusty sourdough loaves at home.' },
      { slug: 'ui-ux-design', level: 'Beginner', goal: 'Design interactive math learning worksheets.' },
      { slug: 'piano-keyboard', level: 'Beginner', goal: 'Learn basic melodies and scales.' },
    ],
  },
  {
    fullName: 'Lucas Moreau',
    email: 'lucas.moreau@skillswap.dev',
    city: 'Paris',
    country: 'France',
    timezone: 'Europe/Paris',
    languages: ['French', 'English'],
    preferredMode: 'Hybrid',
    bio: 'Pastry chef and French tutor excited to learn TypeScript, Git, and photography.',
    availability: [{ day: 'Tue', slot: 'Afternoon' }, { day: 'Fri', slot: 'Morning' }, { day: 'Sun', slot: 'Evening' }],
    offered: [
      { slug: 'baking-pastry', level: 'Expert', format: 'Hybrid', desc: 'Sourdough, croissants, and laminated doughs.' },
      { slug: 'culinary-basics', level: 'Expert', format: 'Hybrid', desc: 'French sauces, mise en place, and knife care.' },
      { slug: 'french', level: 'Expert', format: 'Online', desc: 'Natural idioms, pronunciation, and DELF prep.' },
    ],
    wanted: [
      { slug: 'typescript', level: 'Beginner', goal: 'Build an online recipe calculator.' },
      { slug: 'git-version-control', level: 'Beginner', goal: 'Collaborate on open-source code.' },
      { slug: 'portrait-photography', level: 'Beginner', goal: 'Shoot better food and kitchen photos.' },
    ],
  },
  {
    fullName: 'Chloe Bennett',
    email: 'chloe.bennett@skillswap.dev',
    city: 'Toronto',
    country: 'Canada',
    timezone: 'America/New_York',
    languages: ['English', 'French'],
    preferredMode: 'Online',
    bio: 'Motion designer & photo retoucher looking to strengthen financial modeling and SEO strategy.',
    availability: [{ day: 'Mon', slot: 'Evening' }, { day: 'Wed', slot: 'Afternoon' }, { day: 'Sat', slot: 'Afternoon' }],
    offered: [
      { slug: 'motion-graphics', level: 'Expert', format: 'Online', desc: 'After Effects keyframes, easing, and UI motion.' },
      { slug: 'photo-retouching', level: 'Expert', format: 'Online', desc: 'Lightroom presets, skin retouching, and RAW edits.' },
      { slug: 'illustration-drawing', level: 'Advanced', format: 'Online', desc: 'Vector character art and Procreate workflows.' },
    ],
    wanted: [
      { slug: 'financial-modeling', level: 'Beginner', goal: 'Forecast freelance studio cash flows.' },
      { slug: 'seo-content-strategy', level: 'Beginner', goal: 'Grow organic inbound client leads.' },
      { slug: 'japanese', level: 'Beginner', goal: 'Read hiragana and prepare for travel.' },
    ],
  },
  {
    fullName: 'Daniel Park',
    email: 'daniel.park@skillswap.dev',
    city: 'Sydney',
    country: 'Australia',
    timezone: 'Australia/Sydney',
    languages: ['English'],
    preferredMode: 'Online',
    bio: 'Financial analyst and strength coach helping peers build spreadsheets and habits while learning Node.js.',
    availability: [{ day: 'Wed', slot: 'Evening' }, { day: 'Fri', slot: 'Evening' }, { day: 'Sun', slot: 'Morning' }],
    offered: [
      { slug: 'financial-modeling', level: 'Expert', format: 'Online', desc: '3-statement models, valuation, and Excel.' },
      { slug: 'strength-training', level: 'Advanced', format: 'Online', desc: 'Progressive overload and mobility programming.' },
      { slug: 'time-management', level: 'Advanced', format: 'Online', desc: 'Deep-work blocks and weekly review systems.' },
    ],
    wanted: [
      { slug: 'node-js', level: 'Beginner', goal: 'Build APIs for personal finance trackers.' },
      { slug: 'python-programming', level: 'Intermediate', goal: 'Automate portfolio backtesting.' },
      { slug: 'espresso-coffee-brewing', level: 'Beginner', goal: 'Dial in pour-over and espresso.' },
    ],
  },
  {
    fullName: 'Hannah Weber',
    email: 'hannah.weber@skillswap.dev',
    city: 'Munich',
    country: 'Germany',
    timezone: 'Europe/Berlin',
    languages: ['German', 'English'],
    preferredMode: 'Online',
    bio: 'Agile delivery lead & specialty coffee nerd trading project management and barista skills for React.',
    availability: [{ day: 'Mon', slot: 'Morning' }, { day: 'Thu', slot: 'Evening' }, { day: 'Sat', slot: 'Morning' }],
    offered: [
      { slug: 'project-management', level: 'Expert', format: 'Online', desc: 'Sprint planning, risk tracking, and retrospectives.' },
      { slug: 'espresso-coffee-brewing', level: 'Expert', format: 'Online', desc: 'Grind size calibration, V60, and milk steaming.' },
      { slug: 'interview-preparation', level: 'Advanced', format: 'Online', desc: 'Behavioral STAR stories and PM mock interviews.' },
    ],
    wanted: [
      { slug: 'react-js', level: 'Beginner', goal: 'Understand modern frontend component flows.' },
      { slug: 'statistics-probability', level: 'Beginner', goal: 'Interpret velocity and forecasting metrics.' },
      { slug: 'illustration-drawing', level: 'Beginner', goal: 'Sketch storyboards for workshops.' },
    ],
  },
  {
    fullName: 'Rohan Sharma',
    email: 'rohan.sharma@skillswap.dev',
    city: 'Pokhara',
    country: 'Nepal',
    timezone: 'Asia/Kathmandu',
    languages: ['English', 'Nepali', 'Hindi'],
    preferredMode: 'Hybrid',
    bio: 'Music producer & Git mentor who enjoys teaching Ableton and helping developers level up their Git workflows.',
    availability: [{ day: 'Tue', slot: 'Evening' }, { day: 'Fri', slot: 'Evening' }, { day: 'Sat', slot: 'Evening' }],
    offered: [
      { slug: 'music-production', level: 'Expert', format: 'Online', desc: 'Ableton Live arrangement, EQ, and mixing.' },
      { slug: 'git-version-control', level: 'Expert', format: 'Online', desc: 'Rebasing, branching models, and conflict resolution.' },
      { slug: 'javascript', level: 'Advanced', format: 'Online', desc: 'Clean modular JS and DOM fundamentals.' },
    ],
    wanted: [
      { slug: 'motion-graphics', level: 'Beginner', goal: 'Animate music visualizers for releases.' },
      { slug: 'social-media-marketing', level: 'Beginner', goal: 'Launch indie music campaigns.' },
      { slug: 'chess-strategy', level: 'Intermediate', goal: 'Sharpen endgame tactics and openings.' },
    ],
  },
  {
    fullName: 'Nadia Al-Mansoor',
    email: 'nadia.almansoor@skillswap.dev',
    city: 'London',
    country: 'United Kingdom',
    timezone: 'Europe/London',
    languages: ['English', 'French'],
    preferredMode: 'Online',
    bio: 'Social media strategist & vocal coach helping creators grow audiences while learning SQL and Calculus.',
    availability: [{ day: 'Mon', slot: 'Afternoon' }, { day: 'Wed', slot: 'Evening' }, { day: 'Sun', slot: 'Afternoon' }],
    offered: [
      { slug: 'social-media-marketing', level: 'Expert', format: 'Online', desc: 'Content calendars, reels hooks, and analytics.' },
      { slug: 'vocal-training', level: 'Advanced', format: 'Online', desc: 'Breath support, pitch control, and warmups.' },
      { slug: 'english-writing-speaking', level: 'Expert', format: 'Online', desc: 'Editorial writing and persuasive business English.' },
    ],
    wanted: [
      { slug: 'sql-databases', level: 'Beginner', goal: 'Query campaign performance tables.' },
      { slug: 'product-management', level: 'Beginner', goal: 'Transition toward product marketing.' },
      { slug: 'strength-training', level: 'Beginner', goal: 'Build a consistent beginner gym plan.' },
    ],
  },
  {
    fullName: 'Victor Chen',
    email: 'victor.chen@skillswap.dev',
    city: 'San Francisco',
    country: 'United States',
    timezone: 'America/Los_Angeles',
    languages: ['English', 'Mandarin Chinese'],
    preferredMode: 'Online',
    bio: 'Physics & Calculus tutor plus chess enthusiast looking to trade STEM tutoring for Graphic Design and Guitar.',
    availability: [{ day: 'Tue', slot: 'Afternoon' }, { day: 'Thu', slot: 'Afternoon' }, { day: 'Sat', slot: 'Morning' }],
    offered: [
      { slug: 'calculus', level: 'Expert', format: 'Online', desc: 'Limits, derivatives, integrals, and intuition.' },
      { slug: 'physics', level: 'Expert', format: 'Online', desc: 'Classical mechanics, optics, and problem solving.' },
      { slug: 'chess-strategy', level: 'Advanced', format: 'Online', desc: 'Tactical motifs, pawn structure, and reviews.' },
    ],
    wanted: [
      { slug: 'graphic-design', level: 'Beginner', goal: 'Create clean STEM YouTube diagrams.' },
      { slug: 'acoustic-guitar', level: 'Beginner', goal: 'Play campfire songs smoothly.' },
      { slug: 'german', level: 'Beginner', goal: 'Prepare for a summer research visit.' },
    ],
  },
  {
    fullName: 'Isabella Rossi',
    email: 'isabella.rossi@skillswap.dev',
    city: 'Milan',
    country: 'Italy',
    timezone: 'Europe/Berlin',
    languages: ['English', 'Spanish'],
    preferredMode: 'Hybrid',
    bio: 'UI/UX designer & illustrator eager to learn React, Python, and interview prep.',
    availability: [{ day: 'Mon', slot: 'Evening' }, { day: 'Thu', slot: 'Evening' }, { day: 'Sat', slot: 'Afternoon' }],
    offered: [
      { slug: 'ui-ux-design', level: 'Expert', format: 'Online', desc: 'Component tokens, user flows, and Figma auto-layout.' },
      { slug: 'illustration-drawing', level: 'Expert', format: 'Online', desc: 'Editorial illustration and color palettes.' },
      { slug: 'graphic-design', level: 'Advanced', format: 'Hybrid', desc: 'Poster composition and editorial grids.' },
    ],
    wanted: [
      { slug: 'react-js', level: 'Beginner', goal: 'Code my own Figma prototypes in React.' },
      { slug: 'interview-preparation', level: 'Intermediate', goal: 'Practice senior design case-study walkthroughs.' },
      { slug: 'startup-pitching', level: 'Beginner', goal: 'Present design agency proposals.' },
    ],
  },
  {
    fullName: 'Samuel Boateng',
    email: 'samuel.boateng@skillswap.dev',
    city: 'Chicago',
    country: 'United States',
    timezone: 'America/Chicago',
    languages: ['English'],
    preferredMode: 'Online',
    bio: 'Engineering manager coaching mock interviews & Node.js in exchange for Music Production and Japanese.',
    availability: [{ day: 'Wed', slot: 'Evening' }, { day: 'Fri', slot: 'Afternoon' }, { day: 'Sun', slot: 'Evening' }],
    offered: [
      { slug: 'interview-preparation', level: 'Expert', format: 'Online', desc: 'System design, behavioral prep, and resume critiques.' },
      { slug: 'node-js', level: 'Expert', format: 'Online', desc: 'Scalable Express services and testing.' },
      { slug: 'english-writing-speaking', level: 'Expert', format: 'Online', desc: 'Technical writing and executive summaries.' },
    ],
    wanted: [
      { slug: 'music-production', level: 'Beginner', goal: 'Produce lo-fi beats on weekends.' },
      { slug: 'japanese', level: 'Beginner', goal: 'Learn everyday travel phrases.' },
      { slug: 'photo-retouching', level: 'Beginner', goal: 'Edit family travel photos cleanly.' },
    ],
  },
  {
    fullName: 'Tessa Lindqvist',
    email: 'tessa.lindqvist@skillswap.dev',
    city: 'Stockholm',
    country: 'Sweden',
    timezone: 'Europe/Berlin',
    languages: ['English', 'German'],
    preferredMode: 'Online',
    bio: 'Content strategist and yoga teacher trading SEO & wellness routines for Data Science and Video Editing.',
    availability: [{ day: 'Mon', slot: 'Morning' }, { day: 'Wed', slot: 'Evening' }, { day: 'Sat', slot: 'Morning' }],
    offered: [
      { slug: 'seo-content-strategy', level: 'Expert', format: 'Online', desc: 'Topic clusters, editorial briefs, and on-page SEO.' },
      { slug: 'yoga-mobility', level: 'Expert', format: 'Online', desc: 'Vinyasa flow and shoulder/hip mobility.' },
      { slug: 'time-management', level: 'Advanced', format: 'Online', desc: 'Asynchronous remote team habits.' },
    ],
    wanted: [
      { slug: 'data-science', level: 'Beginner', goal: 'Analyze organic traffic cohorts in Python.' },
      { slug: 'video-editing', level: 'Beginner', goal: 'Publish clean yoga class tutorials.' },
      { slug: 'vocal-training', level: 'Beginner', goal: 'Project voice clearly during classes.' },
    ],
  },
  {
    fullName: 'Mateo Silva',
    email: 'mateo.silva@skillswap.dev',
    city: 'Austin',
    country: 'United States',
    timezone: 'America/Chicago',
    languages: ['Spanish', 'English'],
    preferredMode: 'Hybrid',
    bio: 'Full-stack TypeScript engineer and home cook ready to swap React/SQL skills for Piano and Marketing.',
    availability: [{ day: 'Tue', slot: 'Evening' }, { day: 'Thu', slot: 'Evening' }, { day: 'Sat', slot: 'Afternoon' }],
    offered: [
      { slug: 'react-js', level: 'Expert', format: 'Online', desc: 'React hooks, testing library, and performance.' },
      { slug: 'typescript', level: 'Advanced', format: 'Online', desc: 'Strict typing for full-stack apps.' },
      { slug: 'culinary-basics', level: 'Advanced', format: 'Hybrid', desc: 'Tacos, roasting techniques, and meal prep.' },
    ],
    wanted: [
      { slug: 'piano-keyboard', level: 'Beginner', goal: 'Play jazz chords by ear.' },
      { slug: 'digital-marketing', level: 'Beginner', goal: 'Market a micro-SaaS side project.' },
      { slug: 'public-speaking', level: 'Intermediate', goal: 'Lead engineering demos confidently.' },
    ],
  },
  {
    fullName: 'Sora Watanabe',
    email: 'sora.watanabe@skillswap.dev',
    city: 'Osaka',
    country: 'Japan',
    timezone: 'Asia/Tokyo',
    languages: ['Japanese', 'English'],
    preferredMode: 'Online',
    bio: '3D & motion artist teaching illustration and Japanese while learning Python and Calculus.',
    availability: [{ day: 'Mon', slot: 'Evening' }, { day: 'Fri', slot: 'Morning' }, { day: 'Sun', slot: 'Morning' }],
    offered: [
      { slug: 'illustration-drawing', level: 'Expert', format: 'Online', desc: 'Perspective, anatomy basics, and shading.' },
      { slug: 'motion-graphics', level: 'Advanced', format: 'Online', desc: 'Logo reveals and smooth transitions.' },
      { slug: 'japanese', level: 'Expert', format: 'Online', desc: 'Everyday conversation and kanji tips.' },
    ],
    wanted: [
      { slug: 'python-programming', level: 'Beginner', goal: 'Write Blender & pipeline automation scripts.' },
      { slug: 'calculus', level: 'Beginner', goal: 'Understand curves and shader math.' },
      { slug: 'english-writing-speaking', level: 'Intermediate', goal: 'Write clearer client proposals.' },
    ],
  },
];

// Generate 24 additional realistic users covering all 11 categories with dense reciprocal pairings
const GENERATED_NAMES = [
  ['Ananya Verma', 'Mumbai', 'India', 'Asia/Kolkata', ['English', 'Hindi']],
  ['Noah Williams', 'Seattle', 'United States', 'America/Los_Angeles', ['English']],
  ['Clara Lindholm', 'Copenhagen', 'Denmark', 'Europe/Berlin', ['English', 'German']],
  ['Tariq Hassan', 'Dubai', 'UAE', 'UTC', ['English', 'French']],
  ['Mei-Ling Zhou', 'Taipei', 'Taiwan', 'Asia/Singapore', ['Mandarin Chinese', 'English']],
  ['Gabriel Santos', 'Lisbon', 'Portugal', 'Europe/London', ['English', 'Spanish']],
  ['Olivia Taylor', 'Melbourne', 'Australia', 'Australia/Sydney', ['English']],
  ['Sujan Gurung', 'Lalitpur', 'Nepal', 'Asia/Kathmandu', ['Nepali', 'English', 'Hindi']],
  ['Emma Dubois', 'Lyon', 'France', 'Europe/Paris', ['French', 'English']],
  ['David Kim', 'Seoul', 'South Korea', 'Asia/Tokyo', ['English', 'Japanese']],
  ['Zara Patel', 'Manchester', 'United Kingdom', 'Europe/London', ['English', 'Hindi']],
  ['Henrik Olsen', 'Oslo', 'Norway', 'Europe/Berlin', ['English']],
  ['Camila Rojas', 'Bogota', 'Colombia', 'America/New_York', ['Spanish', 'English']],
  ['Ethan Brooks', 'Denver', 'United States', 'America/Denver', ['English']],
  ['Yuki Sato', 'Kyoto', 'Japan', 'Asia/Tokyo', ['Japanese', 'English']],
  ['Amara Okafor', 'Toronto', 'Canada', 'America/New_York', ['English', 'French']],
  ['Jonas Becker', 'Hamburg', 'Germany', 'Europe/Berlin', ['German', 'English']],
  ['Kiran Thapa', 'Biratnagar', 'Nepal', 'Asia/Kathmandu', ['Nepali', 'English']],
  ['Leila Haddad', 'Marseille', 'France', 'Europe/Paris', ['French', 'English']],
  ['Ryan Cooper', 'Boston', 'United States', 'America/New_York', ['English', 'Spanish']],
  ['Noor Rahman', 'Kuala Lumpur', 'Malaysia', 'Asia/Singapore', ['English', 'Mandarin Chinese']],
  ['Helena Novak', 'Vienna', 'Austria', 'Europe/Berlin', ['German', 'English']],
  ['Diego Morales', 'Mexico City', 'Mexico', 'America/Chicago', ['Spanish', 'English']],
  ['Grace Nguyen', 'Vancouver', 'Canada', 'America/Los_Angeles', ['English', 'French']],
];

const ALL_SLUGS = CANONICAL_SKILLS_SEED.map((s) => s.slug);
const MODES = ['Online', 'Hybrid', 'Online', 'In-Person'];
const LEVELS_OFFERED = ['Intermediate', 'Advanced', 'Expert'];
const LEVELS_WANTED = ['Beginner', 'Intermediate'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SLOTS = ['Morning', 'Afternoon', 'Evening'];

GENERATED_NAMES.forEach(([fullName, city, country, timezone, languages], idx) => {
  const email = `${fullName.toLowerCase().replace(/[^a-z]+/g, '.')}@skillswap.dev`;
  const offered = [];
  const wanted = [];

  for (let k = 0; k < 4; k++) {
    const offIdx = (idx * 3 + k * 5) % ALL_SLUGS.length;
    const wantIdx = (idx * 3 + k * 5 + 7) % ALL_SLUGS.length;
    const offSlug = ALL_SLUGS[offIdx];
    const wantSlug = ALL_SLUGS[wantIdx === offIdx ? (wantIdx + 1) % ALL_SLUGS.length : wantIdx];

    if (!offered.some((s) => s.slug === offSlug)) {
      offered.push({
        slug: offSlug,
        level: LEVELS_OFFERED[(idx + k) % LEVELS_OFFERED.length],
        format: MODES[(idx + k) % MODES.length],
        desc: `Practical hands-on coaching and structured exercises in ${offSlug.replace(/-/g, ' ')}.`,
      });
    }
    if (!wanted.some((s) => s.slug === wantSlug) && !offered.some((s) => s.slug === wantSlug)) {
      wanted.push({
        slug: wantSlug,
        level: LEVELS_WANTED[(idx + k) % LEVELS_WANTED.length],
        goal: `Build real-world confidence and complete a guided project in ${wantSlug.replace(/-/g, ' ')}.`,
      });
    }
  }

  DEMO_PROFILES.push({
    fullName,
    email,
    city,
    country,
    timezone,
    languages,
    preferredMode: MODES[idx % MODES.length],
    bio: `Lifelong learner from ${city} excited to swap practical skills, share feedback, and collaborate weekly.`,
    availability: [
      { day: DAYS[idx % DAYS.length], slot: SLOTS[idx % SLOTS.length] },
      { day: DAYS[(idx + 2) % DAYS.length], slot: SLOTS[(idx + 1) % SLOTS.length] },
      { day: DAYS[(idx + 4) % DAYS.length], slot: 'Evening' },
    ],
    offered,
    wanted,
  });
});

// Add 16 densely reciprocal paired profiles across high-demand skills for rich matching & pagination
const RECIPROCAL_COUPLE_SKILLS = [
  ['python-programming', 'graphic-design'],
  ['javascript', 'ui-ux-design'],
  ['react-js', 'spanish'],
  ['node-js', 'portrait-photography'],
  ['data-science', 'digital-marketing'],
  ['sql-databases', 'public-speaking'],
  ['typescript', 'acoustic-guitar'],
  ['python-programming', 'video-editing'],
];

RECIPROCAL_COUPLE_SKILLS.forEach(([skillA, skillB], idx) => {
  DEMO_PROFILES.push({
    fullName: `Alex Rivera ${idx + 1}`,
    email: `alex.rivera.${idx + 1}@skillswap.dev`,
    city: 'Austin',
    country: 'United States',
    timezone: 'America/Chicago',
    languages: ['English', 'Spanish'],
    preferredMode: 'Online',
    bio: `Mentor specializing in ${skillA.replace(/-/g, ' ')} looking to grow in ${skillB.replace(/-/g, ' ')}.`,
    availability: [{ day: 'Mon', slot: 'Evening' }, { day: 'Wed', slot: 'Evening' }, { day: 'Sat', slot: 'Morning' }],
    offered: [
      { slug: skillA, level: 'Expert', format: 'Online', desc: 'Hands-on mentoring and project reviews.' },
      { slug: 'git-version-control', level: 'Advanced', format: 'Online', desc: 'Clean Git collaboration.' },
    ],
    wanted: [
      { slug: skillB, level: 'Beginner', goal: 'Build foundational fluency and real projects.' },
      { slug: 'graphic-design', level: 'Beginner', goal: 'Create clean visual assets.' },
    ],
  });

  DEMO_PROFILES.push({
    fullName: `Nora Lind ${idx + 1}`,
    email: `nora.lind.${idx + 1}@skillswap.dev`,
    city: 'London',
    country: 'United Kingdom',
    timezone: 'Europe/London',
    languages: ['English', 'French'],
    preferredMode: 'Hybrid',
    bio: `Creative specialist teaching ${skillB.replace(/-/g, ' ')} while learning ${skillA.replace(/-/g, ' ')}.`,
    availability: [{ day: 'Mon', slot: 'Evening' }, { day: 'Thu', slot: 'Evening' }, { day: 'Sat', slot: 'Morning' }],
    offered: [
      { slug: skillB, level: 'Expert', format: 'Online', desc: 'Structured lessons and practical critiques.' },
      { slug: 'graphic-design', level: 'Advanced', format: 'Hybrid', desc: 'Visual composition and branding.' },
    ],
    wanted: [
      { slug: skillA, level: 'Beginner', goal: 'Learn core concepts step by step.' },
      { slug: 'python-programming', level: 'Beginner', goal: 'Write useful scripts and apps.' },
    ],
  });
});

async function runDemoSeed() {
  try {
    validateEnv();
    await connectDB(env.mongodbUri);
    await seedCanonicalSkills();

    const skillsBySlug = new Map(
      (await Skill.find({})).map((skill) => [skill.slug, skill])
    );

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    const createdUsers = [];

    for (const profile of DEMO_PROFILES) {
      let user = await User.findOne({ email: profile.email });
      const skillsOffered = profile.offered
        .map((item) => {
          const canonical = skillsBySlug.get(item.slug);
          if (!canonical) return null;
          return {
            skill: canonical._id,
            skillName: canonical.name,
            canonicalSlug: canonical.slug,
            category: canonical.category,
            proficiencyLevel: item.level,
            description: item.desc,
            preferredFormat: item.format,
          };
        })
        .filter(Boolean);

      const skillsWanted = profile.wanted
        .map((item) => {
          const canonical = skillsBySlug.get(item.slug);
          if (!canonical) return null;
          return {
            skill: canonical._id,
            skillName: canonical.name,
            canonicalSlug: canonical.slug,
            category: canonical.category,
            currentLevel: item.level,
            learningGoal: item.goal,
          };
        })
        .filter(Boolean);

      if (!user) {
        user = await User.create({
          fullName: profile.fullName,
          email: profile.email,
          passwordHash,
          bio: profile.bio,
          location: { city: profile.city, country: profile.country },
          languages: profile.languages,
          preferredMode: profile.preferredMode,
          timezone: profile.timezone,
          availability: profile.availability,
          skillsOffered,
          skillsWanted,
          discoverable: true,
          onboardingCompleted: true,
        });
      }
      createdUsers.push(user);
    }

    // Build all reciprocal pairs among demo users to seed realistic exchanges, sessions, and reviews
    let requestsCreated = 0;
    let sessionsCreated = 0;
    let reviewsCreated = 0;

    const existingDemoIds = new Set(createdUsers.map((u) => String(u._id)));
    const existingDemoRequests = await ExchangeRequest.countDocuments({
      sender: { $in: [...existingDemoIds] },
      recipient: { $in: [...existingDemoIds] },
    });

    if (existingDemoRequests < 120) {
      const requestStatuses = ['Accepted', 'Accepted', 'Accepted', 'Pending', 'Declined', 'Cancelled', 'Expired'];
      const sampleMessages = [
        'Hi! Looks like we have a great two-way skill match. Would love to schedule a 60-minute intro session.',
        'Excited to learn from you! I can share structured exercises and resources in return.',
        'Hey there, our weekly availability lines up nicely. Interested in swapping weekly sessions?',
        'Would love to trade practical project feedback and live walkthroughs.',
      ];

      const acceptedExchanges = [];
      let pairIndex = 0;

      for (let i = 0; i < createdUsers.length; i++) {
        for (let j = i + 1; j < createdUsers.length; j++) {
          const userA = createdUsers[i];
          const userB = createdUsers[j];

          const aTeachesB = userA.skillsOffered.find((off) =>
            userB.skillsWanted.some((w) => w.canonicalSlug === off.canonicalSlug)
          );
          const bTeachesA = userB.skillsOffered.find((off) =>
            userA.skillsWanted.some((w) => w.canonicalSlug === off.canonicalSlug)
          );

          if (!aTeachesB || !bTeachesA) continue;

          const status = requestStatuses[pairIndex % requestStatuses.length];
          const alreadyExists = await ExchangeRequest.findOne({
            sender: userA._id,
            recipient: userB._id,
            'offeredSkill.canonicalSlug': aTeachesB.canonicalSlug,
            'wantedSkill.canonicalSlug': bTeachesA.canonicalSlug,
          });

          if (!alreadyExists) {
            const reqDoc = await ExchangeRequest.create({
              sender: userA._id,
              recipient: userB._id,
              offeredSkill: {
                skillName: aTeachesB.skillName,
                canonicalSlug: aTeachesB.canonicalSlug,
                category: aTeachesB.category,
              },
              wantedSkill: {
                skillName: bTeachesA.skillName,
                canonicalSlug: bTeachesA.canonicalSlug,
                category: bTeachesA.category,
              },
              message: sampleMessages[pairIndex % sampleMessages.length],
              proposedMode: userA.preferredMode === 'In-Person' ? 'Hybrid' : 'Online',
              status,
              respondedAt: status === 'Pending' ? null : new Date(Date.now() - (pairIndex + 1) * 86400000),
            });
            requestsCreated += 1;
            if (status === 'Accepted') {
              acceptedExchanges.push({ reqDoc, userA, userB, aTeachesB, bTeachesA });
            }
          }
          pairIndex += 1;
        }
      }

      // Create multiple sessions per accepted exchange (Completed, Confirmed, Proposed, Cancelled)
      const feedbackTemplates = [
        'Very patient and structured teaching style. Came away with actionable next steps!',
        'Clear explanations and great hands-on examples. Looking forward to our next exchange.',
        'Well-prepared session, great communication, and super respectful of time.',
        'Awesome peer exchange—learned a ton in just one hour!',
        'Helpful feedback and practical exercises tailored to my current level.',
      ];

      let sessionCounter = 0;
      for (const item of acceptedExchanges) {
        const { reqDoc, userA, userB, aTeachesB, bTeachesA } = item;

        // Session 1: Completed session (A teaches B)
        const completedDate = new Date(Date.now() - (sessionCounter + 2) * 2 * 86400000);
        const s1 = await Session.create({
          exchangeRequest: reqDoc._id,
          participants: [userA._id, userB._id],
          proposer: userA._id,
          teacher: userA._id,
          learner: userB._id,
          skillName: aTeachesB.skillName,
          canonicalSlug: aTeachesB.canonicalSlug,
          title: `${aTeachesB.skillName} Foundations with ${userA.fullName.split(' ')[0]}`,
          scheduledStart: completedDate,
          durationMinutes: 60,
          timezone: userA.timezone,
          mode: 'Online',
          meetingDetails: `https://meet.skillswap.dev/room-${sessionCounter + 101}`,
          status: 'Completed',
          completedAt: new Date(completedDate.getTime() + 60 * 60000),
        });
        sessionsCreated += 1;

        // Create mutual reviews for completed session
        await Review.create({
          session: s1._id,
          reviewer: userB._id,
          reviewee: userA._id,
          rating: sessionCounter % 4 === 0 ? 4 : 5,
          comment: feedbackTemplates[sessionCounter % feedbackTemplates.length],
        });
        await Review.create({
          session: s1._id,
          reviewer: userA._id,
          reviewee: userB._id,
          rating: 5,
          comment: 'Engaged learner with great questions throughout the session!',
        });
        reviewsCreated += 2;

        // Session 2: Upcoming Confirmed or Proposed session (B teaches A)
        const nextStatus = sessionCounter % 3 === 0 ? 'Proposed' : sessionCounter % 5 === 0 ? 'Cancelled' : 'Confirmed';
        const futureDate = new Date(Date.now() + (sessionCounter + 1) * 86400000);
        await Session.create({
          exchangeRequest: reqDoc._id,
          participants: [userA._id, userB._id],
          proposer: userB._id,
          teacher: userB._id,
          learner: userA._id,
          skillName: bTeachesA.skillName,
          canonicalSlug: bTeachesA.canonicalSlug,
          title: `${bTeachesA.skillName} Deep Dive with ${userB.fullName.split(' ')[0]}`,
          scheduledStart: futureDate,
          durationMinutes: sessionCounter % 2 === 0 ? 60 : 45,
          timezone: userB.timezone,
          mode: reqDoc.proposedMode,
          meetingDetails: `https://meet.skillswap.dev/room-${sessionCounter + 201}`,
          status: nextStatus,
          cancellationReason: nextStatus === 'Cancelled' ? 'Rescheduling to next week due to travel.' : '',
        });
        sessionsCreated += 1;
        sessionCounter += 1;
      }

      // Recalculate reputation on all demo users
      for (const u of createdUsers) {
        await recalculateUserReputation(u._id);
      }
    }

    const totals = {
      users: await User.countDocuments(),
      skills: await Skill.countDocuments(),
      exchangeRequests: await ExchangeRequest.countDocuments(),
      sessions: await Session.countDocuments(),
      reviews: await Review.countDocuments(),
    };

    console.log(
      `Demo seed complete! Added requests: ${requestsCreated}, sessions: ${sessionsCreated}, reviews: ${reviewsCreated}.`
    );
    console.log('Current database totals:', totals);
    console.log(`All demo accounts (@skillswap.dev) use password: ${DEMO_PASSWORD}`);
  } finally {
    await disconnectDB();
  }
}

runDemoSeed().catch((err) => {
  console.error('Demo seed failed:', err);
  process.exit(1);
});

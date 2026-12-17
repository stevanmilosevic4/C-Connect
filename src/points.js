// C>Connect — the points system (rules engine).
//
// One currency: points. Every approved activity earns points.
//  · Lifetime points  → drive your level (Catalyst → Builder → Constructor).
//  · Balance          → what you can spend in the Rewards store.
//  · Pending          → submitted, waiting for verification.
//  · Locked           → counts toward your level, but only becomes spendable when
//                       a real outcome happens (anti-fraud for schools & leads).
//
// Non-profit rule: points have NO cash value and are never paid out as cash.
// They are redeemed for gift cards, merch, experiences and level perks.
// Budget anchor (internal only, never shown as cash): 10 points ≈ €1 of reward cost.
//
// Verification is designed so Regional Managers do almost nothing:
//  auto        → system checks (check-in codes, double opt-in, Salesforce match, quiz)
//  school      → one-click "Did this visit happen?" email to the school contact;
//                no answer in 7 days → falls back to a supervisor
//  supervisor  → student assistant or Builder+ peer reviewer (2 taps)
//  marketing   → marketing team (they review content for use anyway)
//  rm          → only RM-trip joins and escalations

export const POINT_VALUE_EUR = 0.1; // internal budgeting only

export const VERIFY = {
  auto: { label: 'Verified automatically', short: 'Auto', icon: 'zap', color: 'var(--cu-healthy-green)',
    how: 'The system checks it — no one has to review.' },
  school: { label: 'Confirmed by the school', short: 'School', icon: 'school', color: 'var(--cu-mobility-blue)',
    how: 'The school contact gets a one-click “Did this visit happen?” email. No reply in 7 days → a supervisor checks your photos.' },
  supervisor: { label: 'Checked by a supervisor', short: 'Supervisor', icon: 'shield', color: 'var(--cu-confident-blue)',
    how: 'A student assistant or senior ambassador checks it — usually within 48 hours.' },
  marketing: { label: 'Approved by marketing', short: 'Marketing', icon: 'camera', color: 'var(--cu-navy)',
    how: 'Marketing reviews content before it is used. Approval releases your points.' },
  rm: { label: 'Confirmed by your Regional Manager', short: 'RM', icon: 'target', color: 'var(--cu-diversity-red)',
    how: 'Your Regional Manager confirms with one tap.' },
};

// Where an activity is started in the app (screen key) — null = generic submit form.
// proof: what the ambassador provides in the generic form.
export const ACTIVITY_GROUPS = [
  { key: 'start', label: 'Get started' },
  { key: 'visits', label: 'Visits & fairs' },
  { key: 'leads', label: 'Schools & leads' },
  { key: 'help', label: 'Help prospective students' },
  { key: 'content', label: 'Content' },
  { key: 'mentor', label: 'Train & mentor (Constructor level)' },
  { key: 'bonus', label: 'Bonuses' },
];

export const ACTIVITIES = [
  // --- Get started ---
  { key: 'profile', group: 'start', label: 'Complete your profile', pts: 20, verify: 'auto',
    cap: 'Once', proof: null, desc: 'Photo, programme, countries and WhatsApp number.' },
  { key: 'training', group: 'start', label: 'Finish ambassador training', pts: 50, verify: 'auto',
    cap: 'Once', proof: null, desc: 'Short online module + 10-question quiz (pass mark 8/10).' },

  // --- Visits & events ---
  { key: 'visit', group: 'visits', label: 'Complete a school visit', pts: 500, ptsAlumni: 1000, voucher: 50, verify: 'school',
    cap: 'Per visit', screen: 'map', proof: 'photos',
    desc: 'Request via the map, present, upload 2+ photos and a 3-line report.' },
  { key: 'fair', group: 'visits', label: 'Staff a fair or expo', pts: 500, ptsAlumni: 1000, voucher: 50, verify: 'auto',
    cap: 'Per fair', screen: 'fairs', proof: 'code',
    desc: 'Sign up in Fairs, then enter the check-in code shown at the stand. Same points as a school visit. Alumni earn double.' },
  { key: 'long_event', group: 'visits', label: 'Long fair bonus (5h+)', pts: 500, ptsAlumni: 1000, voucher: 50, verify: 'supervisor',
    cap: 'Per fair', proof: 'note', desc: 'A fair of 5 hours or more earns double: the fair points and voucher again on top.' },
  { key: 'info_session', group: 'visits', label: 'Host an info session or webinar', pts: 300, voucher: 20, verify: 'auto',
    cap: 'Per session', proof: 'link',
    desc: 'At your old school or online. Attendees register via your personal link — 5+ attendees counts.' },
  { key: 'bring_prospect', group: 'visits', label: 'Bring a prospective student to campus', pts: 500, ptsMax: 1000, voucher: 20, verify: 'auto',
    cap: 'Per prospect', proof: 'note',
    desc: 'To an open day or a campus tour. They check in with your code: +500. If they apply: +500 more.' },
  { key: 'prospect_applied', group: 'visits', label: 'Your campus guest applies', pts: 500, verify: 'auto',
    cap: 'Per prospect', proof: null, desc: 'Matched automatically when the student you brought to campus applies.' },
  { key: 'rm_trip', group: 'visits', label: 'Join a Regional Manager on a trip', pts: 300, verify: 'rm',
    cap: 'Per day', proof: 'note', desc: 'From the travel calendar. Join requests are approved by the recruitment team.' },

  // --- Schools & leads (anti-fraud: points are LOCKED until an outcome) ---
  { key: 'add_school', group: 'leads', label: 'Add a new school + contact emails', pts: 20, verify: 'auto',
    locked: true, cap: 'Per school', proof: 'school',
    unlock: 'Unlocks when the school replies or a visit happens.',
    desc: 'Checked against Salesforce for duplicates; emails must match the school’s domain and not bounce.' },
  { key: 'add_contact', group: 'leads', label: 'Add a counselor / principal contact', pts: 10, verify: 'auto',
    locked: true, cap: 'Per contact', proof: 'school',
    unlock: 'Unlocks when the contact replies or a visit happens.',
    desc: 'For a school already in the app. The address must not bounce.' },
  { key: 'lead', group: 'leads', label: 'Refer a prospective student', pts: 10, verify: 'auto',
    locked: true, cap: 'Per student', screen: 'refer-student', proof: null,
    unlock: 'Unlocks when they confirm their interest.',
    desc: 'They get a link to confirm interest (double opt-in — also our GDPR consent).' },
  { key: 'lead_applied', group: 'leads', label: 'Your referral applies', pts: 100, verify: 'auto',
    cap: 'Per student', proof: null, desc: 'Matched automatically in Salesforce.' },
  { key: 'lead_enrolled', group: 'leads', label: 'Your referral enrols', pts: 2000, verify: 'auto',
    cap: 'Per student', proof: null, desc: 'The biggest reward in the app — enough for a €200 gift card.' },
  { key: 'signup_lead', group: 'leads', label: 'Sign-up sheet lead (confirmed)', pts: 5, verify: 'auto',
    cap: 'Per lead', screen: 'signup-sheet', proof: null,
    desc: 'Each student on your sheet who confirms interest by link.' },

  // --- Help prospective students (goes to the Regional Manager) ---
  { key: 'prospect_chat', group: 'help', label: 'Talk to a prospective or admitted student', pts: 50, verify: 'rm',
    cap: 'Per conversation', proof: 'note',
    desc: 'A call or chat to answer their questions about studying at Constructor University Bremen — life in Bremen, classes, housing, visas.' },
  { key: 'campus_tour', group: 'help', label: 'Give a campus tour', pts: 150, verify: 'supervisor',
    cap: 'Per tour', proof: 'note', roles: ['student'],
    desc: 'Show visiting students and families around campus. Arranged with the recruitment team.' },
  { key: 'market_insight', group: 'help', label: 'Share insight about your country', pts: 50, verify: 'rm',
    cap: 'Per report', proof: 'note',
    desc: 'How the school system works, application deadlines, where students usually apply, scholarships — what our team should know.' },

  // --- Content (marketing reviews it anyway) ---
  { key: 'day_in_life', group: 'content', label: 'Day-in-the-life video', pts: 250, voucher: 25, verify: 'marketing',
    cap: 'Once a year', screen: 'make-video', proof: 'file', guide: 'video', roles: ['student'], desc: '60–90 seconds, real and natural.' },
  { key: 'interview', group: 'content', label: 'Alumni interview', pts: 250, voucher: 25, verify: 'marketing',
    cap: 'Once', screen: 'interview', proof: 'file', roles: ['alumni'], desc: '20 written questions + headshot.' },
  { key: 'reel', group: 'content', label: 'Short reel / TikTok', pts: 100, voucher: 10, verify: 'marketing',
    cap: 'Per reel', proof: 'file', guide: 'video', desc: 'Vertical, 15–45 seconds, usable on our channels.' },
  { key: 'photo_set', group: 'content', label: 'Photos for social media (5+)', pts: 50, voucher: 10, verify: 'marketing',
    cap: 'Per set', proof: 'file', guide: 'photo', desc: 'Campus life, events or a visit — consent from people shown.' },
  { key: 'social_post', group: 'content', label: 'Public post tagging Constructor', pts: 30, voucher: 5, verify: 'supervisor',
    cap: 'Per post', proof: 'link', desc: 'Paste the link. Must tag Constructor University Bremen.' },
  { key: 'translation', group: 'content', label: 'Translate a page or brochure', pts: 100, verify: 'marketing', noVoucher: true,
    cap: 'Per piece', proof: 'file', desc: 'Into your native language, on request from marketing.' },
  { key: 'creator', group: 'content', label: 'Connect us with a creator', pts: 200, ptsMax: 1000, voucherNote: 'possible voucher', verify: 'marketing',
    cap: 'When they post', proof: 'link', desc: '200–1,000 points by reach, once the creator posts about us.' },

  // --- Train & mentor (Constructor level unlocks this) ---
  { key: 'train_session', group: 'mentor', label: 'Run a training for new ambassadors', pts: 150, verify: 'auto',
    cap: 'Per session', screen: 'train', proof: 'code', minLevel: 'constructor',
    desc: '3+ attendees check in with your session code.' },
  { key: 'trainee_active', group: 'mentor', label: 'Your trainee completes a first activity', pts: 100, verify: 'auto',
    cap: 'Per trainee, within 30 days', screen: 'train', proof: null, minLevel: 'constructor',
    desc: 'Rewards real outcomes, not attendance.' },
  { key: 'peer_review', group: 'mentor', label: 'Review a peer submission', pts: 5, verify: 'auto',
    cap: 'Per review', screen: 'review-queue', proof: null, minLevel: 'builder',
    desc: 'Builder+ peer reviewers only. Never your own or your trainees’ work.' },

  // --- Bonuses ---
  { key: 'streak', group: 'bonus', label: '3-month streak', pts: 100, verify: 'auto',
    cap: 'Every 3 months', proof: null, desc: 'At least one approved activity in each of 3 months in a row.' },
  { key: 'season_top3', group: 'bonus', label: 'Top 3 in your region this season', pts: 300, verify: 'auto',
    cap: 'Per season', proof: null, desc: 'Plus a featured spot in the regional WhatsApp group.' },
];

export const activity = (key) => ACTIVITIES.find((a) => a.key === key);

// Amazon vouchers come ON TOP of points for selected activities. Released on
// approval and sent in the monthly batch. Vouchers are never cash.
export const voucherFor = (key) => activity(key)?.voucher || 0;
export function voucherText(key) {
  const a = activity(key);
  if (a?.voucher) return `€${a.voucher} voucher`;
  return a?.voucherNote || '';
}

export function pointsFor(key, role) {
  const a = activity(key);
  if (!a) return 0;
  return role === 'alumni' && a.ptsAlumni ? a.ptsAlumni : a.pts;
}

// ---- Levels ---------------------------------------------------------------
// Constructor needs points AND a proven outcome — mirrors Constructor Theory:
// “cause a change, and do it again, reliably.”
export const LEVELS = [
  { key: 'catalyst', name: 'Catalyst', min: 0,
    unlocks: ['Merch in the Rewards store', 'Welcome pack + digital badge'] },
  { key: 'builder', name: 'Builder', min: 2000,
    unlocks: ['Gift cards in the Rewards store', 'Named, branded hoodie (free)', 'Become a peer reviewer (+5 per review)'] },
  { key: 'constructor', name: 'Constructor', min: 5000, outcome: true,
    outcomeLabel: '1 enrolment traced to you, or 3 trainees activated',
    unlocks: ['Train new ambassadors and earn', 'Premium kit + reference letter (free)', 'Priority for RM trips', 'Level perks (subject to university approval)'] },
];

export const levelIdx = (key) => LEVELS.findIndex((l) => l.key === key);

export function levelFor(lifetime, hasOutcome) {
  if (lifetime >= 5000 && hasOutcome) return 'constructor';
  if (lifetime >= 2000) return 'builder';
  return 'catalyst';
}

export function nextLevelInfo(lifetime, hasOutcome) {
  const cur = levelFor(lifetime, hasOutcome);
  const i = levelIdx(cur);
  const next = LEVELS[i + 1];
  if (!next) return { cur, next: null, toGo: 0, value: 1, max: 1 };
  const base = LEVELS[i].min;
  return {
    cur, next,
    toGo: Math.max(0, next.min - lifetime),
    value: Math.min(lifetime, next.min) - base,
    max: next.min - base,
    needsOutcome: next.outcome && !hasOutcome,
  };
}

export const meetsLevel = (have, need) => !need || levelIdx(have) >= levelIdx(need);

// ---- Rewards store --------------------------------------------------------
// Fulfilled by the recruitment admin in ONE batch per month (no RM work).
export const REWARD_GROUPS = [
  { key: 'merch', label: 'Merch' },
  { key: 'giftcard', label: 'Gift cards' },
  { key: 'experience', label: 'Experiences' },
  { key: 'perk', label: 'Level perks' },
];

export const REWARD_CATALOG = [
  { id: 'stickers', group: 'merch', name: 'Sticker & pin pack', pts: 50, icon: 'sparkles' },
  { id: 'bottle', group: 'merch', name: 'Constructor water bottle', pts: 150, icon: 'gift' },
  { id: 'tote', group: 'merch', name: 'Constructor tote bag', pts: 120, icon: 'gift' },
  { id: 'tshirt', group: 'merch', name: 'Constructor T-shirt', pts: 200, icon: 'gift' },
  { id: 'hoodie', group: 'merch', name: 'Named, branded hoodie', pts: 400, icon: 'gift', freeAt: 'builder' },
  { id: 'backpack', group: 'merch', name: 'Premium backpack', pts: 600, icon: 'gift' },

  { id: 'gc10', group: 'giftcard', name: '€10 Amazon gift card', pts: 100, icon: 'gift', minLevel: 'builder' },
  { id: 'gc25', group: 'giftcard', name: '€25 Amazon gift card', pts: 250, icon: 'gift', minLevel: 'builder' },
  { id: 'gc50', group: 'giftcard', name: '€50 Amazon gift card', pts: 500, icon: 'gift', minLevel: 'builder' },

  { id: 'lunch', group: 'experience', name: 'Lunch with the recruitment team', pts: 300, icon: 'users' },
  { id: 'linkedin', group: 'experience', name: 'LinkedIn recommendation from your RM', pts: 400, icon: 'award', minLevel: 'builder' },
  { id: 'vip', group: 'experience', name: 'VIP seat at a university event', pts: 500, icon: 'star' },
  { id: 'reference', group: 'experience', name: 'Reference letter from the university', pts: 0, icon: 'mail', minLevel: 'constructor' },

  { id: 'housing', group: 'perk', name: 'Campus housing priority — Year 2 & 3', pts: 0, icon: 'home', minLevel: 'constructor', review: true },
  { id: 'scholarship', group: 'perk', name: 'Scholarship consideration', pts: 0, icon: 'award', minLevel: 'constructor', review: true },
];


// ---- Season leaderboard ----------------------------------------------------
export const SEASON = { name: 'Winter 2026/27', ends: '28 Feb 2027',
  prizes: ['1st · Premium backpack + 300 bonus points', '2nd · Hoodie + 300 bonus points', '3rd · T-shirt + 300 bonus points'] };

// ---- Fraud & quality rules (shown in RM/admin rules) ----------------------
export const RULES = [
  'Points have no cash value and can’t be exchanged for money.',
  'School and lead points stay locked until a real outcome (reply, visit, confirmed interest).',
  'Duplicates are checked against Salesforce — only the first person to add a school earns.',
  'No caps — ambassadors can do as many activities as they like. Every one still has to be verified before it pays.',
  'Optional trusted fast-track (off by default): items ≤ 100 points from trusted ambassadors auto-approve, 10% audit.',
  'Reviewers never check their own, their trainees’ or the same school’s submissions.',
  'Anything over 500 points that isn’t auto-verified is escalated to the Regional Manager.',
  'Fake submissions: all pending points void, points clawed back, access removed.',
  'Gift cards: Builder level+, no monthly limit, fulfilled in one monthly batch.',
  'Amazon vouchers come on top of points for visits, fairs, info sessions, campus guests and content — released on approval, sent in the monthly batch.',
  'Points are for student and alumni ambassadors only.',
];

// ---- Marketing content guidelines -----------------------------------------
// DRAFT — marketing to finalise. Shown on every video / photo submission.
export const GUIDELINES_STATUS = 'Draft — marketing team to finalise';
export const CONTENT_GUIDELINES = {
  video: [
    'Real and natural: lectures, labs, campus, friends. No heavy filters.',
    'Say the full name: “Constructor University Bremen”, never “CU”.',
    'Highest quality your phone allows. Good light, clear sound, steady shot.',
    'Only music you have the rights to — or no music.',
    'Everyone filmed has agreed to appear.',
    'Reels: vertical 9:16, 15–45 s. Day in the life: 60–90 s.',
  ],
  photo: [
    'At least 5 sharp, well-lit photos. No screenshots, no collages.',
    'Show real moments: people, campus, events. Avoid empty rooms.',
    'No heavy filters or edits — marketing edits for brand.',
    'Everyone recognisable has agreed to be photographed.',
    'Original files, not compressed (no WhatsApp forwarding).',
  ],
};

export const fmt = (n) => n.toLocaleString('en-GB');

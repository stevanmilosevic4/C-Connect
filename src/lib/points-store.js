// C>Connect — points ledger store.
// One shared, in-memory ledger for the whole demo, so an approval in the
// Supervisor or Regional Manager view shows up instantly in the ambassador's
// wallet. Persisted to localStorage so the demo survives a reload. When the
// Supabase backend is configured, every change is mirrored there too (see
// api.js → points functions); the app never waits on it.
import React from 'react';
import { activity, pointsFor, voucherFor, levelFor, nextLevelInfo, REWARD_CATALOG, meetsLevel } from '../points.js';
import { mirrorLedger, mirrorRedemption } from './api.js';

const KEY = 'cconnect.points.v5';
const today = () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
const uid = () => (crypto?.randomUUID?.() || 'e' + Date.now() + Math.random().toString(16).slice(2));

// ---- People in the demo ----------------------------------------------------
export const PEOPLE = {
  maria: { name: 'Maria Sánchez', role: 'student', region: 'Germany', trusted: true },
  jonas: { name: 'Jonas Krause', role: 'alumni', region: 'Germany', trusted: true },
  anna: { name: 'Anna Brandt', role: 'student', region: 'Germany', trusted: false },
  lukas: { name: 'Lukas Gruber', role: 'student', region: 'Germany', trusted: false },
  sanne: { name: 'Sanne de Vries', role: 'alumni', region: 'Germany', trusted: true },
  emre: { name: 'Emre Yılmaz', role: 'student', region: 'Germany', trusted: true },
  chloe: { name: 'Chloé Martin', role: 'student', region: 'Germany', trusted: false },
};

// Fair check-in codes — the RM (or any staff member) shows this at the stand.
export const FAIR_CODES = { f1: 'BER4821', f2: 'HAM3307', f3: 'MUC5190' };
export const TRAINING_CODE = 'TRAIN26';

// ---- Seed ledger ------------------------------------------------------------
// [who, activity, pts, status, date, extra]
// Seeded vouchers count as already sent, unless marked voucherDue.
const e = (who, act, pts, status, date, extra = {}) => ({
  id: uid(), who, act, pts, status, date, locked: !!activity(act)?.locked && status === 'approved' && !extra.unlocked,
  voucher: voucherFor(act), voucherSent: status === 'approved' && !extra.voucherDue,
  ...extra,
});

function seed() {
  const ledger = [
    // Maria — Builder, 1,850 lifetime
    e('maria', 'profile', 20, 'approved', '02 Sep'),
    e('maria', 'training', 50, 'approved', '03 Sep'),
    e('maria', 'visit', 500, 'approved', '06 Oct', { note: 'Leibniz Gymnasium' }),
    e('maria', 'visit', 500, 'approved', '24 Oct', { note: 'Goethe Gymnasium' }),
    e('maria', 'fair', 500, 'approved', '08 Nov', { note: 'Bremen Study Fair' }),
    e('maria', 'visit', 500, 'approved', '20 Nov', { note: 'Leibniz Gymnasium' }),
    e('maria', 'add_school', 20, 'approved', '22 Nov', { note: 'Humboldt Schule', unlocked: false }),
    e('maria', 'lead', 10, 'approved', '23 Nov', { note: 'Lea Klein — confirmed interest', unlocked: true,
      lead: { name: 'Lea Klein', school: 'Leibniz Gymnasium', country: 'Germany', email: 'lea.klein@mail.de', whatsapp: '+49 160 555 0142',
        level: 'Bachelor', programme: 'Computer Science & AI', interest: 'Very interested', intake: 'Fall 2027',
        notes: 'Top of her class in maths. Asked about scholarships and housing. Parents are supportive.', consent: true, status: 'contacted' } }),
    e('maria', 'lead_applied', 100, 'approved', '28 Nov', { note: 'Lea K. applied' }),
    e('maria', 'photo_set', 50, 'approved', '29 Nov', { note: 'Campus winter shots' }),
    e('maria', 'reel', 100, 'approved', '01 Dec', { note: 'Lab tour reel', voucherDue: true }),
    e('maria', 'streak', 100, 'approved', '01 Dec'),
    e('maria', 'social_post', 30, 'approved', '03 Dec', { note: 'Instagram story' }),
    e('maria', 'add_contact', 10, 'approved', '04 Dec', { note: 'Lincoln HS — Dr. A. Weber' }),
    e('maria', 'social_post', 30, 'approved', '05 Dec', { note: 'LinkedIn post' }),
    e('maria', 'photo_set', 50, 'approved', '06 Dec', { note: 'Open day', voucherDue: true }),
    e('maria', 'info_session', 300, 'declined', '07 Dec', { note: 'Only 2 attendees registered', reason: 'Needs 5+ registered attendees.' }),
    e('maria', 'social_post', 30, 'pending', '09 Dec', { note: 'instagram.com/p/Cx…', verifyBy: 'supervisor', evidence: 'Instagram post · tags @constructor.university' }),
    e('maria', 'visit', 500, 'pending', '10 Dec', { note: 'Lincoln High School', verifyBy: 'school', evidence: 'Awaiting the school’s one-click confirmation (sent 10 Dec)' }),

    // Jonas — Constructor, has an enrolment
    e('jonas', 'profile', 20, 'approved', '12 Jan'),
    e('jonas', 'visit', 1000, 'approved', '03 Feb', { note: 'Goethe Gymnasium' }),
    e('jonas', 'visit', 1000, 'approved', '18 Mar', { note: 'Leibniz Gymnasium' }),
    e('jonas', 'fair', 1000, 'approved', '04 Apr', { note: 'Berlin Education Expo' }),
    e('jonas', 'long_event', 1000, 'approved', '05 Apr', { note: 'Berlin Education Expo — 2 full days' }),
    e('jonas', 'visit', 1000, 'approved', '12 Oct', { note: 'Frankfurt International School' }),
    e('jonas', 'interview', 250, 'approved', '10 Feb'),
    e('jonas', 'lead', 10, 'approved', '14 Jan', { note: 'Tim R.', unlocked: true }),
    e('jonas', 'lead_applied', 100, 'approved', '02 Mar', { note: 'Tim R. applied' }),
    e('jonas', 'lead_enrolled', 2000, 'approved', '01 Sep', { note: 'Tim R. enrolled — BSc Computer Science' }),
    e('jonas', 'train_session', 150, 'approved', '20 Nov', { note: '4 new ambassadors trained' }),
    e('jonas', 'trainee_active', 100, 'approved', '02 Dec', { note: 'Anna Brandt — first visit' }),

    // Others (season leaderboard + queues)
    e('anna', 'profile', 20, 'approved', '10 Nov'),
    e('anna', 'training', 50, 'approved', '20 Nov'),
    e('anna', 'visit', 500, 'approved', '02 Dec', { note: 'Leibniz Gymnasium' }),
    e('anna', 'visit', 500, 'pending', '01 Dec', { note: 'Gymnasium West', verifyBy: 'supervisor',
      evidence: 'School did not reply in 7 days · 3 photos + report attached', flag: 'School silent' }),
    e('anna', 'add_school', 20, 'approved', '05 Dec', { note: 'Kraków Gymnasium' }),
    e('anna', 'lead', 10, 'pending', '11 Dec', { note: 'Piotr Nowak', verifyBy: 'auto', evidence: 'Awaiting the student’s confirmation link',
      lead: { name: 'Piotr Nowak', school: 'Kraków Gymnasium', country: 'Poland', email: 'piotr.nowak@poczta.pl', whatsapp: '+48 601 222 333',
        level: 'Bachelor', programme: 'Engineering & Robotics', interest: 'Very interested', intake: 'Fall 2027',
        notes: 'Builds robots in his school club. Worried about tuition — please mention scholarships.', consent: true, status: 'new' } }),
    e('lukas', 'profile', 20, 'approved', '15 Oct'),
    e('lukas', 'visit', 500, 'approved', '12 Nov', { note: 'Mozart Gymnasium' }),
    e('lukas', 'fair', 500, 'approved', '22 Nov', { note: 'Vienna BeSt' }),
    e('lukas', 'info_session', 300, 'pending', '08 Dec', { note: 'Webinar for Graz Realgymnasium', verifyBy: 'rm', escalated: true,
      evidence: 'Supervisor escalated: 4 registered, 7 claimed — please confirm', flag: 'Escalated' }),
    e('sanne', 'profile', 20, 'approved', '02 Sep'),
    e('sanne', 'visit', 1000, 'approved', '14 Oct', { note: 'Amstel Lyceum' }),
    e('sanne', 'fair', 1000, 'approved', '18 Nov', { note: 'Amsterdam Uni Fair' }),
    e('sanne', 'long_event', 1000, 'pending', '18 Nov', { note: 'Amsterdam Uni Fair — 7 hours', verifyBy: 'supervisor',
      evidence: 'Fair schedule 09:00–16:00 · check-in at 08:52' }),
    e('emre', 'profile', 20, 'approved', '01 Oct'),
    e('emre', 'visit', 500, 'approved', '06 Nov', { note: 'Frankfurt International School' }),
    e('emre', 'visit', 500, 'approved', '27 Nov', { note: 'Frankfurt International School', voucherDue: true }),
    e('emre', 'reel', 100, 'approved', '30 Nov'),
    e('emre', 'lead', 10, 'pending', '12 Dec', { note: 'Leonie Schulz', verifyBy: 'auto', evidence: 'Awaiting the student’s confirmation link',
      lead: { name: 'Leonie Schulz', school: 'Frankfurt International School', country: 'Germany', email: 'leonie.s@web.de', whatsapp: '+49 171 444 9087',
        level: 'Bachelor', programme: 'Business, Economics & Management', interest: 'Somewhat interested', intake: 'Fall 2028',
        notes: 'Year 11, comparing Germany and the Netherlands. Would like to visit campus.', consent: true, status: 'new' } }),
    e('emre', 'day_in_life', 250, 'pending', '13 Dec', { note: 'day-in-the-life-emre.mp4', verifyBy: 'marketing', evidence: '74 s · vertical · 1080p' }),
    e('emre', 'social_post', 30, 'pending', '10 Dec', { note: 'tiktok.com/@emre…', verifyBy: 'supervisor',
      evidence: 'TikTok · 6.2k views · tags Constructor University Bremen' }),
    e('chloe', 'profile', 20, 'approved', '20 Nov'),
    e('chloe', 'photo_set', 50, 'pending', '09 Dec', { note: 'Paris info evening', verifyBy: 'marketing', evidence: '7 photos' }),
    e('maria', 'reel', 100, 'pending', '14 Dec', { note: 'Winter on campus reel', verifyBy: 'marketing', evidence: '32 s · 9:16 · original audio' }),
    e('anna', 'market_insight', 50, 'pending', '10 Dec', { note: 'Polish schools apply by May; most choose Warsaw or Kraków. Matura results come in July — offers must allow for that.', verifyBy: 'rm' }),
  ];
  const redemptions = [
    { id: uid(), who: 'maria', reward: 'gc25', pts: 250, status: 'fulfilled', date: '15 Nov' },
    { id: uid(), who: 'maria', reward: 'tshirt', pts: 200, status: 'fulfilled', date: '30 Nov' },
    { id: uid(), who: 'jonas', reward: 'gc50', pts: 500, status: 'fulfilled', date: '01 Oct' },
    { id: uid(), who: 'jonas', reward: 'vip', pts: 500, status: 'requested', date: '08 Dec' },
    { id: uid(), who: 'sanne', reward: 'gc25', pts: 250, status: 'requested', date: '09 Dec' },
    { id: uid(), who: 'emre', reward: 'hoodie', pts: 400, status: 'requested', date: '10 Dec' },
  ];
  return { ledger, redemptions, settings: { trustedAutoApprove: false, schoolConfirm: true, peerReview: true } };
}

// ---- Store plumbing ---------------------------------------------------------
let state = load();
const listeners = new Set();
function load() {
  try {
    const raw = typeof localStorage !== 'undefined' && localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return seed();
}
function set(next) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  listeners.forEach((l) => l());
}
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const getState = () => state;
export function usePoints() { return React.useSyncExternalStore(subscribe, getState, getState); }
export function resetPoints() { set(seed()); }

// ---- Selectors ---------------------------------------------------------------
export function summary(s, who) {
  const mine = s.ledger.filter((x) => x.who === who);
  const approved = mine.filter((x) => x.status === 'approved');
  const lifetime = approved.reduce((a, x) => a + x.pts, 0);
  const lockedPts = approved.filter((x) => x.locked).reduce((a, x) => a + x.pts, 0);
  const spent = s.redemptions.filter((r) => r.who === who && r.status !== 'cancelled').reduce((a, r) => a + r.pts, 0);
  const pending = mine.filter((x) => x.status === 'pending').reduce((a, x) => a + x.pts, 0);
  const trainees = approved.filter((x) => x.act === 'trainee_active').length;
  const outcome = approved.some((x) => x.act === 'lead_enrolled') || trainees >= 3;
  const level = levelFor(lifetime, outcome);
  const vouchersEarned = approved.reduce((a, x) => a + (x.voucher || 0), 0);
  const vouchersDue = approved.filter((x) => !x.voucherSent).reduce((a, x) => a + (x.voucher || 0), 0);
  const vouchersPending = mine.filter((x) => x.status === 'pending').reduce((a, x) => a + (x.voucher || 0), 0);
  return {
    vouchersEarned, vouchersDue, vouchersPending,
    lifetime, pending, locked: lockedPts, balance: lifetime - lockedPts - spent, spent,
    outcome, level, next: nextLevelInfo(lifetime, outcome), approvedCount: approved.length,
    declinedCount: mine.filter((x) => x.status === 'declined').length,
  };
}
export const historyOf = (s, who) => [
  ...s.ledger.filter((x) => x.who === who).map((x) => ({ ...x, kind: 'earn' })),
  ...s.redemptions.filter((r) => r.who === who).map((r) => ({ ...r, kind: 'spend' })),
].reverse();

// This season's leaderboard (approved points since 1 Sep).
export function leaderboard(s) {
  return Object.keys(PEOPLE).map((who) => ({
    who, ...PEOPLE[who],
    pts: s.ledger.filter((x) => x.who === who && x.status === 'approved').reduce((a, x) => a + x.pts, 0),
  })).sort((a, b) => b.pts - a.pts);
}

export const queueFor = (s, verifier) => s.ledger.filter((x) => x.status === 'pending' && (
  verifier === 'rm' ? x.verifyBy === 'rm' || x.escalated : x.verifyBy === verifier && !x.escalated));

// Student referrals with the ambassador's feedback — go straight to the RM.
export const leadsOf = (s) => s.ledger.filter((x) => x.act === 'lead' && x.lead).slice().reverse();

// ---- Actions -----------------------------------------------------------------
// Submit an activity. Auto-verified items with a valid code are approved at once.
export function submitActivity({ who, act, role, note, evidence, pts, autoApprove = false, lead }) {
  const a = activity(act);
  const value = pts ?? pointsFor(act, role);
  const person = PEOPLE[who];
  const trustedFast = state.settings.trustedAutoApprove && person?.trusted && value <= 100
    && a.verify === 'supervisor';
  const approved = autoApprove || trustedFast;
  const entry = {
    id: uid(), who, act, pts: value, date: today(), note: note || '', evidence: evidence || '',
    status: approved ? 'approved' : 'pending',
    verifyBy: a.verify, locked: approved && !!a.locked,
    auto: approved, audit: trustedFast,
    voucher: voucherFor(act), voucherSent: false,
    ...(lead ? { lead: { ...lead, status: 'new' } } : {}),
  };
  set({ ...state, ledger: [...state.ledger, entry] });
  mirrorLedger(entry);
  return entry;
}

export function reviewEntry(id, status, reviewer = 'Supervisor', reason = '') {
  let changed;
  const ledger = state.ledger.map((x) => {
    if (x.id !== id) return x;
    changed = { ...x, status, reviewer, reason, locked: status === 'approved' && !!activity(x.act)?.locked, escalated: false };
    return changed;
  });
  set({ ...state, ledger });
  if (changed) mirrorLedger(changed);
}

export function escalateEntry(id) {
  set({ ...state, ledger: state.ledger.map((x) => (x.id === id ? { ...x, escalated: true, flag: 'Escalated' } : x)) });
}

// Unlock outcome-gated points (e.g. the school replied / a visit happened).
export function unlockEntry(id) {
  set({ ...state, ledger: state.ledger.map((x) => (x.id === id ? { ...x, locked: false } : x)) });
}

export function canRedeem(s, who, rewardId) {
  const r = REWARD_CATALOG.find((x) => x.id === rewardId);
  const sm = summary(s, who);
  if (!r) return { ok: false, why: 'Unknown reward' };
  if (r.review) return { ok: false, why: 'Subject to university approval — coming soon' };
  if (!meetsLevel(sm.level, r.minLevel)) return { ok: false, why: `Unlocks at ${r.minLevel[0].toUpperCase() + r.minLevel.slice(1)}` };
  if (r.freeAt && meetsLevel(sm.level, r.freeAt)) return { ok: true, free: true };
  if (sm.balance < r.pts) return { ok: false, why: `${r.pts - sm.balance} more points needed` };
  return { ok: true };
}

export function redeem(who, rewardId) {
  const r = REWARD_CATALOG.find((x) => x.id === rewardId);
  const check = canRedeem(state, who, rewardId);
  if (!check.ok) throw new Error(check.why);
  const red = { id: uid(), who, reward: rewardId, pts: check.free ? 0 : r.pts, status: 'requested', date: today() };
  set({ ...state, redemptions: [...state.redemptions, red] });
  mirrorRedemption(red);
  return red;
}

// Approved activities whose Amazon voucher hasn't been sent yet.
export const vouchersDue = (s) => s.ledger.filter((x) => x.status === 'approved' && x.voucher && !x.voucherSent);

export function fulfilAll() {
  const redemptions = state.redemptions.map((r) => (r.status === 'requested' ? { ...r, status: 'fulfilled' } : r));
  const ledger = state.ledger.map((x) => (x.status === 'approved' && x.voucher && !x.voucherSent ? { ...x, voucherSent: true } : x));
  set({ ...state, redemptions, ledger });
  redemptions.forEach((r) => mirrorRedemption(r));
}

export function cancelRedemption(id) {
  set({ ...state, redemptions: state.redemptions.map((r) => (r.id === id && r.status === 'requested' ? { ...r, status: 'cancelled' } : r)) });
}

export function setSetting(k, v) { set({ ...state, settings: { ...state.settings, [k]: v } }); }

export function checkInCode(who, act, code, expected, role, note) {
  if (String(code).trim().toUpperCase() !== expected) throw new Error('That code doesn’t match. Ask the staff at the stand.');
  const dup = state.ledger.some((x) => x.who === who && x.act === act && x.note === note && x.status !== 'declined');
  if (dup) throw new Error('You’ve already checked in here.');
  return submitActivity({ who, act, role, note, evidence: `Check-in code ${expected}`, autoApprove: true });
}

export function updateLead(id, patch) {
  set({ ...state, ledger: state.ledger.map((x) => (x.id === id && x.lead ? { ...x, lead: { ...x.lead, ...patch } } : x)) });
}

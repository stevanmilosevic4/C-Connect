// C>Connect — points system screens.
// Ambassador: Points hub (Status tab), Earn catalog, generic Submit, Rewards
// store, History, Leaderboard, Fair check-in, Train & mentor.
// Supervisor (student assistant / peer reviewer): Review queue.
// Regional Manager / admin: Points & rewards admin (escalations, monthly
// rewards batch, automation switches, the full points table).
import React from 'react';
import { Button, Card, Avatar, Badge, Chip, StatusPill } from '../ds/index.jsx';
import { Icon } from '../icons.jsx';
import { AppBar, RoundBtn, Screen, SectionLabel, ListRow, TierLadder, TerminalProgress } from '../shell.jsx';
import {
  ACTIVITIES, ACTIVITY_GROUPS, VERIFY, LEVELS, REWARD_CATALOG, REWARD_GROUPS, SEASON, RULES,
  activity, pointsFor, meetsLevel, fmt, POINT_VALUE_EUR, CONTENT_GUIDELINES, GUIDELINES_STATUS,
  voucherFor, voucherText,
} from '../points.js';
import {
  usePoints, summary, historyOf, leaderboard, queueFor, submitActivity, reviewEntry, escalateEntry,
  canRedeem, redeem, fulfilAll, cancelRedemption, setSetting, checkInCode, resetPoints,
  PEOPLE, FAIR_CODES, TRAINING_CODE, leadsOf, updateLead, vouchersDue,
} from '../lib/points-store.js';
import { fairs, regionalManager } from '../data.js';

const lbl = { fontSize: 13, fontWeight: 600, color: 'var(--text-strong)' };
const levelName = (k) => LEVELS.find((l) => l.key === k)?.name || k;
const rewardOf = (id) => REWARD_CATALOG.find((r) => r.id === id);
const chev = <Icon name="chevronRight" size={18} color="var(--neutral-400)" />;

export function useMyPoints(who) {
  const s = usePoints();
  return React.useMemo(() => summary(s, who), [s, who]);
}

// ---- Small atoms -------------------------------------------------------------
export function Pts({ n, size = 14, color = 'var(--cu-navy)', plus = false }) {
  return <span style={{ fontWeight: 900, fontSize: size, color, whiteSpace: 'nowrap' }}>{plus && n > 0 ? '+' : ''}{fmt(n)} pts</span>;
}

// Amazon voucher that comes on top of the points (visits, fairs, content…).
export function VoucherTag({ act, text, size = 11 }) {
  const t = text || voucherText(act);
  if (!t) return null;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: size, fontWeight: 700,
      color: '#8a5a00', background: 'rgba(255,196,0,0.16)', padding: '2px 7px', borderRadius: 999, whiteSpace: 'nowrap' }}>
      <Icon name="gift" size={size + 1} /> {t[0] === '€' ? `+ ${t}` : t}
    </span>
  );
}

export function VerifyChip({ v }) {
  const m = VERIFY[v];
  if (!m) return null;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700,
      color: m.color, background: 'var(--surface-subtle)', border: '1px solid var(--border-subtle)',
      padding: '2px 7px', borderRadius: 999, whiteSpace: 'nowrap' }}>
      <Icon name={m.icon} size={12} /> {m.short}
    </span>
  );
}

function Done({ title, body, nav, to = 'status', cta = 'Done' }) {
  return (
    <Screen bg="var(--surface-subtle)">
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', gap: 14, padding: '0 18px' }}>
        <span style={{ width: 76, height: 76, borderRadius: '50%', background: 'rgba(0,169,135,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ width: 54, height: 54, borderRadius: '50%', background: 'var(--cu-healthy-green)',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="check" size={30} color="#fff" stroke={3} /></span>
        </span>
        <div style={{ fontWeight: 900, fontSize: 21, color: 'var(--cu-navy)' }}>{title}</div>
        <div style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.5, maxWidth: 300 }}>{body}</div>
        <Button variant="primary" size="lg" block style={{ maxWidth: 280 }} onClick={() => nav.reset(to)}>{cta}</Button>
      </div>
    </Screen>
  );
}

// Celebration shown once an ambassador reaches the top "Constructor" tier.
export function ConstructorBanner() {
  return (
    <div style={{ background: 'linear-gradient(135deg,#00204D 0%,#0a3a72 100%)', borderRadius: 'var(--radius-md)',
      padding: '14px 15px', color: '#fff', border: '1px solid rgba(255,255,255,0.12)' }}>
      <div style={{ fontSize: 24, lineHeight: 1 }}>🎉🚀✨</div>
      <div style={{ fontWeight: 900, fontSize: 18, marginTop: 8 }}>You’re officially a Constructor!</div>
      <div style={{ fontSize: 13, lineHeight: 1.6, color: 'rgba(255,255,255,0.85)', marginTop: 6 }}>
        Congratulations — this is the top tier, and it looks amazing on you. ⚡ In <strong style={{ fontWeight: 700, color: '#fff' }}>Constructor Theory</strong>, a constructor is something that can cause a change and then <strong style={{ fontWeight: 700, color: '#fff' }}>do it again, reliably</strong> — proven, repeatable success. That’s you now: students reach Constructor University Bremen through you, again and again. You can now <strong style={{ fontWeight: 700, color: '#fff' }}>train new ambassadors</strong> and earn for it. 🚀
      </div>
    </div>
  );
}

// ---- Wallet strip (balance · pending · locked) ------------------------------
export function WalletStrip({ sm, onClick, dark = false }) {
  const cell = (label, value, color) => (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 'var(--ls-label)', textTransform: 'uppercase',
        color: dark ? 'rgba(255,255,255,0.55)' : 'var(--text-muted)' }}>{label}</div>
      <div style={{ fontWeight: 900, fontSize: 18, color, marginTop: 2 }}>{fmt(value)}</div>
    </div>
  );
  return (
    <button onClick={onClick} style={{ display: 'flex', gap: 10, alignItems: 'center', width: '100%', textAlign: 'left',
      background: dark ? 'rgba(255,255,255,0.07)' : '#fff', border: dark ? '1px solid rgba(255,255,255,0.14)' : '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)', padding: '10px 12px', cursor: onClick ? 'pointer' : 'default' }}>
      {cell('Balance', sm.balance, dark ? '#fff' : 'var(--cu-navy)')}
      {cell('Pending', sm.pending, dark ? 'var(--cu-shiny-yellow)' : '#a87a00')}
      {cell('Locked', sm.locked, dark ? 'rgba(255,255,255,0.75)' : 'var(--text-muted)')}
      {onClick && <Icon name="chevronRight" size={18} color={dark ? 'rgba(255,255,255,0.6)' : 'var(--neutral-400)'} />}
    </button>
  );
}

// Progress toward the next level, in points.
export function LevelProgress({ sm, dark = false }) {
  const n = sm.next;
  if (!n.next) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <TerminalProgress tierKey={sm.level} value={n.value} max={n.max} />
      <div style={{ fontSize: 12.5, color: dark ? 'rgba(255,255,255,0.75)' : 'var(--text-muted)', lineHeight: 1.45 }}>
        {n.toGo > 0
          ? <><strong style={{ fontWeight: 700, color: dark ? '#fff' : 'var(--cu-navy)' }}>{fmt(n.toGo)} points</strong> to {n.next.name}</>
          : <>Points reached for {n.next.name}</>}
        {n.needsOutcome && <> · plus {n.next.outcomeLabel}</>}
      </div>
    </div>
  );
}

// ============ POINTS HUB (Status tab) ============
export function PointsHub({ me, nav }) {
  const sm = useMyPoints(me.who);
  const s = usePoints();
  const lvl = LEVELS.find((l) => l.key === sm.level);
  const rank = leaderboard(s).findIndex((r) => r.who === me.who) + 1;
  const icon = { catalyst: 'sparkles', builder: 'hammer', constructor: 'atom' }[sm.level];
  return (
    <>
      <AppBar title="Points & status" navy
        right={<span style={{ fontFamily: 'var(--font-mono)', color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>C&gt;</span>} />
      <Screen bg="var(--surface-subtle)" pad={false}>
        <div style={{ background: 'var(--cu-navy)', padding: '8px 18px 20px', color: '#fff', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 54, height: 54, borderRadius: '50%', background: 'rgba(255,255,255,0.1)',
              border: '2px solid rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
              <Icon name={icon} size={28} color="#fff" /></span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, letterSpacing: 'var(--ls-label)', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)' }}>Level</div>
              <div style={{ fontWeight: 900, fontSize: 26, lineHeight: 1.1 }}>{lvl.name}</div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>{fmt(sm.lifetime)} lifetime points{rank ? ` · #${rank} in ${me.region || 'your region'}` : ''}</div>
            </div>
          </div>
          <WalletStrip sm={sm} dark onClick={() => nav.go('points-history')} />
          {sm.level === 'constructor'
            ? <div style={{ fontSize: 13.5, fontWeight: 700 }}>🎉 Officially a Constructor — proven, repeatable success.</div>
            : <LevelProgress sm={sm} dark />}
        </div>

        <div style={{ padding: '16px 16px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, flex: 'none' }}>
            <Button variant="accent" size="md" block iconLeft={<Icon name="zap" size={18} />} onClick={() => nav.go('earn')}>Earn points</Button>
            <Button variant="primary" size="md" block iconLeft={<Icon name="bag" size={18} />} onClick={() => nav.go('rewards')}>Rewards</Button>
          </div>
          <ListRow icon="list" iconColor="var(--cu-navy)" title="Points history" sub={`${sm.approvedCount} approved · ${fmt(sm.pending)} pending`} right={chev} onClick={() => nav.go('points-history')} />
          {(sm.vouchersEarned > 0 || sm.vouchersPending > 0) && (
            <ListRow icon="gift" iconColor="#c98a00" title="Amazon vouchers"
              sub={`€${sm.vouchersEarned} earned${sm.vouchersDue ? ` · €${sm.vouchersDue} in this month’s batch` : ''}${sm.vouchersPending ? ` · €${sm.vouchersPending} pending` : ''}`}
              right={chev} onClick={() => nav.go('points-history')} />
          )}
          <ListRow icon="trophy" iconColor="var(--cu-shiny-yellow)" title="Leaderboard" sub={`${SEASON.name} · ends ${SEASON.ends}`} right={chev} onClick={() => nav.go('leaderboard')} />
          {meetsLevel(sm.level, 'builder') && s.settings.peerReview && (
            <ListRow icon="shield" iconColor="var(--cu-confident-blue)" title="Review peers" sub="+5 per review · Builder perk" right={chev} onClick={() => nav.go('review-queue')} />
          )}
          <ListRow icon="users" iconColor={sm.level === 'constructor' ? 'var(--cu-healthy-green)' : 'var(--neutral-400)'}
            title="Train new ambassadors" sub={sm.level === 'constructor' ? '+150 per session · +100 per activated trainee' : 'Unlocks at Constructor'}
            right={sm.level === 'constructor' ? chev : <Icon name="lock" size={17} color="var(--neutral-400)" />} onClick={() => nav.go('train')} />

          {sm.level === 'constructor' ? <ConstructorBanner /> : (
            <Card style={{ display: 'flex', flexDirection: 'column', gap: 8, borderLeft: '3px solid var(--cu-mobility-blue)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Icon name="atom" size={18} color="var(--cu-mobility-blue)" />
                <span style={{ fontWeight: 900, fontSize: 14.5, color: 'var(--cu-navy)' }}>What’s a Constructor?</span>
              </div>
              <div style={{ fontSize: 13.5, lineHeight: 1.55, color: 'var(--text-body)' }}>
                In physics, <strong style={{ fontWeight: 700 }}>Constructor Theory</strong> describes the world by which
                transformations are possible — and a <strong style={{ fontWeight: 700 }}>constructor</strong> causes a change
                and then <strong style={{ fontWeight: 700 }}>does it again, reliably</strong>. That’s why the top level needs points
                <em style={{ fontStyle: 'normal', fontWeight: 700 }}> and</em> a proven outcome.
              </div>
            </Card>
          )}

          <SectionLabel>Your journey</SectionLabel>
          <TierLadder current={sm.level} />

          <SectionLabel>How points work</SectionLabel>
          <Card style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, lineHeight: 1.5, color: 'var(--text-body)' }}>
            <div><strong style={{ fontWeight: 700 }}>Balance</strong> — spend in the Rewards store.</div>
            <div><strong style={{ fontWeight: 700 }}>Pending</strong> — submitted, being verified.</div>
            <div><strong style={{ fontWeight: 700 }}>Locked</strong> — school and lead points count toward your level now, and become spendable once there’s a real outcome.</div>
            <div><strong style={{ fontWeight: 700 }}>Vouchers</strong> — visits, fairs, info sessions, campus guests and content also earn an Amazon voucher on top. Sent in the monthly batch once approved.</div>
            <div style={{ fontSize: 12, color: 'var(--text-subtle)' }}>Points have no cash value and can’t be exchanged for money.</div>
          </Card>
        </div>
      </Screen>
    </>
  );
}

// ============ EARN CATALOG ============
export function EarnCatalog({ me, role, nav }) {
  const sm = useMyPoints(me.who);
  const [open, setOpen] = React.useState(null);
  const start = (a) => {
    if (a.screen === 'map') return nav.setTab('map');
    if (a.screen) return nav.go(a.screen);
    return nav.go('submit-activity', { act: a.key });
  };
  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Earn points" subtitle={`Balance ${fmt(sm.balance)} pts`} />
      <Screen bg="var(--surface-subtle)">
        <div style={{ fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.5 }}>
          Everything that helps students find Constructor University Bremen earns points. Tap an activity to see how it’s verified.
        </div>
        {ACTIVITY_GROUPS.map((g) => {
          const items = ACTIVITIES.filter((a) => a.group === g.key && (!a.roles || a.roles.includes(role)));
          if (!items.length) return null;
          return (
            <React.Fragment key={g.key}>
              <SectionLabel>{g.label}</SectionLabel>
              {items.map((a) => {
                const locked = !meetsLevel(sm.level, a.minLevel);
                const isOpen = open === a.key;
                const pts = pointsFor(a.key, role);
                return (
                  <Card key={a.key} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '11px 12px', opacity: locked ? 0.7 : 1 }}>
                    <button onClick={() => setOpen(isOpen ? null : a.key)} style={{ display: 'flex', alignItems: 'center', gap: 10,
                      background: 'none', border: 'none', padding: 0, textAlign: 'left', cursor: 'pointer', width: '100%' }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-strong)' }}>{a.label}</div>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 4, flexWrap: 'wrap' }}>
                          <VerifyChip v={a.verify} />
                          {a.locked && <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                            <Icon name="lock" size={11} /> until outcome</span>}
                          <VoucherTag act={a.key} />
                          <span style={{ fontSize: 11, color: 'var(--text-subtle)' }}>{a.cap}</span>
                        </div>
                      </div>
                      <span style={{ textAlign: 'right' }}>
                        <Pts n={pts} size={15} color={locked ? 'var(--neutral-400)' : 'var(--cu-healthy-green)'} plus />
                        {a.ptsMax && <div style={{ fontSize: 10.5, color: 'var(--text-subtle)' }}>up to {fmt(a.ptsMax)}</div>}
                      </span>
                    </button>
                    {isOpen && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
                        <div style={{ fontSize: 13, color: 'var(--text-body)', lineHeight: 1.5 }}>{a.desc}</div>
                        <div style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.45 }}>
                          <strong style={{ fontWeight: 700 }}>{VERIFY[a.verify].label}.</strong> {VERIFY[a.verify].how}
                          {a.unlock && <> {a.unlock}</>}
                        </div>
                        {locked ? (
                          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                            <Icon name="lock" size={14} /> Unlocks at {levelName(a.minLevel)}</div>
                        ) : (a.proof !== null || a.screen) && (
                          <Button variant="accent" size="sm" iconRight={<Icon name="arrowRight" size={15} />} onClick={() => start(a)}>
                            {a.screen ? 'Start' : 'Submit'}</Button>
                        )}
                        {!locked && a.proof === null && !a.screen && (
                          <div style={{ fontSize: 12, color: 'var(--cu-healthy-green)', fontWeight: 700 }}>Credited automatically — nothing to submit.</div>
                        )}
                      </div>
                    )}
                  </Card>
                );
              })}
            </React.Fragment>
          );
        })}
      </Screen>
    </>
  );
}

// Marketing guidelines for videos / photos (draft until marketing finalises).
export function ContentGuidelines({ kind }) {
  const list = CONTENT_GUIDELINES[kind];
  if (!list) return null;
  return (
    <Card style={{ display: 'flex', flexDirection: 'column', gap: 7, borderLeft: '3px solid var(--cu-mobility-blue)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontWeight: 900, fontSize: 14, color: 'var(--cu-navy)' }}>{kind === 'video' ? 'Video' : 'Photo'} guidelines</span>
        <span style={{ fontSize: 10.5, fontWeight: 700, color: '#8a5a00', background: 'var(--status-warning-bg)', padding: '2px 7px', borderRadius: 999 }}>{GUIDELINES_STATUS}</span>
      </div>
      {list.map((g) => <div key={g} style={{ fontSize: 12.5, color: 'var(--text-body)', lineHeight: 1.45 }}>• {g}</div>)}
      <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>Content that doesn’t follow these is declined — no points.</div>
    </Card>
  );
}

// ============ GENERIC SUBMIT ============
export function SubmitActivity({ me, role, nav, params }) {
  const a = activity(params.act);
  const [link, setLink] = React.useState('');
  const [note, setNote] = React.useState('');
  const [file, setFile] = React.useState(null);
  const [school, setSchool] = React.useState({ name: '', city: '', emails: '' });
  const [code, setCode] = React.useState('');
  const [err, setErr] = React.useState(null);
  const [done, setDone] = React.useState(null);
  const pts = pointsFor(a.key, role);

  const valid = {
    link: /^https?:\/\/|\.\w{2,}\//.test(link) || link.includes('.'),
    file: !!file,
    note: note.trim().length > 3,
    school: school.name.trim() && /@/.test(school.emails),
    code: code.trim().length >= 4,
  }[a.proof] ?? true;

  function submit() {
    setErr(null);
    try {
      let entry;
      if (a.proof === 'code') {
        entry = checkInCode(me.who, a.key, code, TRAINING_CODE, role, note || 'Training session');
      } else {
        const detail = a.proof === 'school' ? `${school.name}${school.city ? ', ' + school.city : ''}`
          : a.proof === 'link' ? link : a.proof === 'file' ? (file?.name || 'Upload') : note;
        const evidence = a.proof === 'school' ? `Emails: ${school.emails}` : (note && a.proof !== 'note' ? note : '');
        entry = submitActivity({ who: me.who, act: a.key, role, note: detail, evidence });
      }
      setDone(entry);
    } catch (e) { setErr(e.message); }
  }

  if (done) {
    const approved = done.status === 'approved';
    return (
      <Done nav={nav} title={approved ? `+${fmt(done.pts)} points` : 'Submitted'}
        body={approved
          ? (done.locked ? `Counted toward your level. ${a.unlock || ''}` : 'Verified automatically and added to your balance.')
          : `${fmt(done.pts)} points${done.voucher ? ` + €${done.voucher} voucher` : ''} pending. ${VERIFY[a.verify].how}`} />
    );
  }

  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title={a.label} />
      <Screen bg="var(--surface-subtle)">
        <Card variant="success" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--cu-healthy-green)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
            <Icon name="zap" size={22} color="#fff" /></span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12.5, color: '#066b54' }}>{a.locked ? 'Counts toward your level — spendable after an outcome' : 'Earn on approval'}</div>
            <div style={{ fontWeight: 900, fontSize: 22, color: '#066b54', lineHeight: 1.1 }}>+{fmt(pts)} points{a.ptsMax ? ` – ${fmt(a.ptsMax)}` : ''}</div>
            {voucherFor(a.key) > 0 && <div style={{ fontSize: 13, fontWeight: 700, color: '#066b54', marginTop: 2 }}>+ €{voucherFor(a.key)} Amazon voucher</div>}
            {a.noVoucher && <div style={{ fontSize: 12, color: '#066b54', marginTop: 2 }}>Points only — no voucher for this one.</div>}
          </div>
        </Card>
        <div style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.5 }}>{a.desc}</div>
        {a.guide && <ContentGuidelines kind={a.guide} />}

        {a.proof === 'link' && (
          <div><label style={lbl}>Link</label>
            <input className="cu-input" type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://…" style={{ marginTop: 6 }} /></div>
        )}
        {a.proof === 'file' && (
          <div><label style={lbl}>Upload</label>
            <label style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 10, padding: '14px', background: '#fff',
              border: '2px dashed var(--border-default)', borderRadius: 'var(--radius-md)', cursor: 'pointer', color: 'var(--cu-mobility-blue)' }}>
              <Icon name={file ? 'checkCircle' : 'camera'} size={22} />
              <span style={{ fontSize: 13.5, fontWeight: 600 }}>{file ? file.name : 'Choose photos or a video'}</span>
              <input type="file" accept="image/*,video/*" multiple style={{ display: 'none' }} onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </label></div>
        )}
        {a.proof === 'school' && (
          <>
            <div><label style={lbl}>School name</label>
              <input className="cu-input" value={school.name} onChange={(e) => setSchool({ ...school, name: e.target.value })} placeholder="e.g. Nairobi Academy" style={{ marginTop: 6 }} /></div>
            <div><label style={lbl}>City & country</label>
              <input className="cu-input" value={school.city} onChange={(e) => setSchool({ ...school, city: e.target.value })} placeholder="e.g. Nairobi, Kenya" style={{ marginTop: 6 }} /></div>
            <div><label style={lbl}>Contact emails (comma-separated)</label>
              <textarea className="cu-input" rows={2} value={school.emails} onChange={(e) => setSchool({ ...school, emails: e.target.value })} placeholder="careers@school.ac.ke, principal@school.ac.ke" style={{ marginTop: 6 }} /></div>
            <div style={{ fontSize: 12, color: 'var(--text-subtle)', lineHeight: 1.45 }}>
              We check Salesforce for duplicates and test each address. Only official school addresses count — no personal emails.
            </div>
          </>
        )}
        {a.proof === 'code' && (
          <div><label style={lbl}>Session check-in code</label>
            <input className="cu-input" value={code} onChange={(e) => setCode(e.target.value)} placeholder={`e.g. ${TRAINING_CODE}`} style={{ marginTop: 6, fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }} />
            <div style={{ fontSize: 12, color: 'var(--text-subtle)', marginTop: 6 }}>Demo code: {TRAINING_CODE}</div></div>
        )}
        <div><label style={lbl}>{a.proof === 'note' ? 'Details' : 'Note (optional)'}</label>
          <textarea className="cu-input" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Where, when, how many people…" style={{ marginTop: 6 }} /></div>

        <Card style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <Icon name={VERIFY[a.verify].icon} size={18} color={VERIFY[a.verify].color} />
          <div style={{ fontSize: 12.5, color: 'var(--text-body)', lineHeight: 1.45 }}>
            <strong style={{ fontWeight: 700 }}>{VERIFY[a.verify].label}.</strong> {VERIFY[a.verify].how}
          </div>
        </Card>
        {err && <div style={{ fontSize: 13, color: 'var(--cu-web-red)', fontWeight: 600 }}>{err}</div>}
        <div style={{ flex: 1, minHeight: 4 }} />
        <Button variant="primary" size="lg" block style={{ flex: 'none' }} disabled={!valid} iconRight={<Icon name="send" size={18} />} onClick={submit}>Submit</Button>
      </Screen>
    </>
  );
}

// ============ REWARDS STORE ============
export function RewardsStore({ me, nav }) {
  const s = usePoints();
  const sm = summary(s, me.who);
  const [pick, setPick] = React.useState(null);
  const [done, setDone] = React.useState(null);
  const [err, setErr] = React.useState(null);

  if (done) return (
    <Done nav={nav} title="Reward requested" to="status"
      body={`${rewardOf(done.reward).name} — ${done.pts ? `${fmt(done.pts)} points reserved` : 'free at your level'}. The recruitment team sends all rewards in one batch at the start of each month.`} />
  );

  const confirm = () => {
    setErr(null);
    try { setDone(redeem(me.who, pick)); } catch (e) { setErr(e.message); }
  };

  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Rewards" subtitle={`${fmt(sm.balance)} pts to spend · ${levelName(sm.level)}`} />
      <Screen bg="var(--surface-subtle)">
        <WalletStrip sm={sm} onClick={() => nav.go('points-history')} />
        {REWARD_GROUPS.map((g) => (
          <React.Fragment key={g.key}>
            <SectionLabel>{g.label}</SectionLabel>
            {g.key === 'giftcard' && (
              <div style={{ fontSize: 12, color: 'var(--text-subtle)', marginTop: -4 }}>From Builder level.</div>
            )}
            {g.key === 'perk' && (
              <div style={{ fontSize: 12, color: 'var(--text-subtle)', marginTop: -4 }}>For Constructors who are current students. Subject to university approval.</div>
            )}
            {REWARD_CATALOG.filter((r) => r.group === g.key).map((r) => {
              const c = canRedeem(s, me.who, r.id);
              const sel = pick === r.id;
              return (
                <Card key={r.id} style={{ display: 'flex', flexDirection: 'column', gap: 9, padding: '11px 12px',
                  border: sel ? '2px solid var(--cu-mobility-blue)' : undefined }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                    <span style={{ width: 38, height: 38, borderRadius: 10, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: c.ok ? 'var(--status-info-bg)' : 'var(--surface-subtle)', color: c.ok ? 'var(--cu-mobility-blue)' : 'var(--neutral-400)' }}>
                      <Icon name={r.icon} size={20} /></span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-strong)' }}>{r.name}</div>
                      <div style={{ fontSize: 12, color: c.ok ? 'var(--text-muted)' : 'var(--text-subtle)', marginTop: 1 }}>
                        {c.ok ? (c.free ? 'Free at your level' : 'Available') : c.why}</div>
                    </div>
                    {r.pts > 0 ? <Pts n={r.pts} size={14} color={c.ok ? 'var(--cu-navy)' : 'var(--neutral-400)'} />
                      : <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>{r.review ? 'Perk' : 'Free'}</span>}
                  </div>
                  {c.ok && !sel && <Button variant="secondary" size="sm" onClick={() => { setPick(r.id); setErr(null); }}>Redeem</Button>}
                  {sel && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ fontSize: 12.5, color: 'var(--text-body)' }}>
                        {c.free ? 'Free at your level.' : `${fmt(r.pts)} points will be reserved. Balance after: ${fmt(sm.balance - r.pts)}.`}</div>
                      {err && <div style={{ fontSize: 12.5, color: 'var(--cu-web-red)', fontWeight: 600 }}>{err}</div>}
                      <div style={{ display: 'flex', gap: 8 }}>
                        <Button variant="secondary" size="sm" block onClick={() => setPick(null)}>Cancel</Button>
                        <Button variant="primary" size="sm" block iconRight={<Icon name="check" size={15} />} onClick={confirm}>Confirm</Button>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </React.Fragment>
        ))}
        <div style={{ fontSize: 12, color: 'var(--text-subtle)', textAlign: 'center', lineHeight: 1.45 }}>
          Points have no cash value and can’t be exchanged for money.
        </div>
      </Screen>
    </>
  );
}

// ============ HISTORY ============
const statusMeta = {
  approved: ['approved', 'Approved'], pending: ['pending', 'Pending'], declined: ['error', 'Declined'],
  requested: ['pending', 'Requested'], fulfilled: ['approved', 'Sent'], cancelled: ['neutral', 'Cancelled'],
};

export function PointsHistory({ me, nav }) {
  const s = usePoints();
  const sm = summary(s, me.who);
  const [f, setF] = React.useState('all');
  const items = historyOf(s, me.who).filter((x) => f === 'all' || (f === 'pending' ? x.status === 'pending' || x.status === 'requested'
    : f === 'spent' ? x.kind === 'spend' : x.kind === 'earn' && x.status === 'approved'));
  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Points history" subtitle={`${fmt(sm.lifetime)} lifetime · ${fmt(sm.spent)} spent`} />
      <Screen bg="var(--surface-subtle)">
        <WalletStrip sm={sm} />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flex: 'none' }}>
          {[['all', 'All'], ['earned', 'Earned'], ['pending', 'Pending'], ['spent', 'Spent']].map(([k, l]) => (
            <Chip key={k} active={f === k} onClick={() => setF(k)}>{l}</Chip>
          ))}
        </div>
        <Card style={{ padding: 0, overflow: 'hidden', flex: 'none' }}>
          {items.length === 0 && <div style={{ padding: 14, fontSize: 13.5, color: 'var(--text-muted)' }}>Nothing here yet.</div>}
          {items.map((x, i) => {
            const spend = x.kind === 'spend';
            const a = spend ? null : activity(x.act);
            const [pill, label] = statusMeta[x.status];
            const sign = spend ? -1 : 1;
            const color = spend ? 'var(--cu-diversity-red)' : x.status === 'approved' ? (x.locked ? 'var(--text-muted)' : 'var(--cu-healthy-green)') : 'var(--neutral-400)';
            return (
              <div key={x.id} style={{ display: 'flex', gap: 11, padding: '11px 13px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
                <span style={{ width: 32, height: 32, borderRadius: 9, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: spend ? 'var(--status-error-bg)' : 'var(--status-success-bg)', color: spend ? 'var(--cu-diversity-red)' : 'var(--cu-healthy-green)' }}>
                  <Icon name={spend ? 'bag' : x.locked ? 'lock' : 'zap'} size={16} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-strong)' }}>{spend ? rewardOf(x.reward)?.name : a?.label}</span>
                    <span style={{ fontWeight: 900, fontSize: 13.5, color, whiteSpace: 'nowrap',
                      textDecoration: x.status === 'declined' || x.status === 'cancelled' ? 'line-through' : 'none' }}>
                      {sign > 0 ? '+' : '−'}{fmt(x.pts)}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>{x.date}{x.note ? ` · ${x.note}` : ''}</div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 5, flexWrap: 'wrap' }}>
                    <StatusPill status={pill}>{label}</StatusPill>
                    {x.locked && <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Locked · {a?.unlock}</span>}
                    {!spend && x.voucher > 0 && x.status !== 'declined' && (
                      <VoucherTag text={`€${x.voucher} voucher · ${x.status === 'approved' ? (x.voucherSent ? 'sent' : 'in monthly batch') : 'on approval'}`} />
                    )}
                    {x.status === 'pending' && a && <VerifyChip v={x.escalated ? 'rm' : x.verifyBy || a.verify} />}
                    {x.reason && <span style={{ fontSize: 11.5, color: '#b3160a' }}>{x.reason}</span>}
                    {x.status === 'requested' && (
                      <button onClick={() => cancelRedemption(x.id)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                        fontSize: 12, fontWeight: 600, color: 'var(--cu-mobility-blue)' }}>Cancel</button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </Card>
      </Screen>
    </>
  );
}

// ============ LEADERBOARD ============
export function Leaderboard({ me, nav, root = false }) {
  const s = usePoints();
  const rows = leaderboard(s);
  const medal = ['var(--cu-shiny-yellow)', '#b8c2cc', '#cd8b4e'];
  return (
    <>
      <AppBar left={root ? null : <RoundBtn name="chevronLeft" onClick={nav.back} />} title="Leaderboard" subtitle={`Germany · ${SEASON.name}`} />
      <Screen bg="var(--surface-subtle)">
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 6, borderLeft: '3px solid var(--cu-shiny-yellow)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 900, fontSize: 14.5, color: 'var(--cu-navy)' }}>
            <Icon name="trophy" size={18} color="#a87a00" /> Season prizes · ends {SEASON.ends}</div>
          {SEASON.prizes.map((p) => <div key={p} style={{ fontSize: 12.5, color: 'var(--text-body)' }}>{p}</div>)}
        </Card>
        <Card style={{ padding: 0, overflow: 'hidden', flex: 'none' }}>
          {rows.map((r, i) => {
            const mine = me && r.who === me.who;
            return (
              <div key={r.who} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '10px 13px',
                borderTop: i ? '1px solid var(--border-subtle)' : 'none', background: mine ? 'var(--status-info-bg)' : '#fff' }}>
                <span style={{ width: 26, height: 26, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 900, fontSize: 12.5, background: medal[i] || 'var(--surface-subtle)', color: i < 3 ? '#fff' : 'var(--text-muted)' }}>{i + 1}</span>
                <Avatar name={r.name} size={32} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-strong)' }}>{r.name}{mine ? ' (you)' : ''}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.role === 'alumni' ? 'Alumni' : 'Student'} · {levelName(summary(s, r.who).level)}</div>
                </div>
                <Pts n={r.pts} size={14} />
              </div>
            );
          })}
        </Card>
        <div style={{ fontSize: 12, color: 'var(--text-subtle)', textAlign: 'center' }}>Approved points only. Top 3 are featured in the regional WhatsApp group.</div>
      </Screen>
    </>
  );
}

// ============ FAIR CHECK-IN (auto-verified) ============
export function FairCheckIn({ me, role, nav, params }) {
  const f = fairs.find((x) => x.id === params.id);
  const [code, setCode] = React.useState('');
  const [err, setErr] = React.useState(null);
  const [done, setDone] = React.useState(null);
  if (done) return <Done nav={nav} to="activities" title={`+${fmt(done.pts)} points`} body={`Checked in at ${f.name}. Verified automatically — no review needed.${done.voucher ? ` Your €${done.voucher} Amazon voucher goes out in the monthly batch.` : ''}`} />;
  const submit = () => {
    setErr(null);
    try { setDone(checkInCode(me.who, 'fair', code, FAIR_CODES[f.id], role, f.name)); } catch (e) { setErr(e.message); }
  };
  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Check in" />
      <Screen bg="var(--surface-subtle)">
        <div style={{ fontWeight: 900, fontSize: 18, color: 'var(--cu-navy)' }}>{f.name}</div>
        <div style={{ fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.5 }}>
          Enter the code shown at the Constructor University Bremen stand. Your points are credited instantly.
        </div>
        <input className="cu-input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Stand code"
          style={{ fontFamily: 'var(--font-mono)', fontSize: 22, textAlign: 'center', letterSpacing: 4, textTransform: 'uppercase' }} />
        <div style={{ fontSize: 12, color: 'var(--text-subtle)', textAlign: 'center' }}>Demo code: {FAIR_CODES[f.id]}</div>
        {err && <div style={{ fontSize: 13, color: 'var(--cu-web-red)', fontWeight: 600, textAlign: 'center' }}>{err}</div>}
        <div style={{ flex: 1 }} />
        <Button variant="primary" size="lg" block style={{ flex: 'none' }} disabled={code.trim().length < 4} onClick={submit}>
          Check in · +{fmt(pointsFor('fair', role))} pts + €{voucherFor('fair')}</Button>
      </Screen>
    </>
  );
}

// ============ TRAIN & MENTOR (Constructor level) ============
export function TrainHub({ me, nav }) {
  const s = usePoints();
  const sm = summary(s, me.who);
  const mine = s.ledger.filter((x) => x.who === me.who && (x.act === 'train_session' || x.act === 'trainee_active'));
  const earned = mine.filter((x) => x.status === 'approved').reduce((a, x) => a + x.pts, 0);
  if (sm.level !== 'constructor') {
    const c = LEVELS.find((l) => l.key === 'constructor');
    return (
      <>
        <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Train new ambassadors" />
        <Screen bg="var(--surface-subtle)">
          <Card style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Icon name="lock" size={26} color="var(--neutral-400)" />
            <div style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.5 }}>
              Training unlocks at <strong style={{ fontWeight: 700 }}>Constructor</strong>: {fmt(c.min)} lifetime points plus {c.outcomeLabel}.
            </div>
          </Card>
          <LevelProgress sm={sm} />
        </Screen>
      </>
    );
  }
  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Train new ambassadors" subtitle={`${fmt(earned)} points earned from mentoring`} />
      <Screen bg="var(--surface-subtle)">
        <div style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.55 }}>
          As a Constructor you can train new ambassadors — the recruitment team doesn’t have to. You earn for the session and again when each trainee does something real.
        </div>
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[['1', 'Pick a time and invite 3+ new ambassadors from your WhatsApp group.'],
            ['2', 'Run the 30-minute training using the official slides (Resources).'],
            ['3', 'Show your session code at the end — attendees check in, you get +150.'],
            ['4', 'Each trainee who completes a first approved activity within 30 days: +100.']].map(([n, t]) => (
            <div key={n} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--cu-navy)', color: '#fff', flex: 'none',
                fontSize: 12, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</span>
              <span style={{ fontSize: 13, color: 'var(--text-body)', lineHeight: 1.45 }}>{t}</span>
            </div>
          ))}
        </Card>
        <Card style={{ textAlign: 'center', background: 'var(--cu-navy)', color: '#fff' }}>
          <div style={{ fontSize: 11, letterSpacing: 'var(--ls-label)', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)' }}>Your session code</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 30, letterSpacing: 4, marginTop: 4 }}>{TRAINING_CODE}</div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>Attendees enter it in their app · valid today</div>
        </Card>
        <Button variant="accent" size="md" block style={{ flex: 'none' }} iconLeft={<Icon name="check" size={17} />}
          onClick={() => nav.go('submit-activity', { act: 'train_session' })}>Log a session I ran</Button>
        <SectionLabel>Your mentoring</SectionLabel>
        {mine.length === 0 && <Card style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>No sessions yet.</Card>}
        {mine.slice().reverse().map((x) => (
          <ListRow key={x.id} icon={x.act === 'train_session' ? 'users' : 'checkCircle'} iconColor="var(--cu-healthy-green)"
            title={activity(x.act).label} sub={`${x.date}${x.note ? ' · ' + x.note : ''}`} right={<Pts n={x.pts} size={13} color="var(--cu-healthy-green)" plus />} />
        ))}
      </Screen>
    </>
  );
}

// ============ SUPERVISOR REVIEW QUEUE ============
// Used by student assistants (tab root) and Builder+ peer reviewers (pushed).
export function ReviewQueue({ me, nav, root = false, peer = false, verifier = 'supervisor' }) {
  const s = usePoints();
  const mkt = verifier === 'marketing';
  const items = queueFor(s, verifier).filter((x) => !peer || x.who !== me.who);
  const autoToday = s.ledger.filter((x) => x.auto && x.status === 'approved').length + 14;
  const [reason, setReason] = React.useState({});
  const reviewer = me.name;
  const act = (x, st) => {
    reviewEntry(x.id, st, reviewer, st === 'declined' ? (reason[x.id] || 'Not enough evidence') : '');
    if (peer && me.who) submitActivity({ who: me.who, act: 'peer_review', role: 'student', note: `Reviewed ${PEOPLE[x.who]?.name}`, autoApprove: true });
  };
  const trusted = items.filter((x) => PEOPLE[x.who]?.trusted && x.pts <= 100);
  return (
    <>
      <AppBar left={root ? null : <RoundBtn name="chevronLeft" onClick={nav.back} />}
        title={mkt ? 'Content review' : peer ? 'Review peers' : 'Review queue'}
        subtitle={mkt ? `${items.length} waiting · photos, videos, reels` : `${items.length} waiting · ${autoToday} auto-verified this week`} />
      <Screen bg="var(--surface-subtle)">
        {mkt ? (
          <Card style={{ display: 'flex', gap: 10, alignItems: 'flex-start', borderLeft: '3px solid var(--cu-mobility-blue)' }}>
            <Icon name="camera" size={18} color="var(--cu-mobility-blue)" />
            <div style={{ fontSize: 12.5, color: 'var(--text-body)', lineHeight: 1.45 }}>
              Approve what follows the guidelines and is good enough to publish. Approval releases the ambassador’s points; declining with a short reason helps them improve.
            </div>
          </Card>
        ) : (
        <Card style={{ display: 'flex', gap: 10, alignItems: 'flex-start', borderLeft: '3px solid var(--cu-healthy-green)' }}>
          <Icon name="zap" size={18} color="var(--cu-healthy-green)" />
          <div style={{ fontSize: 12.5, color: 'var(--text-body)', lineHeight: 1.45 }}>
            No limits on how much ambassadors do — but nothing pays until it’s verified. Codes, school confirmations and lead opt-ins verify themselves; you see the rest.
            {peer && ' You earn +5 per review. You never see your own or your trainees’ work.'}
          </div>
        </Card>
        )}
        {!mkt && trusted.length > 1 && (
          <Button variant="secondary" size="md" block style={{ flex: 'none' }} iconLeft={<Icon name="shield" size={17} />}
            onClick={() => trusted.forEach((x) => act(x, 'approved'))}>Approve {trusted.length} from trusted ambassadors</Button>
        )}
        {items.length === 0 && <Card style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>All clear — nothing to review. 🎉</Card>}
        {items.map((x) => {
          const a = activity(x.act);
          const p = PEOPLE[x.who];
          return (
            <Card key={x.id} elevation="raised" style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar name={p?.name || x.who} size={34} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-strong)' }}>{p?.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.label} · {x.date}</div>
                </div>
                <span style={{ textAlign: 'right' }}>
                  <Pts n={x.pts} size={14} color="var(--cu-healthy-green)" plus />
                  {x.voucher > 0 && <div style={{ fontSize: 11, fontWeight: 700, color: '#8a5a00' }}>+ €{x.voucher} voucher</div>}
                </span>
              </div>
              {x.note && <div style={{ fontSize: 13, color: 'var(--text-body)' }}>{x.note}</div>}
              {x.evidence && (
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', background: 'var(--surface-subtle)', padding: '7px 9px', borderRadius: 8 }}>
                  <Icon name="camera" size={13} style={{ display: 'inline', verticalAlign: -2, marginRight: 4 }} />{x.evidence}</div>
              )}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {p?.trusted ? <Badge variant="accent">Trusted</Badge> : <Badge variant="outline">New</Badge>}
                {x.flag && <Badge variant="outline">{x.flag}</Badge>}
              </div>
              <input className="cu-input" placeholder="Reason if declining (optional)" value={reason[x.id] || ''}
                onChange={(e) => setReason({ ...reason, [x.id]: e.target.value })} style={{ fontSize: 13, height: 40 }} />
              <div style={{ display: 'flex', gap: 8 }}>
                <Button variant="danger-outline" size="sm" block onClick={() => act(x, 'declined')}>Decline</Button>
                {!peer && !mkt && <Button variant="secondary" size="sm" block iconLeft={<Icon name="flag" size={14} />} onClick={() => escalateEntry(x.id)}>To RM</Button>}
                <Button variant="primary" size="sm" block iconRight={<Icon name="check" size={15} />} onClick={() => act(x, 'approved')}>Approve</Button>
              </div>
            </Card>
          );
        })}
      </Screen>
    </>
  );
}

// ============ ASSISTANT — PROFILE / HOW IT WORKS ============
const JOBS = {
  assistant: [
    <>Check the <strong style={{ fontWeight: 700 }}>Review queue</strong> once a day — usually 5 minutes.</>,
    'Approve, decline with a reason, or send to the Regional Manager if unsure or over 500 points.',
    'Run ambassador trainings and nudge your WhatsApp group with new activities.',
    'Never review a friend’s, a trainee’s or your own submission.',
  ],
  marketing: [
    <>Check <strong style={{ fontWeight: 700 }}>Content review</strong> a few times a week.</>,
    'Approve photos and videos you would publish — approval releases the points.',
    'Decline with a short reason so ambassadors learn what works.',
    'Keep the video and photo guidelines up to date.',
  ],
};

export function AssistantProfile({ me, nav, onSignOut, kind = 'assistant' }) {
  return (
    <>
      <AppBar title="Profile" />
      <Screen bg="var(--surface-subtle)">
        <Card style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
          <Avatar name={me.name} size={56} />
          <div>
            <div style={{ fontWeight: 900, fontSize: 18, color: 'var(--cu-navy)' }}>{me.name}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{me.role} · {me.region}</div>
          </div>
        </Card>
        <SectionLabel>Your role</SectionLabel>
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: 'var(--text-body)', lineHeight: 1.5 }}>
          {JOBS[kind].map((j, i) => <div key={i}>• {j}</div>)}
        </Card>
        {kind === 'assistant' && <ListRow icon="phone" iconColor="var(--cu-healthy-green)" title="Your Regional Manager" sub="Message or email them" right={chev} onClick={() => nav.go('contact-rm')} />}
        <ListRow icon="settings" iconColor="var(--neutral-600)" title="Settings & notifications" right={chev} onClick={() => nav.go('settings')} />
        <ListRow icon="logout" iconColor="var(--cu-diversity-red)" title="Sign out" onClick={onSignOut} />
      </Screen>
    </>
  );
}

// ============ RM / ADMIN — POINTS & REWARDS ============
function SwitchRow({ label, sub, on, set }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px' }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-strong)' }}>{label}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>{sub}</div>
      </div>
      <button onClick={() => set(!on)} aria-pressed={on} style={{ width: 46, height: 28, borderRadius: 999, border: 'none', cursor: 'pointer',
        background: on ? 'var(--cu-healthy-green)' : 'var(--neutral-300)', position: 'relative', flex: 'none' }}>
        <span style={{ position: 'absolute', top: 3, left: on ? 21 : 3, width: 22, height: 22, borderRadius: '50%', background: '#fff', transition: 'left .15s' }} />
      </button>
    </div>
  );
}

export function PointsAdmin({ nav }) {
  const s = usePoints();
  const esc = queueFor(s, 'rm');
  const open = s.redemptions.filter((r) => r.status === 'requested');
  const openPts = open.reduce((a, r) => a + r.pts, 0);
  const vds = vouchersDue(s);
  const vdsEur = vds.reduce((a, x) => a + x.voucher, 0);
  const [tab, setTab] = React.useState('today');
  const act = (x, st) => reviewEntry(x.id, st, 'Regional Manager', st === 'declined' ? 'Declined by Regional Manager' : '');
  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Points & rewards" subtitle={`${esc.length} need you · ${open.length + vds.length} rewards to send`} />
      <Screen bg="var(--surface-subtle)">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flex: 'none' }}>
          {[['today', 'Needs you'], ['rewards', 'Rewards batch'], ['rules', 'Points table'], ['auto', 'Automation']].map(([k, l]) => (
            <Chip key={k} active={tab === k} onClick={() => setTab(k)}>{l}</Chip>
          ))}
        </div>

        {tab === 'today' && (
          <>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
              Only escalations and RM-trip confirmations come to you. Everything else is verified automatically, by student assistants, or by marketing.
            </div>
            {esc.length === 0 && <Card style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>Nothing needs you. 🎉</Card>}
            {esc.map((x) => (
              <Card key={x.id} elevation="raised" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Avatar name={PEOPLE[x.who]?.name} size={32} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-strong)' }}>{PEOPLE[x.who]?.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{activity(x.act).label} · {x.date}</div>
                  </div>
                  <span style={{ textAlign: 'right' }}>
                    <Pts n={x.pts} size={14} color="var(--cu-healthy-green)" plus />
                    {x.voucher > 0 && <div style={{ fontSize: 11, fontWeight: 700, color: '#8a5a00' }}>+ €{x.voucher} voucher</div>}
                  </span>
                </div>
                {x.note && <div style={{ fontSize: 13, color: 'var(--text-body)' }}>{x.note}</div>}
                {x.evidence && <div style={{ fontSize: 12.5, color: '#8a5a00', background: 'var(--status-warning-bg)', padding: '7px 9px', borderRadius: 8 }}>{x.evidence}</div>}
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button variant="danger-outline" size="sm" block onClick={() => act(x, 'declined')}>Decline</Button>
                  <Button variant="primary" size="sm" block iconRight={<Icon name="check" size={15} />} onClick={() => act(x, 'approved')}>Approve</Button>
                </div>
              </Card>
            ))}
          </>
        )}

        {tab === 'rewards' && (
          <>
            <Card style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Icon name="bag" size={26} color="var(--cu-mobility-blue)" />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--cu-navy)' }}>{open.length} rewards · {fmt(openPts)} pts</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Est. cost €{fmt(Math.round(openPts * POINT_VALUE_EUR))} · sent in one batch on the 1st</div>
              </div>
            </Card>
            <Card style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Icon name="gift" size={26} color="#c98a00" />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--cu-navy)' }}>{vds.length} Amazon vouchers · €{fmt(vdsEur)}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Earned on top of points · approved activities only</div>
              </div>
            </Card>
            {open.length > 0 && <SectionLabel>Store rewards</SectionLabel>}
            {open.map((r) => (
              <ListRow key={r.id} icon={rewardOf(r.reward)?.icon || 'gift'} iconColor="var(--cu-mobility-blue)"
                title={rewardOf(r.reward)?.name} sub={`${PEOPLE[r.who]?.name} · ${r.date}`} right={<Pts n={r.pts} size={13} />} />
            ))}
            {vds.length > 0 && <SectionLabel>Amazon vouchers</SectionLabel>}
            {vds.map((x) => (
              <ListRow key={x.id} icon="gift" iconColor="#c98a00"
                title={`€${x.voucher} Amazon voucher`} sub={`${PEOPLE[x.who]?.name} · ${activity(x.act)?.label}`}
                right={<span style={{ fontWeight: 900, fontSize: 13, color: 'var(--cu-navy)' }}>€{x.voucher}</span>} />
            ))}
            <Button variant="primary" size="lg" block style={{ flex: 'none' }} disabled={!open.length && !vds.length} iconRight={<Icon name="check" size={18} />} onClick={fulfilAll}>
              Mark batch as sent</Button>
            <div style={{ fontSize: 12, color: 'var(--text-subtle)', textAlign: 'center', lineHeight: 1.45 }}>
              Admin task, once a month: export the list, buy Amazon vouchers and gift cards in bulk, ship merch, tap “sent”.
            </div>
          </>
        )}

        {tab === 'rules' && (
          <>
            <Card style={{ padding: 0, overflow: 'hidden', flex: 'none' }}>
              {ACTIVITIES.map((a, i) => (
                <div key={a.key} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-strong)' }}>{a.label}</div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 3, alignItems: 'center' }}>
                      <VerifyChip v={a.verify} />{a.locked && <Icon name="lock" size={12} color="var(--text-muted)" />}
                      <span style={{ fontSize: 11, color: 'var(--text-subtle)' }}>{a.cap}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <Pts n={a.pts} size={13} />
                    {a.ptsAlumni && <div style={{ fontSize: 10.5, color: 'var(--text-subtle)' }}>alumni {fmt(a.ptsAlumni)}</div>}
                    {voucherText(a.key) && <div style={{ fontSize: 10.5, fontWeight: 700, color: '#8a5a00' }}>+ {voucherText(a.key)}</div>}
                  </div>
                </div>
              ))}
            </Card>
            <SectionLabel>Levels</SectionLabel>
            {LEVELS.map((l) => (
              <Card key={l.key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ fontWeight: 900, fontSize: 14.5, color: 'var(--cu-navy)' }}>{l.name} · {fmt(l.min)}+{l.outcome ? ` & ${l.outcomeLabel}` : ''}</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{l.unlocks.join(' · ')}</div>
              </Card>
            ))}
            <SectionLabel>Fair & anti-fraud rules</SectionLabel>
            <Card style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {RULES.map((r) => <div key={r} style={{ fontSize: 12.5, color: 'var(--text-body)', lineHeight: 1.45 }}>• {r}</div>)}
            </Card>
          </>
        )}

        {tab === 'auto' && (
          <>
            <Card style={{ padding: 0 }}>
              <SwitchRow label="Trusted fast-track" sub="Off = everything is approved by a person. On: items ≤ 100 pts from trusted ambassadors auto-approve, 10% audit"
                on={s.settings.trustedAutoApprove} set={(v) => setSetting('trustedAutoApprove', v)} />
              <div style={{ borderTop: '1px solid var(--border-subtle)' }} />
              <SwitchRow label="School confirmation emails" sub="Schools confirm visits in one click"
                on={s.settings.schoolConfirm} set={(v) => setSetting('schoolConfirm', v)} />
              <div style={{ borderTop: '1px solid var(--border-subtle)' }} />
              <SwitchRow label="Peer reviewers" sub="Builder+ ambassadors can review for +5"
                on={s.settings.peerReview} set={(v) => setSetting('peerReview', v)} />
            </Card>
            <SectionLabel>Fair check-in codes</SectionLabel>
            {fairs.map((f) => (
              <ListRow key={f.id} icon="star" iconColor="var(--cu-mobility-blue)" title={f.name} sub={`${f.city} · ${f.dates}`}
                right={<span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--cu-navy)' }}>{FAIR_CODES[f.id]}</span>} />
            ))}
            <div style={{ fontSize: 12, color: 'var(--text-subtle)', lineHeight: 1.45 }}>Show the code at the stand. Ambassadors check in themselves — no approval needed.</div>
            <Button variant="ghost" size="sm" style={{ flex: 'none' }} onClick={resetPoints}>Reset demo points data</Button>
          </>
        )}
      </Screen>
    </>
  );
}

// ============ ACTIVITIES (tab) ============
// Everything an ambassador can do, grouped, with where it goes.
const DEST = {
  rm: { label: 'Regional Manager', color: 'var(--cu-diversity-red)' },
  marketing: { label: 'Marketing', color: 'var(--cu-navy)' },
  school: { label: 'School confirms', color: 'var(--cu-mobility-blue)' },
  auto: { label: 'Automatic', color: 'var(--cu-healthy-green)' },
  team: { label: 'Recruitment team', color: 'var(--cu-confident-blue)' },
};
function DestChip({ to }) {
  const d = DEST[to];
  return (
    <span style={{ fontSize: 10.5, fontWeight: 700, color: d.color, border: '1px solid var(--border-subtle)', background: 'var(--surface-subtle)',
      padding: '2px 7px', borderRadius: 999, whiteSpace: 'nowrap', flex: 'none' }}>{d.label}</span>
  );
}

export function ActivitiesHub({ me, role, nav }) {
  const sm = useMyPoints(me.who);
  const p = (k) => `+${fmt(pointsFor(k, role))} pts`;
  const submit = (act) => () => nav.go('submit-activity', { act });
  const sections = [
    { label: 'Visits & fairs', items: [
      { icon: 'school', act: 'visit', title: 'Visit a school', sub: `Pick a school on the map · ${p('visit')}`, to: 'school', go: () => nav.setTab('map') },
      { icon: 'star', act: 'fair', title: 'Fairs & expos', sub: `Staff our stand · ${p('fair')}`, to: 'auto', go: () => nav.go('fairs') },
      { icon: 'users', act: 'info_session', title: 'Host an info session', sub: `At your old school or online · ${p('info_session')}`, to: 'auto', go: submit('info_session') },
      { icon: 'map', title: 'Join a Regional Manager on a trip', sub: `When they visit your region · ${p('rm_trip')}`, to: 'rm', go: submit('rm_trip') },
    ] },
    { label: 'Students & leads', note: `Goes straight to ${regionalManager.name}, your Regional Manager.`, items: [
      { icon: 'handshake', title: 'Refer a student', sub: 'Share their interest · up to +2,000 pts', to: 'rm', go: () => nav.go('refer-student') },
      { icon: 'edit', title: 'Sign-up sheet', sub: 'Collect interest at a visit · +5 per student', to: 'rm', go: () => nav.go('signup-sheet') },
      { icon: 'mail', title: 'Add a school or counselor', sub: `Official contact emails · ${p('add_school')}`, to: 'rm', go: submit('add_school') },
      { icon: 'phone', title: 'Talk to a prospective student', sub: `Answer their questions · ${p('prospect_chat')}`, to: 'rm', go: submit('prospect_chat') },
      { icon: 'pin', title: 'Share insight about your country', sub: `What our team should know · ${p('market_insight')}`, to: 'rm', go: submit('market_insight') },
    ] },
    { label: 'Photos & videos', note: 'Reviewed by marketing. Approval releases your points.', guide: true, items: [
      { icon: 'camera', act: 'photo_set', title: 'Photos for social media', sub: `5+ photos · ${p('photo_set')}`, to: 'marketing', go: submit('photo_set') },
      role === 'alumni'
        ? { icon: 'award', act: 'interview', title: 'Answer an interview', sub: `Your Constructor story · ${p('interview')}`, to: 'marketing', go: () => nav.go('interview') }
        : { icon: 'camera', act: 'day_in_life', title: 'Day-in-the-life video', sub: `Once a year · ${p('day_in_life')}`, to: 'marketing', go: () => nav.go('make-video') },
      { icon: 'zap', act: 'reel', title: 'Reel or TikTok', sub: `15–45 seconds · ${p('reel')}`, to: 'marketing', go: submit('reel') },
      { icon: 'link', act: 'social_post', title: 'Post about Constructor', sub: `Tag Constructor University Bremen · ${p('social_post')}`, to: 'team', go: submit('social_post') },
      { icon: 'edit', title: 'Translate a page or brochure', sub: `Into your language · ${p('translation')} · points only`, to: 'marketing', go: submit('translation') },
      { icon: 'star', act: 'creator', title: 'Connect us with a creator', sub: 'When they post about us · +200–1,000 pts', to: 'marketing', go: submit('creator') },
    ] },
    { label: 'On campus', items: [
      ...(role === 'alumni' ? [] : [{ icon: 'home', title: 'Give a campus tour', sub: `For visiting families · ${p('campus_tour')}`, to: 'team', go: submit('campus_tour') }]),
      { icon: 'user', act: 'bring_prospect', title: 'Bring a prospective student to campus', sub: `Open day or campus tour · +500–1,000 pts`, to: 'auto', go: submit('bring_prospect') },
      { icon: 'mail', title: 'Print brochures', sub: 'Hand out at schools · claim back the cost', to: 'rm', go: () => nav.go('brochures') },
    ] },
  ];
  return (
    <>
      <AppBar title="Activities" subtitle={`Ways to help — and earn · ${fmt(sm.balance)} pts`}
        right={<RoundBtn name="zap" onClick={() => nav.go('earn')} />} />
      <Screen bg="var(--surface-subtle)">
        <div style={{ fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.5 }}>
          Everything here helps students discover Constructor University Bremen. Choose an activity — your work goes straight to the right person on our team. Many come with an Amazon voucher on top of your points.
        </div>
        {sections.map((sec) => (
          <React.Fragment key={sec.label}>
            <SectionLabel action={sec.guide ? <button onClick={() => nav.go('guidelines')} style={{ background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--cu-mobility-blue)', fontWeight: 600, fontSize: 12.5, padding: 0 }}>Guidelines</button> : null}>{sec.label}</SectionLabel>
            {sec.note && <div style={{ fontSize: 12, color: 'var(--text-subtle)', marginTop: -6 }}>{sec.note}</div>}
            {sec.items.map((it) => (
              <button key={it.title} onClick={it.go} style={{ width: '100%', textAlign: 'left', background: '#fff', cursor: 'pointer', flex: 'none',
                border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '11px 12px', display: 'flex', alignItems: 'center', gap: 11 }}>
                <span style={{ width: 38, height: 38, borderRadius: 10, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'var(--surface-subtle)', color: DEST[it.to].color }}><Icon name={it.icon} size={20} /></span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontWeight: 700, fontSize: 14.5, color: 'var(--text-strong)', lineHeight: 1.25 }}>{it.title}</span>
                  <span style={{ display: 'block', fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>{it.sub}</span>
                  <span style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 5 }}><DestChip to={it.to} />{it.act && <VoucherTag act={it.act} />}</span>
                </span>
                {chev}
              </button>
            ))}
          </React.Fragment>
        ))}
        <SectionLabel>Train & mentor</SectionLabel>
        <ListRow icon="users" iconColor={sm.level === 'constructor' ? 'var(--cu-healthy-green)' : 'var(--neutral-400)'} title="Train new ambassadors"
          sub={sm.level === 'constructor' ? '+150 per session · +100 per activated trainee' : 'Unlocks at Constructor'}
          right={sm.level === 'constructor' ? chev : <Icon name="lock" size={17} color="var(--neutral-400)" />} onClick={() => nav.go('train')} />
        <div style={{ fontSize: 12, color: 'var(--text-subtle)', textAlign: 'center', lineHeight: 1.45 }}>
          Have another idea? Message your Regional Manager — if it helps recruitment, we’ll add it.
        </div>
      </Screen>
    </>
  );
}

// ============ CONTENT GUIDELINES (ambassadors + marketing) ============
export function GuidelinesScreen({ nav, root = false }) {
  return (
    <>
      <AppBar left={root ? null : <RoundBtn name="chevronLeft" onClick={nav.back} />} title="Guidelines" subtitle="Photos & videos for Constructor University Bremen" />
      <Screen bg="var(--surface-subtle)">
        <ContentGuidelines kind="video" />
        <ContentGuidelines kind="photo" />
        <div style={{ fontSize: 12, color: 'var(--text-subtle)', textAlign: 'center', lineHeight: 1.45 }}>
          Questions about content? Ask your Regional Manager — they’ll check with marketing.
        </div>
      </Screen>
    </>
  );
}

// ============ RM — STUDENT LEADS (referrals with feedback) ============
export function RMLeads({ nav }) {
  const s = usePoints();
  const [f, setF] = React.useState('new');
  const all = leadsOf(s);
  const list = all.filter((x) => f === 'all' || (f === 'new' ? x.lead.status === 'new' : x.lead.status !== 'new'));
  const newCount = all.filter((x) => x.lead.status === 'new').length;
  const heat = { 'Very interested': 'var(--cu-healthy-green)', 'Somewhat interested': 'var(--cu-shiny-yellow)', 'Just curious': 'var(--neutral-400)' };
  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Student leads" subtitle={`Referred by ambassadors · ${newCount} new`} />
      <Screen bg="var(--surface-subtle)">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flex: 'none' }}>
          {[['new', 'New'], ['contacted', 'Contacted'], ['all', 'All']].map(([k, l]) => (
            <Chip key={k} active={f === k} onClick={() => setF(k)}>{l}</Chip>
          ))}
        </div>
        {list.length === 0 && <Card style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>No leads here.</Card>}
        {list.map((x) => {
          const l = x.lead;
          const wa = (l.whatsapp || '').replace(/[^\d]/g, '');
          return (
            <Card key={x.id} elevation="raised" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar name={l.name} size={38} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 900, fontSize: 15, color: 'var(--cu-navy)' }}>{l.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{l.school}{l.country ? ` · ${l.country}` : ''}</div>
                </div>
                {l.interest && <span style={{ fontSize: 11, fontWeight: 700, color: '#fff', background: heat[l.interest] || 'var(--neutral-400)',
                  padding: '3px 8px', borderRadius: 999, whiteSpace: 'nowrap' }}>{l.interest}</span>}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-body)' }}>
                {[l.level, l.programme, l.intake].filter(Boolean).join(' · ')}
              </div>
              {l.notes && <div style={{ fontSize: 13, color: 'var(--text-body)', fontStyle: 'italic', background: 'var(--surface-subtle)',
                padding: '8px 10px', borderRadius: 8, lineHeight: 1.45 }}>“{l.notes}”</div>}
              <div style={{ fontSize: 12, color: 'var(--text-subtle)' }}>
                Referred by {PEOPLE[x.who]?.name} · {x.date} · {x.status === 'approved' ? 'confirmed interest ✓' : 'awaiting the student’s confirmation'}
                {l.consent ? ' · agreed to be contacted' : ''}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {l.email && <Button as="a" href={`mailto:${l.email}`} variant="secondary" size="sm" block iconLeft={<Icon name="mail" size={14} />}>Email</Button>}
                {wa && <Button as="a" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" variant="secondary" size="sm" block iconLeft={<Icon name="phone" size={14} />}>WhatsApp</Button>}
                {l.status === 'new'
                  ? <Button variant="primary" size="sm" block iconRight={<Icon name="check" size={15} />} onClick={() => updateLead(x.id, { status: 'contacted' })}>Contacted</Button>
                  : <Button variant="ghost" size="sm" block onClick={() => updateLead(x.id, { status: 'new' })}>Mark new</Button>}
              </div>
            </Card>
          );
        })}
      </Screen>
    </>
  );
}

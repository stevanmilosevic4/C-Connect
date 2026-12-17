// C>Connect — ambassador resources: Make a video, Brochures + reimbursement,
// Sign-up sheet. Shown to students/alumni (and reachable from the dashboard).
import React from 'react';
import { Button, Card } from '../ds/index.jsx';
import { Icon } from '../icons.jsx';
import { AppBar, RoundBtn, Screen, SectionLabel } from '../shell.jsx';
import { brochures, rewardFor, me as ME } from '../data.js';
import { submitWork } from '../lib/api.js';
import { submitActivity } from '../lib/points-store.js';
import { fmt, voucherFor } from '../points.js';

const lbl = { fontSize: 13, fontWeight: 600, color: 'var(--text-strong)' };

function RewardCard({ amount, when, label = 'Reward', voucher = 0 }) {
  return (
    <Card variant="success" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--cu-healthy-green)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
        <Icon name="gift" size={22} color="#fff" /></span>
      <div>
        <div style={{ fontSize: 12.5, color: '#066b54' }}>{label}{when ? ` — ${when}` : ''}</div>
        <div style={{ fontWeight: 900, fontSize: 22, color: '#066b54', lineHeight: 1.1 }}>+{fmt(amount)} points</div>
        {voucher > 0 && <div style={{ fontSize: 13, fontWeight: 700, color: '#066b54', marginTop: 2 }}>+ €{voucher} Amazon voucher</div>}
      </div>
    </Card>
  );
}

function Sent({ title, body, nav }) {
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
        <Button variant="primary" size="lg" block style={{ maxWidth: 280 }} onClick={() => nav.reset('home')}>Done</Button>
      </div>
    </Screen>
  );
}

const bullet = (text) => (
  <div style={{ display: 'flex', gap: 9, alignItems: 'flex-start' }}>
    <span style={{ marginTop: 6, width: 6, height: 6, borderRadius: '50%', background: 'var(--cu-mobility-blue)', flex: 'none' }} />
    <span style={{ fontSize: 13, lineHeight: 1.5, color: 'var(--text-body)' }}>{text}</span>
  </div>
);

// A video is a once-a-year reward: locked while pending, and for a year after the
// Regional Manager verifies it.
function videoLock(vid) {
  if (!vid) return null;
  if (vid.status === 'pending') return { state: 'pending' };
  if (vid.status === 'verified' && vid.verifiedOn) {
    const next = new Date(vid.verifiedOn);
    next.setFullYear(next.getFullYear() + 1);
    if (new Date() < next) {
      return { state: 'verified', availableOn: next.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) };
    }
  }
  return null;
}

// ============ MAKE A VIDEO — "Day in the life" ============
export function MakeVideo({ nav, role }) {
  const [file, setFile] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState(null);
  const [sent, setSent] = React.useState(false);
  const amount = rewardFor('video', role);
  const lock = videoLock(ME[role]?.video);

  async function submit() {
    setBusy(true); setErr(null);
    try {
      await submitWork({ kind: 'video', file, meta: {
        amount, role, title: 'Day in the life', ambassadorName: ME[role]?.name } });
      if (ME[role]?.who) submitActivity({ who: ME[role].who, act: 'day_in_life', role, note: file?.name || 'Day in the life',
        evidence: 'Video uploaded · marketing review' });
      setSent(true);
    } catch (e) { setErr(e.message || 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  }

  if (sent) return (
    <Sent nav={nav} title="Video submitted"
      body={`Your “Day in the life” video has been sent to marketing for review. Once approved, ${fmt(amount)} points are added to your balance.`} />
  );

  if (lock) {
    const verified = lock.state === 'verified';
    return (
      <>
        <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Day in the life" />
        <Screen bg="var(--surface-subtle)">
          <Card variant={verified ? 'success' : ''} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 46, height: 46, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: verified ? 'var(--cu-healthy-green)' : 'var(--cu-shiny-yellow)' }}>
              <Icon name={verified ? 'checkCircle' : 'clock'} size={24} color="#fff" /></span>
            <div>
              <div style={{ fontWeight: 900, fontSize: 16, color: verified ? '#066b54' : 'var(--cu-navy)' }}>
                {verified ? 'Completed for this year' : 'Submitted — in review'}</div>
              <div style={{ fontSize: 12.5, color: verified ? '#066b54' : 'var(--text-muted)' }}>
                {verified ? `+${fmt(amount)} points earned` : 'Awaiting marketing review'}</div>
            </div>
          </Card>
          <div style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.55 }}>
            {verified
              ? <>The “Day in the life” video is a <strong style={{ fontWeight: 700 }}>once-a-year</strong> reward. Marketing approved your video, so you’re all set until next year. You can make another from <strong style={{ fontWeight: 700 }}>{lock.availableOn}</strong>.</>
              : <>You’ve already submitted a video. Once marketing approves it, your {fmt(amount)} points are released — and the next video unlocks a year later.</>}
          </div>
          <div style={{ flex: 1, minHeight: 4 }} />
          <Button variant="secondary" size="lg" block onClick={() => nav.back()}>Back</Button>
        </Screen>
      </>
    );
  }
  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Day in the life" />
      <Screen bg="var(--surface-subtle)">
        <div style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.55 }}>
          Film a short <strong style={{ fontWeight: 700 }}>“Day in the life of a student”</strong> video — a real,
          natural look at studying at Constructor University Bremen. Earn <strong style={{ fontWeight: 700 }}>{fmt(amount)} points</strong> when it’s approved.
        </div>
        <RewardCard amount={amount} when="on approval" label="Video reward" voucher={voucherFor('day_in_life')} />

        <SectionLabel>Filming guidelines · draft, marketing to finalise</SectionLabel>
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {bullet(<>Keep it <strong style={{ fontWeight: 700 }}>real and natural</strong> — true-to-life scenes: lectures, the lab, campus, friends. Let the cool blue tones come through; no heavy filters, no neon.</>)}
          {bullet(<>Represent the university with care — clean and confident, never salesy. Only use music you have the rights to.</>)}
          {bullet(<>Always say the full name: <strong style={{ fontWeight: 700 }}>“Constructor University Bremen”</strong>, never “CU”.</>)}
          {bullet(<>Lead with <strong style={{ fontWeight: 700 }}>education, research and technology</strong> — “constructing the future”. Keep it inclusive and welcoming.</>)}
          {bullet(<>Film in the <strong style={{ fontWeight: 700 }}>highest quality</strong> your phone allows. 60–90 seconds is plenty; landscape or vertical both work.</>)}
        </Card>

        <Card style={{ display: 'flex', gap: 10, alignItems: 'flex-start', borderLeft: '3px solid var(--cu-mobility-blue)' }}>
          <Icon name="sparkles" size={18} color="var(--cu-mobility-blue)" style={{ marginTop: 1 }} />
          <div style={{ fontSize: 13, lineHeight: 1.5, color: 'var(--text-body)' }}>
            Not sure where to start? <strong style={{ fontWeight: 700 }}>We can help.</strong> The recruitment team can help you plan, shoot and edit — just ask in the app.
          </div>
        </Card>

        <SectionLabel>Upload your video</SectionLabel>
        <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
          padding: '22px 16px', borderRadius: 'var(--radius-md)', border: '2px dashed var(--border-default)',
          background: '#fff', cursor: 'pointer', color: 'var(--cu-mobility-blue)', textAlign: 'center' }}>
          <Icon name="camera" size={26} />
          <span style={{ fontSize: 13.5, fontWeight: 700 }}>{file ? file.name : 'Choose a video file'}</span>
          <span style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>Full quality · uploaded securely to the recruitment team</span>
          <input type="file" accept="video/*" style={{ display: 'none' }}
            onChange={(e) => { setFile(e.target.files[0] || null); setErr(null); }} />
        </label>

        <div style={{ flex: 1, minHeight: 4 }} />
        {err && <div style={{ fontSize: 12.5, color: 'var(--status-error)', textAlign: 'center' }}>{err}</div>}
        <Button variant="primary" size="lg" block disabled={!file || busy} iconRight={<Icon name="send" size={18} />}
          onClick={submit}>{busy ? 'Uploading…' : 'Submit for review'}</Button>
        <div style={{ fontSize: 12, color: 'var(--text-subtle)', textAlign: 'center' }}>
          Your Regional Manager is notified and reviews before the reward is released
        </div>
      </Screen>
    </>
  );
}

// ============ BROCHURES + REIMBURSEMENT ============
export function Brochures({ nav, role }) {
  const [amount, setAmount] = React.useState('');
  const [receipt, setReceipt] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState(null);
  const [sent, setSent] = React.useState(false);

  async function submit() {
    setBusy(true); setErr(null);
    try {
      await submitWork({ kind: 'reimbursement', file: receipt, meta: {
        amount: parseFloat(amount) || 0, role, note: 'brochure printing', ambassadorName: ME[role]?.name } });
      setSent(true);
    } catch (e) { setErr(e.message || 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  }

  if (sent) return (
    <Sent nav={nav} title="Receipt submitted"
      body="Your printing receipt has been sent to your Regional Manager. Once approved, you’ll be reimbursed to your registered account." />
  );
  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Brochures" />
      <Screen bg="var(--surface-subtle)">
        <div style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.55 }}>
          Print these brochures to hand out at schools and fairs. <strong style={{ fontWeight: 700 }}>You pay for the printing
          and submit the receipt</strong> — we reimburse you after your Regional Manager approves it.
        </div>

        <SectionLabel>Attached brochures</SectionLabel>
        {brochures.map((b) => (
          <a key={b.id} href={b.file} target="_blank" rel="noopener noreferrer" download style={{
            textDecoration: 'none', background: '#fff', border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)', padding: '11px 12px', display: 'flex', alignItems: 'center', gap: 11 }}>
            <span style={{ width: 38, height: 38, borderRadius: 10, flex: 'none', display: 'flex', alignItems: 'center',
              justifyContent: 'center', background: 'rgba(0,140,227,0.10)', color: 'var(--cu-mobility-blue)' }}>
              <Icon name="mail" size={20} /></span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: 'block', fontWeight: 700, fontSize: 14.5, color: 'var(--text-strong)' }}>{b.name}</span>
              <span style={{ display: 'block', fontSize: 12.5, color: 'var(--text-muted)' }}>{b.desc}</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--cu-mobility-blue)',
              fontSize: 12.5, fontWeight: 700 }}><Icon name="arrowRight" size={15} /> PDF</span>
          </a>
        ))}

        <SectionLabel>Claim your printing back</SectionLabel>
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div>
            <label style={lbl}>Amount paid (€)</label>
            <input className="cu-input" type="number" inputMode="decimal" placeholder="e.g. 18.00"
              value={amount} onChange={(e) => setAmount(e.target.value)} style={{ marginTop: 6 }} />
          </div>
          <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
            padding: '16px', borderRadius: 'var(--radius-md)', border: '2px dashed var(--border-default)',
            background: 'var(--surface-subtle)', cursor: 'pointer', color: 'var(--cu-mobility-blue)', textAlign: 'center' }}>
            <Icon name="camera" size={22} />
            <span style={{ fontSize: 13, fontWeight: 700 }}>{receipt ? receipt.name : 'Attach photo of receipt'}</span>
            <input type="file" accept="image/*" style={{ display: 'none' }}
              onChange={(e) => { setReceipt(e.target.files[0] || null); setErr(null); }} />
          </label>
        </Card>

        <div style={{ flex: 1, minHeight: 4 }} />
        {err && <div style={{ fontSize: 12.5, color: 'var(--status-error)', textAlign: 'center' }}>{err}</div>}
        <Button variant="primary" size="lg" block disabled={!amount || !receipt || busy}
          iconRight={<Icon name="send" size={18} />} onClick={submit}>{busy ? 'Sending…' : 'Submit for reimbursement'}</Button>
        <div style={{ fontSize: 12, color: 'var(--text-subtle)', textAlign: 'center' }}>
          Needs Regional Manager approval before reimbursement
        </div>
      </Screen>
    </>
  );
}

// ============ SIGN-UP SHEET ============
const SHEET_COLS = ['First name', 'Last name', 'Email', 'Phone (+code)', 'Major', 'Start of term'];

export function SignUpSheet({ nav }) {
  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Sign-up sheet" />
      <Screen bg="var(--surface-subtle)">
        <div style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.55 }}>
          At every visit and fair, carry a <strong style={{ fontWeight: 700 }}>printed sign-up sheet</strong> so interested
          students can leave their details. Bring a few copies and a pen.
        </div>

        <SectionLabel>Columns to collect</SectionLabel>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          {[
            ['First name', 'Given name'],
            ['Last name', 'Family name'],
            ['Email', 'Personal email'],
            ['Phone', 'Full international format with country code, e.g. +254 712 345678'],
            ['Intended major', 'Programme they’re interested in'],
            ['Intended start of term', 'e.g. Fall 2026'],
          ].map(([k, v], i) => (
            <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '11px 14px',
              borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 14, color: 'var(--cu-navy)' }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--cu-mobility-blue)' }}>{i + 1}</span>{k}
              </span>
              <span style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.45 }}>{v}</span>
            </div>
          ))}
        </Card>

        <SectionLabel>Sheet preview</SectionLabel>
        <Card style={{ padding: 0, overflowX: 'auto' }}>
          <div style={{ minWidth: 520 }}>
            <div style={{ display: 'flex', background: 'var(--cu-navy)' }}>
              {SHEET_COLS.map((c) => (
                <div key={c} style={{ flex: 1, padding: '8px 8px', fontSize: 10.5, fontWeight: 700, color: '#fff',
                  borderRight: '1px solid rgba(255,255,255,0.15)', whiteSpace: 'nowrap' }}>{c}</div>
              ))}
            </div>
            {[0, 1, 2, 3].map((r) => (
              <div key={r} style={{ display: 'flex', borderTop: '1px solid var(--border-subtle)' }}>
                {SHEET_COLS.map((c) => (
                  <div key={c} style={{ flex: 1, height: 30, borderRight: '1px solid var(--border-subtle)' }} />
                ))}
              </div>
            ))}
          </div>
        </Card>

        <a href="/resources/cu-signup-sheet.pdf" target="_blank" rel="noopener noreferrer" download
          style={{ textDecoration: 'none' }}>
          <Button as="span" variant="primary" size="lg" block iconLeft={<Icon name="arrowRight" size={18} />}>
            Download printable sheet (PDF)
          </Button>
        </a>
        <div style={{ fontSize: 12, color: 'var(--text-subtle)', textAlign: 'center' }}>
          Print on A4 (landscape). Hand collected details to your Regional Manager after the event.
        </div>
      </Screen>
    </>
  );
}

// ============ ALUMNI — ANSWER AN INTERVIEW ============
const INTERVIEW_QS = [
  'What did you study at Constructor University Bremen, and when did you graduate?',
  'Why did you choose Constructor University?',
  'What is your favourite memory from campus?',
  'How did the international community shape your experience?',
  'Which professor or course influenced you most, and why?',
  'What does your career look like today?',
  'How did your studies prepare you for your career?',
  'What was the biggest challenge you overcame as a student?',
  'What skills from Constructor do you use most today?',
  'Tell us about a project or piece of research you are proud of.',
  'How did living on campus shape who you are?',
  'How did education, research and technology — the three pillars — show up in your studies?',
  'What surprised you most about studying in Bremen?',
  'How do you stay connected with the Constructor community?',
  'What would you tell a parent considering Constructor for their child?',
  'What makes a Constructor graduate stand out?',
  'What is your proudest achievement since graduating?',
  'Describe your student-to-professional journey in one sentence.',
  'What advice would you give a prospective student?',
  'Why should a student choose Constructor today?',
];

function UploadTile({ icon = 'camera', label, hint, value, onChange, accept = 'image/*' }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '12px 13px', borderRadius: 'var(--radius-md)',
      border: '2px dashed var(--border-default)', background: '#fff', cursor: 'pointer' }}>
      <span style={{ width: 38, height: 38, borderRadius: 10, flex: 'none', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: 'rgba(0,140,227,0.10)', color: 'var(--cu-mobility-blue)' }}>
        <Icon name={icon} size={19} /></span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontWeight: 700, fontSize: 13.5, color: 'var(--text-strong)' }}>{value ? value : label}</span>
        {hint && <span style={{ display: 'block', fontSize: 11.5, color: 'var(--text-subtle)' }}>{hint}</span>}
      </span>
      <Icon name="plus" size={18} color="var(--cu-mobility-blue)" />
      <input type="file" accept={accept} style={{ display: 'none' }}
        onChange={(e) => onChange(e.target.files[0]?.name || null)} />
    </label>
  );
}

export function Interview({ nav, role }) {
  const amount = rewardFor('interview', role);
  const [headshot, setHeadshot] = React.useState(null);
  const [uniPic, setUniPic] = React.useState(null);
  const [filmedOpen, setFilmedOpen] = React.useState(false);
  const [filmedRequested, setFilmedRequested] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  if (sent) return (
    <Sent nav={nav} title="Interview submitted"
      body={`Thank you for sharing your story. Your interview has been sent to marketing. Once approved, ${fmt(amount)} points are added to your balance.`} />
  );

  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Answer an interview" />
      <Screen bg="var(--surface-subtle)">
        <div style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.55 }}>
          Share your Constructor story in a short written interview — answer the questions below and earn <strong style={{ fontWeight: 700 }}>{fmt(amount)} points</strong>.
        </div>
        <RewardCard amount={amount} when="on approval" label="Interview reward" voucher={voucherFor('interview')} />

        {/* filmed interview opt-in */}
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 10, borderLeft: '3px solid var(--cu-mobility-blue)' }}>
          <button onClick={() => setFilmedOpen((v) => !v)} style={{ display: 'flex', alignItems: 'center', gap: 10,
            background: 'none', border: 'none', cursor: 'pointer', padding: 0, textAlign: 'left' }}>
            <span style={{ width: 24, height: 24, borderRadius: 7, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: filmedOpen ? 'none' : '2px solid var(--border-default)', background: filmedOpen ? 'var(--cu-mobility-blue)' : '#fff' }}>
              {filmedOpen && <Icon name="check" size={15} color="#fff" stroke={3} />}</span>
            <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--cu-navy)' }}>I’m comfortable with an online, filmed interview</span>
          </button>
          {filmedOpen && (filmedRequested ? (
            <div style={{ fontSize: 12.5, color: '#066b54', fontWeight: 600 }}>
              <Icon name="checkCircle" size={14} style={{ display: 'inline', verticalAlign: -2, marginRight: 4 }} />
              Requested — your Regional Manager will reach out to arrange a time.
            </div>
          ) : (
            <Button variant="accent" size="md" block iconLeft={<Icon name="camera" size={18} />}
              onClick={() => setFilmedRequested(true)}>Request a filmed interview</Button>
          ))}
        </Card>

        <SectionLabel>About you</SectionLabel>
        <UploadTile icon="user" label="Add a headshot" hint="Required · clear photo of your face" value={headshot} onChange={setHeadshot} />
        <UploadTile icon="camera" label="Add a university photo" hint="Optional · a photo from your time at Constructor" value={uniPic} onChange={setUniPic} />
        <div><label style={lbl}>LinkedIn</label>
          <input className="cu-input" type="url" placeholder="linkedin.com/in/yourname" style={{ marginTop: 6 }} /></div>
        <div><label style={lbl}>Instagram</label>
          <input className="cu-input" placeholder="@yourhandle" style={{ marginTop: 6 }} /></div>

        <SectionLabel>20 questions</SectionLabel>
        {INTERVIEW_QS.map((qq, i) => (
          <div key={i}>
            <label style={{ ...lbl, display: 'block', lineHeight: 1.4 }}>
              <span style={{ color: 'var(--cu-mobility-blue)', fontWeight: 700 }}>{i + 1}.</span> {qq}
            </label>
            <textarea className="cu-input" rows={2} placeholder="Your answer…" style={{ marginTop: 6 }} />
          </div>
        ))}

        <div style={{ flex: 1, minHeight: 4 }} />
        <Button variant="primary" size="lg" block disabled={!headshot} iconRight={<Icon name="send" size={18} />}
          onClick={() => {
            if (ME[role]?.who) submitActivity({ who: ME[role].who, act: 'interview', role, note: 'Alumni interview',
              evidence: '20 answers + headshot · marketing review' });
            setSent(true);
          }}>Submit interview</Button>
        <div style={{ fontSize: 12, color: 'var(--text-subtle)', textAlign: 'center' }}>
          Sent to marketing for review · +{fmt(amount)} points on approval
        </div>
      </Screen>
    </>
  );
}

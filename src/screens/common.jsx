// C>Connect — shared screens used across roles: Settings & Notifications.
import React from 'react';
import { Button, Card, Avatar } from '../ds/index.jsx';
import { Icon } from '../icons.jsx';
import { AppBar, RoundBtn, Screen, SectionLabel, ListRow } from '../shell.jsx';
import { notifications, regionalManager } from '../data.js';
import { listPendingSubmissions, reviewSubmission } from '../lib/api.js';

const lbl = { fontSize: 13, fontWeight: 600, color: 'var(--text-strong)' };

function Toggle({ on, set }) {
  return (
    <button onClick={() => set((v) => !v)} aria-pressed={on} style={{
      width: 46, height: 27, borderRadius: 999, border: 'none', cursor: 'pointer', flex: 'none',
      background: on ? 'var(--cu-mobility-blue)' : 'var(--neutral-300)', position: 'relative',
      transition: 'background .15s var(--ease-standard)', padding: 0,
    }}>
      <span style={{ position: 'absolute', top: 3, left: on ? 22 : 3, width: 21, height: 21, borderRadius: '50%',
        background: '#fff', transition: 'left .15s var(--ease-standard)', boxShadow: '0 1px 2px rgba(0,32,77,0.25)' }} />
    </button>
  );
}

function ToggleRow({ icon, label, on, set, last = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '11px 13px',
      borderBottom: last ? 'none' : '1px solid var(--border-subtle)' }}>
      <span style={{ width: 34, height: 34, borderRadius: 9, flex: 'none', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: 'rgba(0,32,77,0.07)', color: 'var(--cu-navy)' }}>
        <Icon name={icon} size={18} /></span>
      <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: 'var(--text-strong)' }}>{label}</span>
      <Toggle on={on} set={set} />
    </div>
  );
}

// ============ SETTINGS ============
export function Settings({ me, role, nav, onSignOut }) {
  const [push, setPush] = React.useState(true);
  const [email, setEmail] = React.useState(true);
  const [fairs, setFairs] = React.useState(true);
  const [updates, setUpdates] = React.useState(true);
  const [lang, setLang] = React.useState('English');
  const isAmbassador = role !== 'rm';
  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Settings" />
      <Screen bg="var(--surface-subtle)">
        <SectionLabel>Notifications</SectionLabel>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <ToggleRow icon="bell" label="Push notifications" on={push} set={setPush} />
          <ToggleRow icon="mail" label="Email updates" on={email} set={setEmail} last={!isAmbassador} />
          {isAmbassador && <ToggleRow icon="star" label="New fairs nearby" on={fairs} set={setFairs} />}
          {isAmbassador && <ToggleRow icon="checkCircle" label="Request status updates" on={updates} set={setUpdates} last />}
        </Card>

        <SectionLabel>Preferences</SectionLabel>
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label style={lbl}>Language</label>
          <select className="cu-input" value={lang} onChange={(e) => setLang(e.target.value)}>
            <option>English</option>
            <option>Deutsch</option>
          </select>
        </Card>

        <SectionLabel>Account</SectionLabel>
        <Card style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar name={me.name} size={44} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--cu-navy)' }}>{me.name}</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{me.role}</div>
          </div>
          <Icon name="edit" size={17} color="var(--neutral-400)" />
        </Card>
        <ListRow icon="settings" iconColor="var(--neutral-600)" title="Privacy & data"
          right={<Icon name="chevronRight" size={18} color="var(--neutral-400)" />} />

        <div style={{ flex: 1, minHeight: 6 }} />
        <Button variant="danger-outline" size="lg" block iconLeft={<Icon name="logout" size={18} />}
          onClick={onSignOut}>Sign out</Button>
        <div style={{ textAlign: 'center', fontSize: 11.5, color: 'var(--text-subtle)' }}>
          C&gt;Connect · v0.1.0 · Constructor University Bremen
        </div>
      </Screen>
    </>
  );
}

// ============ NOTIFICATIONS ============
export function Notifications({ role, nav }) {
  const isRM = role === 'rm';
  // RM queue is loaded from the backend (pending submissions); other roles are static.
  const [list, setList] = React.useState(isRM ? null : (notifications[role] || []));
  const [handled, setHandled] = React.useState({});

  React.useEffect(() => {
    if (!isRM) return;
    let alive = true;
    listPendingSubmissions()
      .then((rows) => { if (alive) setList(rows); })
      .catch(() => { if (alive) setList(notifications.rm); });
    return () => { alive = false; };
  }, [isRM]);

  async function review(n, status) {
    setHandled((h) => ({ ...h, [n.id]: status })); // optimistic
    try { await reviewSubmission(n.id, status); }
    catch { setHandled((h) => ({ ...h, [n.id]: undefined })); } // revert on failure
  }

  if (list === null) {
    return (
      <>
        <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Notifications" />
        <Screen bg="var(--surface-subtle)">
          <Card style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>Loading…</Card>
        </Screen>
      </>
    );
  }

  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Notifications" />
      <Screen bg="var(--surface-subtle)">
        {list.length === 0 && (
          <Card style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>You’re all caught up.</Card>
        )}
        {list.map((n) => (
          <Card key={n.id} style={{ display: 'flex', gap: 11 }}>
            <span style={{ width: 38, height: 38, borderRadius: 10, flex: 'none', display: 'flex', alignItems: 'center',
              justifyContent: 'center', background: n.color, color: '#fff' }}>
              <Icon name={n.icon} size={19} color="#fff" /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-strong)' }}>{n.title}</span>
                <span style={{ fontSize: 11.5, color: 'var(--text-subtle)', whiteSpace: 'nowrap' }}>{n.when}</span>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>{n.sub}</div>
              {(n.kind === 'approval' || n.kind === 'access') && (
                handled[n.id] ? (
                  <div style={{ marginTop: 8, fontSize: 12.5, fontWeight: 700,
                    color: handled[n.id] === 'approved' ? 'var(--cu-healthy-green)' : 'var(--cu-diversity-red)' }}>
                    {handled[n.id] === 'approved'
                      ? (n.kind === 'access' ? 'Access granted' : n.unit === 'eur' ? `Approved · €${n.amount} reimbursed` : `Approved · ${n.amount} points released`)
                      : 'Declined'}
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: 8, marginTop: 9 }}>
                    <Button variant="danger-outline" size="sm" onClick={() => review(n, 'declined')}>Decline</Button>
                    <Button variant="primary" size="sm" iconRight={<Icon name="check" size={15} />}
                      onClick={() => review(n, 'approved')}>{n.kind === 'access' ? 'Grant access' : n.unit === 'eur' ? `Approve €${n.amount}` : `Approve ${n.amount} pts`}</Button>
                  </div>
                )
              )}
            </div>
          </Card>
        ))}
      </Screen>
    </>
  );
}

// ============ CONTACT REGIONAL MANAGER ============
export function ContactRM({ nav }) {
  const rm = regionalManager;
  const wa = 'https://wa.me/' + (rm.whatsapp || '').replace(/[^\d]/g, '');
  const ContactLink = ({ href, icon, color, label, value }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', background: '#fff',
      border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '11px 12px',
      display: 'flex', alignItems: 'center', gap: 11 }}>
      <span style={{ width: 38, height: 38, borderRadius: 10, flex: 'none', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: color, color: '#fff' }}><Icon name={icon} size={19} /></span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)' }}>{label}</span>
        <span style={{ display: 'block', fontWeight: 700, fontSize: 14, color: 'var(--text-strong)',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{value}</span>
      </span>
      <Icon name="arrowRight" size={17} color="var(--neutral-400)" />
    </a>
  );
  return (
    <>
      <AppBar left={<RoundBtn name="chevronLeft" onClick={nav.back} />} title="Your Regional Manager" />
      <Screen bg="var(--surface-subtle)">
        <Card style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
          <Avatar name={rm.name || 'RM'} size={52} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 900, fontSize: 18, color: 'var(--cu-navy)' }}>{rm.name || 'To be assigned'}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Regional Manager{rm.region ? ` · ${rm.region}` : ''}</div>
          </div>
        </Card>
        <div style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.55 }}>
          Your Regional Manager approves your requests and helps you connect with schools. Reach out any time.
        </div>
        <SectionLabel>Contact</SectionLabel>
        <ContactLink href={wa} icon="phone" color="var(--cu-healthy-green)" label="WhatsApp" value={rm.whatsapp} />
        <ContactLink href={`mailto:${rm.email}`} icon="mail" color="var(--cu-navy)" label="Email" value={rm.email} />
      </Screen>
    </>
  );
}

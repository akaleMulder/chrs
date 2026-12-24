import ChrsLogo from './ChrsLogo';
import QrCode from './QrCode';
import { fmt } from '../utils/qr';

const KID_ACCENTS = [
  { band: '#eef2ff', border: '#c7d2fe', accent: '#4f46e5', badgeBg: '#e0e7ff', badgeText: '#3730a3' },
  { band: '#ecfdf5', border: '#a7f3d0', accent: '#059669', badgeBg: '#d1fae5', badgeText: '#065f46' },
  { band: '#fffbeb', border: '#fde68a', accent: '#d97706', badgeBg: '#fef3c7', badgeText: '#92400e' },
  { band: '#fff1f2', border: '#fecdd3', accent: '#e11d48', badgeBg: '#ffe4e6', badgeText: '#9f1239' },
];

export default function PrintableChart({ state }) {
  const rate = Number(state.weeklyInterestRate) || 0;
  const baseUrl = typeof window !== 'undefined' ? window.location.href.split('#')[0] : '';

  const kidStats = state.members.map((m, i) => {
    const myChores = state.chores.filter(
      (c) => c.assignedTo === m.id || (Array.isArray(c.rotation) && c.rotation.includes(m.id))
    );
    const weeklyEst = myChores.reduce((sum, c) => {
      const mult = c.frequency === 'Daily' ? 7 : c.frequency === 'Weekly' ? (c.weeklyLimit > 1 ? c.weeklyLimit : 1) : 1;
      const share = Array.isArray(c.rotation) && c.rotation.length > 1 ? 1 / c.rotation.length : 1;
      return sum + (Number(c.reward) || 0) * mult * share;
    }, 0);
    const monthlyEst = myChores.reduce((sum, c) => {
      const mult = c.frequency === 'Daily' ? 30 : c.frequency === 'Weekly' ? 4.33 * (c.weeklyLimit > 1 ? c.weeklyLimit : 1) : c.frequency === 'Weekend' ? 4.33 : 1;
      const share = Array.isArray(c.rotation) && c.rotation.length > 1 ? 1 / c.rotation.length : 1;
      return sum + (Number(c.reward) || 0) * mult * share;
    }, 0);
    const goalSaved = (m.goals || []).reduce((gs, g) => gs + (Number(g.saved) || 0), 0);
    const vaultTotal = (Number(m.savings) || 0) + goalSaved;
    const palette = KID_ACCENTS[i % KID_ACCENTS.length];
    return { m, myChores, weeklyEst, monthlyEst, vaultTotal, palette };
  });

  const totalWeekly = kidStats.reduce((s, k) => s + k.weeklyEst, 0);
  const totalMonthly = kidStats.reduce((s, k) => s + k.monthlyEst, 0);
  const totalVault = kidStats.reduce((s, k) => s + k.vaultTotal, 0);

  return (
    <div
      className="print-only chrs-pdf"
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        color: '#0f172a',
        background: '#ffffff',
        maxWidth: '780px',
        margin: '0 auto',
      }}
    >
      {/* Top gradient accent bar */}
      <div
        style={{
          height: '5px',
          borderRadius: '99px',
          background: 'linear-gradient(90deg, #10b981 0%, #4f46e5 100%)',
          marginBottom: '14px',
        }}
      />

      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          paddingBottom: '12px',
          marginBottom: '14px',
          borderBottom: '1.5px solid #e2e8f0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ChrsLogo size={40} />
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.02em', margin: 0, lineHeight: 1.15, color: '#0f172a' }}>
              {state.familyName} — Chore HQ
            </h1>
            <p style={{ fontSize: '10.5px', fontWeight: 500, color: '#64748b', margin: '2px 0 0' }}>
              Do the chores. Stack the coins. Future-you says thanks.
            </p>
          </div>
        </div>
        <div
          style={{
            border: '1.5px solid #cbd5e1',
            borderRadius: '10px',
            padding: '7px 12px',
            background: '#f8fafc',
            textAlign: 'right',
            minWidth: '175px',
          }}
        >
          <div style={{ fontSize: '8.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b' }}>
            Week Of
          </div>
          <div style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8', marginTop: '3px', letterSpacing: '0.02em' }}>
            ____ / ____ / ________
          </div>
        </div>
      </div>

      {/* Estimates KPI Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '10px',
          marginBottom: '16px',
        }}
      >
        {[
          { label: 'Est. Weekly', value: fmt(totalWeekly), sub: 'All kids combined', bar: '#10b981' },
          { label: 'Est. Monthly', value: fmt(totalMonthly), sub: 'Projected pace', bar: '#4f46e5' },
          { label: 'Family Vault', value: fmt(totalVault), sub: `${rate}%/wk interest`, bar: '#f59e0b' },
          { label: 'Active Chores', value: String(state.chores.length), sub: `${state.members.length} ${state.members.length === 1 ? 'kid' : 'kids'} enrolled`, bar: '#64748b' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            style={{
              border: '1px solid #e2e8f0',
              borderTop: `3px solid ${kpi.bar}`,
              borderRadius: '10px',
              padding: '8px 10px',
              background: '#ffffff',
            }}
          >
            <div style={{ fontSize: '8.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' }}>
              {kpi.label}
            </div>
            <div className="font-mono-num" style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', marginTop: '2px', lineHeight: 1.2 }}>
              {kpi.value}
            </div>
            <div style={{ fontSize: '8.5px', color: '#94a3b8', marginTop: '1px' }}>{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Kid Chore Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {kidStats.map(({ m, myChores, weeklyEst, monthlyEst, vaultTotal, palette }) => (
          <div
            key={m.id}
            className="print-card"
            style={{
              border: `1.5px solid ${palette.border}`,
              borderRadius: '14px',
              overflow: 'hidden',
              background: '#ffffff',
            }}
          >
            {/* Card Header Band */}
            <div
              style={{
                background: palette.band,
                borderBottom: `1px solid ${palette.border}`,
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '11px',
                    background: '#ffffff',
                    border: `1.5px solid ${palette.border}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '21px',
                    flexShrink: 0,
                  }}
                >
                  {m.avatar}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h2 style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.1 }}>
                      {m.name}
                    </h2>
                    <span
                      style={{
                        fontSize: '8.5px',
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: '99px',
                        background: palette.badgeBg,
                        color: palette.badgeText,
                      }}
                    >
                      {myChores.length} {myChores.length === 1 ? 'chore' : 'chores'}
                    </span>
                  </div>
                  <div
                    className="font-mono-num"
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '10px',
                      marginTop: '4px',
                      fontSize: '9.5px',
                      color: '#334155',
                    }}
                  >
                    <span>Wallet <strong style={{ color: '#0f172a' }}>{fmt(m.balance)}</strong></span>
                    <span>Vault <strong style={{ color: '#0f172a' }}>{fmt(vaultTotal)}</strong></span>
                    <span>Est. Wk <strong style={{ color: palette.accent }}>{fmt(weeklyEst)}</strong></span>
                    <span>Est. Mo <strong style={{ color: '#0f172a' }}>~{fmt(monthlyEst)}</strong></span>
                    <span>Target <strong style={{ color: '#0f172a' }}>{fmt(m.monthlyTarget)}/mo</strong></span>
                  </div>
                </div>
              </div>

              {/* Pairing QR Code */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                <div style={{ textAlign: 'right', lineHeight: 1.25 }}>
                  <div style={{ fontSize: '8.5px', fontWeight: 800, color: '#1e293b' }}>Scan to Open</div>
                  <div style={{ fontSize: '7.5px', color: '#64748b' }}>Enter your PIN</div>
                </div>
                <div style={{ padding: '3px', background: '#ffffff', borderRadius: '8px', border: `1px solid ${palette.border}` }}>
                  <QrCode value={`${baseUrl}#pair=${m.id}`} size={46} alt={`${m.name} pairing QR code`} />
                </div>
              </div>
            </div>

            {/* Chore Table */}
            {myChores.length === 0 ? (
              <div style={{ padding: '12px 14px', fontSize: '10.5px', color: '#64748b', fontStyle: 'italic' }}>
                No chores assigned yet.
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10.5px' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                    <th style={{ padding: '6px 8px 6px 14px', textAlign: 'left', fontSize: '8.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' }}>
                      Chore
                    </th>
                    <th style={{ padding: '6px 10px', textAlign: 'right', fontSize: '8.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', width: '60px' }}>
                      Pay
                    </th>
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                      <th key={d} style={{ padding: '6px 2px', textAlign: 'center', fontSize: '8px', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', width: '30px' }}>
                        {d}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {myChores.map((c, idx) => {
                    const freqLabel =
                      c.frequency === 'Weekly' && c.weeklyLimit > 1
                        ? `${c.weeklyLimit}×/wk`
                        : c.frequency === 'Weekend'
                          ? 'Wknd'
                          : c.frequency;
                    const isAlt = Array.isArray(c.rotation) && c.rotation.length > 1;
                    return (
                      <tr
                        key={c.id}
                        style={{
                          background: idx % 2 === 1 ? '#f8fafc' : '#ffffff',
                          borderBottom: idx === myChores.length - 1 ? 'none' : '1px solid #e2e8f0',
                        }}
                      >
                        <td style={{ padding: '7px 8px 7px 14px', lineHeight: 1.25 }}>
                          <span style={{ fontWeight: 600, color: '#0f172a' }}>{c.title}</span>
                          <span
                            style={{
                              marginLeft: '6px',
                              fontSize: '7.5px',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              padding: '1.5px 5px',
                              borderRadius: '4px',
                              background: '#f1f5f9',
                              color: '#475569',
                              border: '1px solid #e2e8f0',
                              verticalAlign: 'middle',
                            }}
                          >
                            {freqLabel}
                          </span>
                          {isAlt && (
                            <span
                              style={{
                                marginLeft: '4px',
                                fontSize: '7.5px',
                                fontWeight: 700,
                                padding: '1.5px 5px',
                                borderRadius: '4px',
                                background: '#f5f3ff',
                                color: '#6d28d9',
                                border: '1px solid #ddd6fe',
                                verticalAlign: 'middle',
                              }}
                            >
                              ⇄ Turn
                            </span>
                          )}
                        </td>
                        <td
                          className="font-mono-num"
                          style={{ padding: '7px 10px', textAlign: 'right', fontWeight: 700, color: '#059669' }}
                        >
                          {fmt(c.reward)}
                        </td>
                        {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                          <td key={d} style={{ padding: '6px 2px', textAlign: 'center' }}>
                            <span
                              style={{
                                display: 'inline-block',
                                width: '15px',
                                height: '15px',
                                borderRadius: '4px',
                                border: `1.5px solid ${palette.accent}88`,
                                background: '#ffffff',
                                verticalAlign: 'middle',
                              }}
                            />
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {/* Write-in Footer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                padding: '7px 14px',
                borderTop: '1px solid #e2e8f0',
                background: '#f8fafc',
                fontSize: '9.5px',
                color: '#475569',
              }}
            >
              <div style={{ flex: 1, borderBottom: '1px dotted #94a3b8', paddingBottom: '2px' }}>
                <strong style={{ color: '#334155' }}>Bonus / Notes:</strong>
              </div>
              <div
                style={{
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  borderRadius: '6px',
                  padding: '3px 10px',
                  fontWeight: 700,
                  color: '#0f172a',
                  whiteSpace: 'nowrap',
                }}
              >
                Total Earned: <span style={{ color: '#94a3b8', fontWeight: 600 }}>$ __________</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Mini Money Lessons */}
      <div className="print-card" style={{ marginTop: '14px' }}>
        <div
          style={{
            fontSize: '9px',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.07em',
            color: '#4f46e5',
            marginBottom: '6px',
          }}
        >
          Mini Money Lessons for This Week
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          {[
            {
              icon: '🌱',
              title: 'Pay Yourself First',
              body: 'Before spending chore pay, tuck a slice straight into The Vault for your future goal.',
              bg: '#ecfdf5',
              border: '#a7f3d0',
            },
            {
              icon: '📈',
              title: 'Money Makes Money',
              body: `Every dollar sleeping in The Vault earns ${rate}%/week. Patience literally pays you extra.`,
              bg: '#eef2ff',
              border: '#c7d2fe',
            },
            {
              icon: '⏳',
              title: 'The 24-Hour Rule',
              body: 'Pause for one full day before buying a "want" to make sure it is worth your hard work.',
              bg: '#fffbeb',
              border: '#fde68a',
            },
          ].map((tip) => (
            <div
              key={tip.title}
              style={{
                background: tip.bg,
                border: `1px solid ${tip.border}`,
                borderRadius: '10px',
                padding: '9px 11px',
              }}
            >
              <div style={{ fontSize: '10px', fontWeight: 800, color: '#0f172a', marginBottom: '2px' }}>
                <span style={{ marginRight: '4px' }}>{tip.icon}</span>
                {tip.title}
              </div>
              <div style={{ fontSize: '9px', lineHeight: 1.35, color: '#334155' }}>{tip.body}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle Footer */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '10px',
          paddingTop: '6px',
          borderTop: '1px solid #e2e8f0',
          fontSize: '8px',
          color: '#94a3b8',
        }}
      >
        <span>CHRS · {state.familyName}</span>
        <span>Printed {new Date().toLocaleDateString()}</span>
      </div>
    </div>
  );
}

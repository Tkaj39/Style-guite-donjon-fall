/* ── InspectorToggle ─────────────────────────────────────────────────────
   Button that flips the global inspector overlay on/off. Place it near
   the preview — typically above a DeviceFrame. */
import { useInspector } from './InspectorContext'
import { gold, goldDim, textHigh, bg2, bgDeep } from '../lib/donjon/tokens'

export default function InspectorToggle({ label = 'Zobrazit komponenty' }) {
  const { isInspecting, setIsInspecting } = useInspector()
  return (
    <button
      type="button"
      onClick={() => setIsInspecting(v => !v)}
      aria-pressed={isInspecting}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '6px 12px',
        background: isInspecting ? gold : bgDeep,
        color: isInspecting ? bg2 : textHigh,
        border: `1px solid ${isInspecting ? gold : goldDim}`,
        borderRadius: 4,
        fontSize: '0.75rem',
        fontWeight: 600,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        cursor: 'pointer',
        transition: 'all 120ms',
      }}
    >
      <span style={{
        display: 'inline-block',
        width: 8, height: 8, borderRadius: '50%',
        background: isInspecting ? bg2 : gold,
        boxShadow: `0 0 4px ${gold}66`,
      }} />
      {label}
    </button>
  )
}

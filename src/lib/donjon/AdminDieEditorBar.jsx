/* ── AdminDieEditorBar ─────────────────────────────────────────────────────
   Bottom bar for game admin while a die is selected: 1–6 value chips,
   position toggle, clear selection. Octagonal donjon shell (not gameplay).
   ────────────────────────────────────────────────────────────────────── */
import { useId } from 'react'
import DieFace from './DieFace'
import { gold, goldDim, bg2, bgDeep, textHigh, textLow } from './tokens'
import { octagon, octagonInner } from '../shared/octagon'
import { RohOrnament, ornamentHForCx } from './Ornaments'

function ValueChip({ v, color, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 32,
        height: 32,
        padding: 0,
        border: `1px solid ${active ? gold : goldDim}`,
        background: active ? bg2 : 'transparent',
        boxShadow: active ? `0 0 6px ${gold}55` : 'none',
        borderRadius: 4,
        cursor: 'pointer',
        transition: 'all 120ms',
      }}
    >
      <DieFace value={v} size="xs" playerColor={color} />
    </button>
  )
}

export default function AdminDieEditorBar({
  die,
  isPlacing,
  onChangeValue,
  onStartPlacing,
  onCancelPlacing,
  onDeselect,
}) {
  if (!die) return null

  const cx   = 10
  const rohH = ornamentHForCx(cx, 'roh')
  const rawId = useId()
  const uid   = rawId.replace(/:/g, '')

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      padding: '6px 8px 8px',
    }}>
      <div style={{
        clipPath: octagon(cx),
        background: goldDim,
        padding: 1,
      }}>
        <div style={{
          position: 'relative',
          clipPath: octagonInner(cx, 1),
          background: bgDeep,
          padding: '10px 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontSize: '0.625rem', fontWeight: 600, letterSpacing: '0.08em',
            textTransform: 'uppercase', color: textLow, whiteSpace: 'nowrap',
            position: 'relative', zIndex: 1,
          }}>
            <span style={{ color: textHigh }}>Kostka</span>
            <span>r{die.row}·c{die.col}</span>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, position: 'relative', zIndex: 1 }}>
            {[1, 2, 3, 4, 5, 6].map(v => (
              <ValueChip
                key={v}
                v={v}
                color={die.playerColor}
                active={v === die.value}
                onClick={() => onChangeValue(v)}
              />
            ))}
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, position: 'relative', zIndex: 1 }}>
            <button
              type="button"
              onClick={isPlacing ? onCancelPlacing : onStartPlacing}
              style={{
                padding: '6px 12px',
                background: isPlacing ? gold : 'transparent',
                color: isPlacing ? bg2 : gold,
                border: `1px solid ${gold}`,
                borderRadius: 4,
                fontSize: '0.6875rem',
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {isPlacing ? 'Zruš umístění' : 'Změnit pozici'}
            </button>
            <button
              type="button"
              onClick={onDeselect}
              title="Zruš výběr"
              style={{
                padding: '6px 10px',
                background: 'transparent',
                color: textLow,
                border: `1px solid ${goldDim}`,
                borderRadius: 4,
                fontSize: '0.6875rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              ×
            </button>
          </div>

          <RohOrnament h={rohH} uid={`${uid}l`} />
          <RohOrnament h={rohH} uid={`${uid}r`} flip />
          <RohOrnament h={rohH} uid={`${uid}lb`} bottom />
          <RohOrnament h={rohH} uid={`${uid}rb`} bottom flip />
        </div>
      </div>
    </div>
  )
}
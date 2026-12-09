/* ── ComponentOutline ─────────────────────────────────────────────────────
   Wraps a rendered component with an optional inspector overlay: dashed
   gold border + a small name chip in the top-left corner. Active when:
     - the global inspector is on (toggle), OR
     - this component's name matches `highlightedName` (click-to-focus
       from a ComponentsUsed chip — flashes it even with the toggle off).
   Layout-neutral: a `display: contents`-ish wrapper (`display: block`)
   with `position: relative` and the overlay painted via `position:
   absolute; inset: 0; pointer-events: none`. */
import { useEffect, useRef } from 'react'
import { useInspector } from './InspectorContext'
import { gold } from '../lib/donjon/tokens'

export default function ComponentOutline({ name, children, style, ...rest }) {
  const { isInspecting, highlightedName, registerNode } = useInspector()
  const ref = useRef(null)

  useEffect(() => {
    registerNode(name, ref.current)
    return () => registerNode(name, null)
  }, [name, registerNode])

  const isFlash   = highlightedName === name
  const showOverlay = isInspecting || isFlash

  return (
    <div
      ref={ref}
      data-component-name={name}
      style={{ position: 'relative', display: 'block', ...style }}
      {...rest}
    >
      {children}
      {showOverlay && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 10,
            border: `2px dashed ${gold}`,
            boxShadow: isFlash
              ? `0 0 0 2px ${gold}66, 0 0 12px ${gold}88`
              : `0 0 0 1px ${gold}33`,
            animation: isFlash ? 'componentOutlineFlash 1.4s ease-out 1' : undefined,
            borderRadius: 2,
          }}
        >
          <span style={{
            position: 'absolute',
            top: 0, left: 0,
            transform: 'translate(0, -100%)',
            padding: '2px 6px',
            background: gold,
            color: '#12102A',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: '0.5625rem',
            fontWeight: 700,
            letterSpacing: '0.04em',
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
            borderRadius: '2px 2px 0 0',
            boxShadow: '0 1px 4px rgba(0,0,0,0.5)',
          }}>
            {name}
          </span>
        </div>
      )}

      <style href="component-outline-flash" precedence="low">{`
        @keyframes componentOutlineFlash {
          0%   { box-shadow: 0 0 0 4px ${gold}CC, 0 0 24px ${gold}; }
          100% { box-shadow: 0 0 0 1px ${gold}33, 0 0 0 ${gold}00; }
        }
      `}</style>
    </div>
  )
}

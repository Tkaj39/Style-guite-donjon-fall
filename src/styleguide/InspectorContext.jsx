/* ── InspectorContext ─────────────────────────────────────────────────────
   Small shared state that lets a page overlay dashed outlines + name
   chips on each ComponentOutline-wrapped component. Toggle sets
   `isInspecting`; ComponentsUsed chips (hover/click) temporarily set
   `highlightedName` so a single component flashes even with the global
   inspector off. */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

const InspectorContext = createContext(null)

export function InspectorProvider({ children }) {
  const [isInspecting, setIsInspecting] = useState(false)
  const [highlightedName, setHighlightedName] = useState(null)

  // Map of `name → DOM node` so chips can scroll to the matching outline.
  const nodeMap = useRef(new Map())

  const registerNode = useCallback((name, node) => {
    if (!name) return
    if (node) nodeMap.current.set(name, node)
    else nodeMap.current.delete(name)
  }, [])

  const focusByName = useCallback((name) => {
    const node = nodeMap.current.get(name)
    if (!node) return
    node.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setHighlightedName(name)
    // Clear after a flash cycle (CSS handles the pulse).
    window.setTimeout(() => {
      setHighlightedName(prev => (prev === name ? null : prev))
    }, 1600)
  }, [])

  const value = useMemo(() => ({
    isInspecting,
    setIsInspecting,
    highlightedName,
    setHighlightedName,
    registerNode,
    focusByName,
  }), [isInspecting, highlightedName, registerNode, focusByName])

  return (
    <InspectorContext.Provider value={value}>
      {children}
    </InspectorContext.Provider>
  )
}

export function useInspector() {
  // Safe default — pages without a provider behave as if the inspector is off.
  const ctx = useContext(InspectorContext)
  return ctx ?? {
    isInspecting: false,
    setIsInspecting: () => {},
    highlightedName: null,
    setHighlightedName: () => {},
    registerNode: () => {},
    focusByName: () => {},
  }
}

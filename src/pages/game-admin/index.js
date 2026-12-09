/* ── game-admin barrel ────────────────────────────────────────────────────
   Page-local components used by GameAdminPage. Per CLAUDE.md
   "Component exports" rule, every piece under src/pages/game-admin/ is
   reachable from one canonical path:

     import { HistoryPanel, DicePanel } from './game-admin'
   ─────────────────────────────────────────────────────────────────────── */

export { default as AdminDieEditorBar } from './AdminDieEditorBar'
export { default as AdminDiePositionTool } from './AdminDiePositionTool'
export { default as AdminDieValueTool } from './AdminDieValueTool'
export { default as AdminPhaseTool } from './AdminPhaseTool'
export { default as DicePanel } from './DicePanel'
export { default as DieChipPicker } from './DieChipPicker'
export { default as EditableGameBoard } from './EditableGameBoard'
export { default as HistoryPanel } from './HistoryPanel'
export { default as MiniActionRow } from './MiniActionRow'
export { default as MiniScoreHeader } from './MiniScoreHeader'

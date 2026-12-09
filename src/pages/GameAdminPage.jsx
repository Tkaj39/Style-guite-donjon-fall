/* ── GameAdminPage ─────────────────────────────────────────────────────────
   QA/debug surface that mirrors the game screen and lets an admin
   manipulate the turn phase, die values and die positions. TkajUI
   (cool-blue) tooling panel on the right, warm-gold donjon game view on
   the left inside a desktop DeviceFrame. Not production gameplay. */
import { useMemo, useState } from 'react'
import { ShowcasePage, Section } from '../styleguide/ShowcasePage'
import DeviceFrame from '../styleguide/DeviceFrame'
import { playerColors } from '../lib/donjon/playerColors'
import { SwordIcon, ShieldIcon } from '../lib/donjon/icons'
import { textMid, textLow, surface2, borderDefault } from '../lib/tkajui/tokens'

import {
  EditableGameBoard,
  HistoryPanel,
  MiniScoreHeader,
} from './game-admin'
import {
  AdminDieEditorBar,
  DicePanel,
  OpponentTurnBanner,
} from '../lib/donjon'
import ComponentsUsed from '../styleguide/ComponentsUsed'
import { InspectorProvider } from '../styleguide/InspectorContext'
import ComponentOutline from '../styleguide/ComponentOutline'
import InspectorToggle from '../styleguide/InspectorToggle'

const FAZE_TAHU = [
  { id: 'pohyb',  label: 'Pohyb' },
  { id: 'akce',   label: 'Akce' },
  { id: 'souboj', label: 'Souboj' },
  { id: 'konec',  label: 'Konec' },
]

const p1 = playerColors[0]
const p2 = playerColors[1]
const PLAYER_ICONS = [<SwordIcon />, <ShieldIcon />]

/* ── Initial board ────────────────────────────────────────────────────────
   Same structure as ScreensPage BOARD_ROWS, trimmed for the editable
   surface: base cells carry dice; focal cells stay focal; everything else
   is empty. */
const _ = (state, opts = {}) => ({ state, ...opts })
const E = () => _('empty')
const FP_ACT = () => ({ property: 'focal', focal: 'active'  })
const FP_PAS = () => ({ property: 'focal', focal: 'passive' })
const B1 = (v) => ({ property: 'base', owner: p1.primary, die: { v, c: p1.primary } })
const B2 = (v) => ({ property: 'base', owner: p2.primary, die: { v, c: p2.primary } })

const INITIAL_BOARD = [
  [B1(5), B1(4), B1(3), B1(2), B1(1)],
  [E(), E(), E(), E(), E(), E()],
  [E(), E(), E(), E(), E(), E(), E()],
  [E(), E(), E(), E(), E(), E(), E(), E()],
  [E(), FP_PAS(), E(), E(), FP_ACT(), E(), E(), FP_PAS(), E()],
  [E(), E(), E(), E(), E(), E(), E(), E()],
  [E(), E(), E(), E(), E(), E(), E()],
  [E(), E(), E(), E(), E(), E()],
  [B2(1), B2(2), B2(3), B2(4), B2(5)],
]

/* ── Mock game log for the <EventLog> ────────────────────────────────────
   Matches the reference pattern: Game started, player turn markers,
   "<Color> moved a die" rows with a destination coord detail. Rounds
   render as K1/K2/… thanks to EventLog's showRound. */
const TURN_EVENTS = [
  { round: 1, type: 'system', text: 'Game started' },
  { round: 1, type: 'loss',   text: 'Red moved a die',  detail: 'To (0, -1)' },
  { round: 1, type: 'system', text: 'Blue’s turn' },
  { round: 2, type: 'event',  text: 'Blue moved a die', detail: 'To (-2, 3)' },
  { round: 2, type: 'system', text: 'Red’s turn' },
  { round: 3, type: 'loss',   text: 'Red moved a die',  detail: 'To (1, -4)' },
  { round: 3, type: 'system', text: 'Blue’s turn' },
  { round: 4, type: 'event',  text: 'Blue moved a die', detail: 'To (-2, 0)' },
  { round: 5, type: 'system', text: 'Red’s turn' },
]

function dieId(row, col) { return `d-${row}-${col}` }

/* Flatten the board into a list of dice with their current position +
   stable id derived from (row, col). Used by both admin tools and for
   mapping the chip picker's selection back to a board cell. */
function collectDice(board) {
  const out = []
  for (let r = 0; r < board.length; r++) {
    const row = board[r]
    for (let c = 0; c < row.length; c++) {
      const cell = row[c]
      if (cell.die) {
        out.push({
          id: dieId(r, c),
          row: r,
          col: c,
          value: cell.die.v,
          playerColor: cell.die.c,
        })
      }
    }
  }
  return out
}

/* Attach stable ids onto each cell's die so EditableGameBoard can match
   the selected chip to the correct cell by id (robust against the board
   being re-indexed while a die moves). */
function withDieIds(board) {
  return board.map((row, r) =>
    row.map((cell, c) => (
      cell.die
        ? { ...cell, die: { ...cell.die, id: dieId(r, c) } }
        : cell
    ))
  )
}

export default function GameAdminPage() {
  const [turn, setTurn] = useState(3)
  const [phase] = useState('akce')
  const [board, setBoard] = useState(INITIAL_BOARD)
  const [selectedDieId, setSelectedDieId] = useState(null)
  const [isPlacingDie, setIsPlacingDie] = useState(false)
  // Active player — 0 = P1 red, 1 = P2 blue.
  const [activePlayerIdx] = useState(0)
  const activePlayer = { ...playerColors[activePlayerIdx], name: activePlayerIdx === 0 ? 'Red' : 'Blue' }

  const boardWithIds = useMemo(() => withDieIds(board), [board])
  const dice = useMemo(() => collectDice(boardWithIds), [boardWithIds])
  const selectedDie = useMemo(
    () => dice.find(d => d.id === selectedDieId) ?? null,
    [dice, selectedDieId]
  )

  const scorePlayers = [
    { id: 1, color: p1.primary, vp: 3, icon: PLAYER_ICONS[0], active: activePlayerIdx === 0 },
    { id: 2, color: p2.primary, vp: 2, icon: PLAYER_ICONS[1], active: activePlayerIdx === 1 },
  ]
  const phaseLabel = FAZE_TAHU.find(f => f.id === phase)?.label ?? phase



  // Decode id → (row, col) rather than relying on indexOf (cells with
  // equal shape could collide).
  const setDieValue = (id, value) => {
    const match = /^d-(\d+)-(\d+)$/.exec(id)
    if (!match) return
    const [, rs, cs] = match
    const r = Number(rs)
    const c = Number(cs)
    setBoard(prev => prev.map((row, ri) =>
      ri !== r ? row : row.map((cell, ci) => (
        ci !== c || !cell.die
          ? cell
          : { ...cell, die: { ...cell.die, v: value } }
      ))
    ))
  }

  const handleCellClick = (row, col) => {
    const target = board[row]?.[col]
    if (!target) return

    // Placement mode: try to move the selected die to an empty cell.
    if (isPlacingDie && selectedDieId != null) {
      // Only empty cells (non-base, no die) accept a placement.
      if (target.property === 'base' || target.die) return

      const match = /^d-(\d+)-(\d+)$/.exec(selectedDieId)
      if (!match) return
      const fromR = Number(match[1])
      const fromC = Number(match[2])
      if (fromR === row && fromC === col) {
        setIsPlacingDie(false)
        return
      }

      const fromCell = board[fromR][fromC]
      if (!fromCell?.die) return

      setBoard(prev => prev.map((r, ri) =>
        r.map((cell, ci) => {
          if (ri === fromR && ci === fromC) {
            // Leave the owner tint behind so the base hex keeps its player
            // color, but the die itself has moved on.
            const { die: _die, ...rest } = cell
            return rest
          }
          if (ri === row && ci === col) {
            return {
              ...cell,
              die: { v: fromCell.die.v, c: fromCell.die.c },
            }
          }
          return cell
        })
      ))
      // New id after the move:
      setSelectedDieId(dieId(row, col))
      setIsPlacingDie(false)
      return
    }

    // Idle mode: click on a cell with a die selects it. Click on an
    // empty cell clears the selection.
    if (target.die) {
      setSelectedDieId(dieId(row, col))
    } else {
      setSelectedDieId(null)
    }
  }

  const resetBoard = () => {
    setBoard(INITIAL_BOARD)
    setSelectedDieId(null)
    setIsPlacingDie(false)
  }

  return (
    <InspectorProvider>
    <ShowcasePage
      library="donjon"
      title="Game Admin"
      description="QA/debug surface mirroring the herní obrazovku. Umožňuje měnit číslo tahu, fázi, hodnoty jednotlivých kostek a jejich pozice přímo na plánu."
    >
      <ComponentsUsed items={[
        { name: 'DeviceFrame',        slug: 'device-frame',         library: 'shared', role: 'PC rámeček obrazovky' },
        { name: 'VPCounter',          slug: 'vp-counter',           library: 'donjon', role: 'Skóre header s VP, hráči a tahem (přes MiniScoreHeader)' },
        { name: 'OpponentTurnBanner', slug: 'opponent-turn-banner', library: 'donjon', role: 'Výzva „(barva) tah — vyber kostku", dokud není kostka vybraná' },
        { name: 'EventLog',           slug: 'event-log',            library: 'donjon', role: 'Historie tahů (přes HistoryPanel)' },
        { name: 'DieFace',            slug: 'die-face',             library: 'donjon', role: 'Vykreslení kostky v panelech i editoru' },

        { name: 'MiniScoreHeader',    slug: 'mini-score-header',    library: 'donjon', role: 'Horní score header obrazovky (page-local)' },
        { name: 'HistoryPanel',       slug: 'history-panel',        library: 'donjon', role: 'Levý sidebar s Game log (page-local wrapper nad EventLog)' },
        { name: 'DicePanel',          slug: 'dice-panel',           library: 'donjon', role: 'Pravý sidebar Kostky na plánu' },
        { name: 'DieChipPicker',      slug: 'die-chip-picker',      library: 'donjon', role: 'Oktagonální skupiny kostek v DicePanel' },
        { name: 'EditableGameBoard',  slug: 'editable-game-board',  library: 'donjon', role: 'Interaktivní hexagonální plán (page-local)' },
        { name: 'AdminDieEditorBar',  slug: 'admin-die-editor-bar', library: 'donjon', role: 'Dolní bar hodnoty + pozice při vybrání kostky' },
      ]} />

      <Section
        id="prehled"
        title="Admin panel"
        description="Nahoře nástroj pro posloupnost tahů (ovládá celý výhled), vlevo editovatelná obrazovka v DeviceFrame, vpravo tooling pro manipulaci s kostkami v TkajUI paletě (studené modré = debug nástroje) oproti teplé zlaté hře."
      >
        {/* Inspector toggle — hover nad chipem v Použité komponenty
            komponentu zvýrazní, klik na ni přesune a bleskne; toggle
            rozsvítí všechny najednou. */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
          <InspectorToggle />
        </div>
        <div style={{
          display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap',
        }}>
          {/* LEFT — editable game view with in-frame history + dice sidebars */}
          <div style={{ flex: '1 1 480px', minWidth: 480 }}>
            <ComponentOutline name="DeviceFrame">
            <DeviceFrame type="desktop">
              {/* Grass wrapper spans the whole frame interior so the score
                  header, side panels and bottom bar all sit on the meadow
                  texture — no black gaps around the admin components. */}
              <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                backgroundImage: `url(/textures/grass_tile_1024x1024.jpg)`,
                backgroundSize: '256px 256px',
                backgroundRepeat: 'repeat',
              }}>
                <ComponentOutline name="MiniScoreHeader">
                  <MiniScoreHeader
                    players={scorePlayers}
                    turn={turn}
                    phaseLabel={phaseLabel}
                    activeIdx={activePlayerIdx}
                  />
                </ComponentOutline>
                {/* History (L) | Board (center) | Dice list (R) — side
                    panels are capped to ~80 % of the board height and
                    vertically centered next to it. */}
                <div style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  padding: '8px 8px 0',
                  minHeight: 0,
                }}>
                  <div id="history">
                    <ComponentOutline name="HistoryPanel">
                      <HistoryPanel events={TURN_EVENTS} />
                    </ComponentOutline>
                  </div>

                  <div style={{
                    flex: 1, display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    overflow: 'hidden',
                  }}>
                    <ComponentOutline name="EditableGameBoard">
                      <EditableGameBoard
                        board={boardWithIds}
                        selectedDieId={selectedDieId}
                        isPlacing={isPlacingDie}
                        onCellClick={handleCellClick}
                      />
                    </ComponentOutline>
                  </div>

                  <div id="dice">
                    <ComponentOutline name="DicePanel">
                      <DicePanel
                        dice={dice}
                        selectedDieId={selectedDieId}
                        onSelectDie={(id) => { setSelectedDieId(id); setIsPlacingDie(false) }}
                      />
                    </ComponentOutline>
                  </div>
                </div>
                {/* Bottom strip — context-sensitive.
                    No die selected → OpponentTurnBanner prompting a pick.
                    Die selected    → inline value + position editor. */}
                {selectedDie
                  ? <ComponentOutline name="AdminDieEditorBar">
                      <AdminDieEditorBar
                        die={selectedDie}
                        isPlacing={isPlacingDie}
                        onChangeValue={(v) => setDieValue(selectedDieId, v)}
                        onStartPlacing={() => setIsPlacingDie(true)}
                        onCancelPlacing={() => setIsPlacingDie(false)}
                        onDeselect={() => { setSelectedDieId(null); setIsPlacingDie(false) }}
                      />
                    </ComponentOutline>
                  : <ComponentOutline name="OpponentTurnBanner">
                      <div style={{ display: 'flex', justifyContent: 'center', padding: '6px 8px 8px' }}>
                        <OpponentTurnBanner
                          player={activePlayer}
                          size="xs"
                          message={`${activePlayer.name} tah — vyber kostku`}
                        />
                      </div>
                    </ComponentOutline>
                }
              </div>
            </DeviceFrame>
            </ComponentOutline>

            {/* Reset — plain button below the frame */}
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={resetBoard}
                style={{
                  padding: '6px 14px',
                  background: surface2,
                  border: `1px solid ${borderDefault}`,
                  color: textMid,
                  borderRadius: 4,
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                }}
              >
                Reset plánu
              </button>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="info"
        title="Debug surface — ne produkční gameplay"
        description="Tato stránka slouží k rychlému nastavení herního stavu pro vývojové testování (snapshot scén, animací, ladění herní logiky). Změny se neukládají a nejsou napojené na herní pravidla — pohyb kostky zde nespouští souboj, změna hodnoty neovlivní skóre, fáze jsou volně přepínatelné mimo pořadí."
      >
        <ul style={{
          margin: 0, padding: '0 0 0 20px', display: 'flex', flexDirection: 'column', gap: 6,
          fontSize: '0.8125rem', color: textLow,
        }}>
          <li>Posloupnost tahů — number input + PhaseIndicator s kliky na puntíky.</li>
          <li>Hodnota kostky — vyber kostku v chipu a klikni 1–6.</li>
          <li>Pozice kostky — vyber kostku, klikni „Vybrat novou pozici“ a pak na cílový hex. Obsazené a základnové hexy jsou nepovolené.</li>
        </ul>
      </Section>
    </ShowcasePage>
    </InspectorProvider>
  )
}

/* ── Page-local wrappers ───────────────────────────────────────────────────
   MiniScoreHeader and HistoryPanel live under src/pages/game-admin/;
   die editor UI is imported from src/lib/donjon. */


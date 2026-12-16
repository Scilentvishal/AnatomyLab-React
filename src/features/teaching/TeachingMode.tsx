import { useEffect, useMemo, useRef, useState } from 'react'
import { Eye, EyeOff, Maximize2, Minimize2, MousePointer2, PenTool, RotateCcw, Sparkles, Trash2 } from 'lucide-react'
import { Viewer } from '../../components/Viewer'
import { SegmentedAtlas, type ColoredSubpart } from '../SegmentedAtlas'
import { anatomyDetail, detailFrame, subpartColor } from '../../core/subparts'
import { assetFile, getAtlasPart } from '../../core/catalog'
import { subpartStudy, structureStudy } from '../../modules/syllabus/subpart-info'
import { getTopic, type LabTopic } from '../../modules/lab/catalog'
import { LabViewport } from '../lab/LabViewport'
import './teaching.css'

type TargetSpec =
  | { kind: 'atlas'; id: string; label: string }
  | { kind: 'lab'; id: LabTopic['id']; label: string }

const presentationCatalog: TargetSpec[] = [
  { kind: 'atlas', id: 'heart', label: 'Human Heart (Real 3D)' },
  { kind: 'atlas', id: 'brain', label: 'Human Brain (Real 3D)' },
  { kind: 'atlas', id: 'lung-left', label: 'Left Lung (Real 3D)' },
  { kind: 'atlas', id: 'skull', label: 'Human Skull (Real 3D)' },
  { kind: 'atlas', id: 'eye-left', label: 'Human Eye (Real 3D)' },
  { kind: 'atlas', id: 'kidney-left', label: 'Kidney (Atlas Shell)' },
  { kind: 'lab', id: 'cardiac', label: 'Cardiac Cycle (Open Heart)' },
  { kind: 'lab', id: 'breathing', label: 'Breathing Mechanics' },
  { kind: 'lab', id: 'nephron', label: 'Nephron Urine Formation' },
  { kind: 'lab', id: 'sarcomere-detail', label: 'Sarcomere Contraction' },
  { kind: 'lab', id: 'synapse-detail', label: 'Chemical Synapse' },
  { kind: 'lab', id: 'reflex-arc-detail', label: 'Spinal Reflex Arc' },
  { kind: 'lab', id: 'alveolus-exchange', label: 'Alveolar Gas Exchange' },
  { kind: 'lab', id: 'ovary-follicle-detail', label: 'Ovarian Follicle & Ovulation' },
  { kind: 'lab', id: 'seminiferous-detail', label: 'Seminiferous Tubule (TS)' },
  { kind: 'lab', id: 'blastocyst-detail', label: 'Blastocyst & Implantation' },
]

interface Props {
  initialModelId?: string | undefined
  onSelectModel?: (modelId: string) => void
}

export default function TeachingMode({ initialModelId, onSelectModel }: Props) {
  const initialSpec =
    presentationCatalog.find(item => item.id === initialModelId) ?? presentationCatalog[0]!
  const [target, setTarget] = useState<TargetSpec>(initialSpec)
  const [selectedId, setSelectedId] = useState('')
  const [tool, setTool] = useState<'interact' | 'draw' | 'spotlight'>('interact')
  const [penColor, setPenColor] = useState('#ffd166')
  const [textSize, setTextSize] = useState<'normal' | 'large' | 'xl'>('large')
  const [hideChrome, setHideChrome] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [spotlightPos, setSpotlightPos] = useState<{ x: number; y: number } | null>(null)
  const [labStep, setLabStep] = useState(0)
  const [labPlaying, setLabPlaying] = useState(false)
  const [resetTick, setResetTick] = useState(0)

  const shellRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const drawing = useRef(false)

  const atlasPart = target.kind === 'atlas' ? getAtlasPart(target.id) : undefined
  const atlasSubparts = useMemo(
    () => (atlasPart ? anatomyDetail(atlasPart).map((p, i) => ({ ...p, color: subpartColor(i) })) : []),
    [atlasPart],
  )
  const atlasFrame = useMemo(() => detailFrame(atlasSubparts), [atlasSubparts])
  const atlasGrouped = useMemo(() => {
    const map = new Map<string, ColoredSubpart[]>()
    for (const s of atlasSubparts) {
      const parent = getAtlasPart(s.meshId)
      const file = parent ? assetFile(parent) : s.system
      const list = map.get(file) ?? []
      list.push(s)
      map.set(file, list)
    }
    return [...map].map(([file, parts]) => ({ file, parts }))
  }, [atlasSubparts])

  const labTopic = target.kind === 'lab' ? getTopic(target.id) : undefined

  const activeAtlasSubpart = atlasSubparts.find(p => p.id === selectedId)
  const activeLabPart = labTopic?.parts.find(p => p.id === selectedId)

  const captionTitle = activeAtlasSubpart?.name ?? activeLabPart?.name ?? target.label
  const captionText = activeAtlasSubpart
    ? subpartStudy(activeAtlasSubpart).function
    : activeLabPart
      ? activeLabPart.description
      : labTopic
        ? labTopic.summary
        : atlasPart
          ? structureStudy(atlasPart.name, atlasPart.tissue, atlasPart.id).function
          : ''

  const clearCanvas = () => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    ctx?.clearRect(0, 0, c.width, c.height)
  }

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen()
    } else {
      void shellRef.current?.requestFullscreen().catch(() => {})
    }
  }

  useEffect(() => {
    const match = initialModelId
      ? presentationCatalog.find(item => item.id === initialModelId)
      : presentationCatalog[0]
    if (!match) return
    setTarget(match)
    setSelectedId('')
    setLabStep(0)
    setLabPlaying(false)
    clearCanvas()
  }, [initialModelId])

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  useEffect(() => {
    const syncCanvasSize = () => {
      const c = canvasRef.current
      const s = stageRef.current
      if (!c || !s) return
      c.width = s.clientWidth
      c.height = s.clientHeight
    }
    syncCanvasSize()
    window.addEventListener('resize', syncCanvasSize)
    return () => window.removeEventListener('resize', syncCanvasSize)
  }, [hideChrome, isFullscreen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return
      const k = e.key.toLowerCase()
      if (k === 'f') toggleFullscreen()
      else if (k === 'h') setHideChrome(v => !v)
      else if (k === 'a') setTool(t => (t === 'draw' ? 'interact' : 'draw'))
      else if (k === 'c') clearCanvas()
      else if (k === 'r') {
        setSelectedId('')
        setResetTick(n => n + 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const startDraw = (x: number, y: number) => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const rect = c.getBoundingClientRect()
    drawing.current = true
    ctx.beginPath()
    ctx.moveTo(x - rect.left, y - rect.top)
    ctx.strokeStyle = penColor
    ctx.lineWidth = 3.5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }

  const moveDraw = (x: number, y: number) => {
    const c = canvasRef.current
    if (!c || !drawing.current) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const rect = c.getBoundingClientRect()
    ctx.lineTo(x - rect.left, y - rect.top)
    ctx.stroke()
  }

  return (
    <div ref={shellRef} className={'classroom-shell ' + (hideChrome ? 'hide-chrome' : '')}>
      {!hideChrome && (
        <aside className="classroom-side" aria-label="Classroom model list">
          <h3>Teaching Models</h3>
          {presentationCatalog.map(item => (
            <button
              key={item.kind + item.id}
              type="button"
              className={'classroom-item ' + (target.id === item.id && target.kind === item.kind ? 'active' : '')}
              onClick={() => {
                setTarget(item)
                setSelectedId('')
                setLabStep(0)
                setLabPlaying(false)
                clearCanvas()
                onSelectModel?.(item.id)
              }}
            >
              {item.label}
            </button>
          ))}
        </aside>
      )}

      <main className="classroom-main">
        {hideChrome ? (
          <button type="button" className="classroom-show-chrome" onClick={() => setHideChrome(false)}>
            <Eye size={14} /> Show controls (H)
          </button>
        ) : (
          <div className="classroom-toolbar">
            <div className="neet-actions-row">
              <button type="button" className={tool === 'interact' ? 'active' : ''} onClick={() => { setTool('interact'); setSpotlightPos(null) }}>
                <MousePointer2 size={14} /> 3D Interact
              </button>
              <button type="button" className={tool === 'draw' ? 'active' : ''} onClick={() => { setTool('draw'); setSpotlightPos(null) }}>
                <PenTool size={14} /> Annotate (A)
              </button>
              <button type="button" className={tool === 'spotlight' ? 'active' : ''} onClick={() => setTool('spotlight')}>
                <Sparkles size={14} /> Spotlight
              </button>
              {tool === 'draw' && (
                <>
                  {['#ffd166', '#ffffff', '#ff6b72', '#57d9bd'].map(c => (
                    <button
                      key={c}
                      type="button"
                      aria-label={'Pen color ' + c}
                      style={{ background: c, width: 22, height: 22, padding: 0, borderColor: penColor === c ? '#fff' : '#2e556c' }}
                      onClick={() => setPenColor(c)}
                    />
                  ))}
                  <button type="button" onClick={clearCanvas}><Trash2 size={14} /> Clear (C)</button>
                </>
              )}
            </div>

            <div className="neet-actions-row">
              {labTopic && (
                <>
                  <button type="button" onClick={() => setLabPlaying(p => !p)}>
                    {labPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button type="button" onClick={() => setLabStep(s => (s + 1) % labTopic.steps.length)}>
                    Step {labStep + 1}/{labTopic.steps.length}
                  </button>
                </>
              )}
              <select aria-label="Presentation text size" value={textSize} onChange={e => setTextSize(e.target.value as 'normal' | 'large' | 'xl')}>
                <option value="normal">Text: Normal</option>
                <option value="large">Text: Large</option>
                <option value="xl">Text: XL</option>
              </select>
              <button type="button" onClick={() => { setSelectedId(''); setResetTick(n => n + 1) }}>
                <RotateCcw size={14} /> Reset (R)
              </button>
              <button type="button" onClick={() => setHideChrome(true)}>
                <EyeOff size={14} /> Hide UI (H)
              </button>
              <button type="button" onClick={toggleFullscreen}>
                {isFullscreen ? <><Minimize2 size={14} /> Exit</> : <><Maximize2 size={14} /> Fullscreen (F)</>}
              </button>
            </div>
          </div>
        )}

        <div
          ref={stageRef}
          className="classroom-stage"
          onPointerMove={e => {
            if (tool === 'spotlight' && stageRef.current) {
              const r = stageRef.current.getBoundingClientRect()
              setSpotlightPos({ x: e.clientX - r.left, y: e.clientY - r.top })
            }
          }}
          onPointerLeave={() => { if (tool === 'spotlight') setSpotlightPos(null) }}
        >
          {target.kind === 'atlas' && atlasPart ? (
            <Viewer
              camera={[atlasFrame.center[0], atlasFrame.center[1], atlasFrame.center[2] + Math.max(...atlasFrame.size) * 2.7]}
              target={atlasFrame.center}
              frame={atlasFrame}
              revision={resetTick}
              onReset={() => setSelectedId('')}
            >
              {atlasGrouped.map(g => (
                <SegmentedAtlas
                  key={g.file}
                  file={g.file}
                  parts={g.parts}
                  hidden={new Set()}
                  selected={selectedId}
                  dimOthers={Boolean(selectedId)}
                  section={null}
                  sectionFrame={atlasFrame}
                  realistic
                  onSelect={id => setSelectedId(prev => (prev === id ? '' : id))}
                />
              ))}
            </Viewer>
          ) : labTopic ? (
            <LabViewport
              topic={labTopic}
              step={labStep}
              playing={labPlaying}
              speed={1}
              onAdvance={setLabStep}
              selected={selectedId}
              onSelect={id => setSelectedId(prev => (prev === id ? '' : id))}
              practical={false}
              isolated={false}
              zoomed={false}
              onRestore={() => setSelectedId('')}
            />
          ) : null}

          <canvas
            ref={canvasRef}
            className="classroom-overlay-canvas"
            style={{ pointerEvents: tool === 'draw' ? 'auto' : 'none', cursor: tool === 'draw' ? 'crosshair' : 'default' }}
            onPointerDown={e => startDraw(e.clientX, e.clientY)}
            onPointerMove={e => moveDraw(e.clientX, e.clientY)}
            onPointerUp={() => { drawing.current = false }}
            onPointerCancel={() => { drawing.current = false }}
          />
          {tool === 'spotlight' && spotlightPos && (
            <div className="classroom-spotlight" style={{ left: spotlightPos.x, top: spotlightPos.y }} />
          )}
        </div>

        <div className={'classroom-caption size-' + textSize} aria-live="polite">
          <div>
            <strong>{captionTitle}</strong>
            <p style={{ marginTop: 4, color: '#b7d5e2' }}>{captionText}</p>
          </div>
          {selectedId && (
            <button type="button" className="outline-button compact-btn" onClick={() => setSelectedId('')}>
              Clear selection
            </button>
          )}
        </div>
      </main>
    </div>
  )
}

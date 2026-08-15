import { useState, useEffect, useRef } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'
import {
  Cpu,
  Atom,
  Database,
  Target,
  Waves,
  Play,
  SkipForward,
  RotateCcw,
  AlertTriangle,
  Terminal,
  Zap,
  Activity,
  Gauge,
  Info,
} from 'lucide-react'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const DB_OPTIONS = [8, 16, 32, 64, 128]

export default function SearchArena() {
  const [dbSize, setDbSize] = useState(16)
  const [targetIdx, setTargetIdx] = useState(5)
  const [noiseValue, setNoiseValue] = useState(0)
  const [classicalIdx, setClassicalIdx] = useState(-1)
  const [classicalIncursions, setClassicalIncursions] = useState(0)
  const [quantumIterations, setQuantumIterations] = useState(0)
  const [statevector, setStatevector] = useState([])
  const [autoRunning, setAutoRunning] = useState(false)
  const [decoherence, setDecoherence] = useState(false)
  const [decoherenceFlash, setDecoherenceFlash] = useState(false)
  const [logs, setLogs] = useState([])
  const [classicalDone, setClassicalDone] = useState(false)
  const [showOracleTooltip, setShowOracleTooltip] = useState(false)
  const [showDiffusionTooltip, setShowDiffusionTooltip] = useState(false)

  const autoRunRef = useRef(null)
  const decoherenceTimerRef = useRef(null)
  const logCounterRef = useRef(0)
  const classicalIdxRef = useRef(-1)
  const quantumItersRef = useRef(0)
  const decoherenceRef = useRef(false)
  const statevectorRef = useRef([])
  const dbSizeRef = useRef(dbSize)
  const targetIdxRef = useRef(targetIdx)
  const noiseRef = useRef(noiseValue)
  const classicalIncursionsRef = useRef(0)
  const classicalDoneRef = useRef(false)

  useEffect(() => { dbSizeRef.current = dbSize }, [dbSize])
  useEffect(() => { targetIdxRef.current = targetIdx }, [targetIdx])
  useEffect(() => { noiseRef.current = noiseValue }, [noiseValue])
  useEffect(() => { decoherenceRef.current = decoherence }, [decoherence])
  useEffect(() => { classicalIdxRef.current = classicalIdx }, [classicalIdx])
  useEffect(() => { quantumItersRef.current = quantumIterations }, [quantumIterations])
  useEffect(() => { statevectorRef.current = statevector }, [statevector])
  useEffect(() => { classicalIncursionsRef.current = classicalIncursions }, [classicalIncursions])
  useEffect(() => { classicalDoneRef.current = classicalDone }, [classicalDone])

  const addLog = (entry) => {
    const ts = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    setLogs((prev) => [
      ...prev.slice(-99),
      { id: logCounterRef.current++, ts, entry },
    ])
  }

  const initializeStatevector = (n) => {
    const amp = 1 / Math.sqrt(n)
    return Array.from({ length: n }, () => amp)
  }

  useEffect(() => {
    const n = dbSize
    const sv = initializeStatevector(n)
    setStatevector(sv)
    setClassicalIdx(-1)
    setClassicalIncursions(0)
    setQuantumIterations(0)
    setDecoherence(false)
    setAutoRunning(false)
    setClassicalDone(false)
    setLogs([])
    logCounterRef.current = 0
    addLog(`[SYSTEM] Arena initialized. Database: ${n} entries · Target: Index ${targetIdx} · Noise: ${noiseValue}%`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dbSize])

  useEffect(() => {
    if (targetIdx >= dbSize) setTargetIdx(0)
  }, [dbSize, targetIdx])

  useEffect(() => {
    if (decoherence) {
      decoherenceTimerRef.current = setInterval(() => {
        setDecoherenceFlash((f) => !f)
      }, 350)
    } else {
      setDecoherenceFlash(false)
      if (decoherenceTimerRef.current) {
        clearInterval(decoherenceTimerRef.current)
        decoherenceTimerRef.current = null
      }
    }
    return () => {
      if (decoherenceTimerRef.current) clearInterval(decoherenceTimerRef.current)
    }
  }, [decoherence])

  const stepClassical = () => {
    if (classicalDoneRef.current) return
    const cur = classicalIdxRef.current
    const next = cur + 1
    const n = dbSizeRef.current
    const tgt = targetIdxRef.current
    const clampedNext = Math.min(next, n - 1)
    setClassicalIdx(clampedNext)
    setClassicalIncursions((c) => c + 1)
    classicalIdxRef.current = clampedNext
    classicalIncursionsRef.current += 1
    if (clampedNext === tgt) {
      setClassicalDone(true)
      classicalDoneRef.current = true
      addLog(`[BENCHMARK] Target localized classically at Index ${tgt}. Verification status: OK.`)
      addLog(`[CLASSICAL] Total operations: ${classicalIncursionsRef.current} · Theoretical avg: ${n / 2}`)
    }
  }

  const groverMaxIters = (n) => Math.max(1, Math.floor((Math.PI / 4) * Math.sqrt(n)))

  const stepQuantum = () => {
    const n = dbSizeRef.current
    const tgt = targetIdxRef.current
    const noise = noiseRef.current
    let sv = [...statevectorRef.current]

    if (decoherenceRef.current) {
      addLog('[QUANTUM] Skipping iteration — wavefunction collapsed. Reset arena to retry.')
      return false
    }

    const maxR = groverMaxIters(n)
    if (quantumItersRef.current >= maxR) {
      addLog(`[GROVER] Step ceiling hit (R_max = ⌊π/4·√N⌋ = ${maxR}). Reset arena to re-run from equal superposition.`)
      return false
    }

    sv[tgt] = -sv[tgt]
    addLog(`[GROVER] Oracle phase-flip applied on |${tgt}⟩.`)

    if (noise > 0) {
      const baseAmp = 1 / Math.sqrt(n)
      for (let i = 0; i < n; i++) {
        sv[i] += (Math.random() - 0.5) * (noise / 100) * baseAmp
      }
      addLog(`[QPU] Phase noise injected at ${noise}% strength.`)
    }

    const mean = sv.reduce((a, b) => a + b, 0) / n
    for (let i = 0; i < n; i++) {
      sv[i] = 2 * mean - sv[i]
    }
    addLog('[GROVER] Diffusion operator: inversion-about-mean executed.')

    const norm = Math.sqrt(sv.reduce((acc, amp) => acc + Math.abs(amp) ** 2, 0))
    if (norm > 0 && Number.isFinite(norm)) {
      sv = sv.map((v) => v / norm)
    } else {
      sv = initializeStatevector(n)
      addLog('[QPU] WARNING: norm underflow — reinitialised to uniform superposition.')
    }
    addLog('[QPU] Statevector renormalized to unit L2 norm (Σ |αᵢ|² = 1).')

    const newIters = quantumItersRef.current + 1
    setQuantumIterations(newIters)
    quantumItersRef.current = newIters
    setStatevector(sv)
    statevectorRef.current = sv

    if (noise > 40 && newIters >= 2 && !decoherenceRef.current) {
      setDecoherence(true)
      decoherenceRef.current = true
      const scrambled = Array.from({ length: n }, () => (Math.random() - 0.5) * 2)
      const scNorm = Math.sqrt(scrambled.reduce((acc, v) => acc + Math.abs(v) ** 2, 0)) || 1
      const scrambledNorm = scrambled.map((v) => v / scNorm)
      setStatevector(scrambledNorm)
      statevectorRef.current = scrambledNorm
      addLog('[BENCHMARK EXCEPTION] Decoherence threshold exceeded.')
      addLog('[FATAL] Environmental interference collapsed the quantum register.')
      if (autoRunRef.current) {
        clearInterval(autoRunRef.current)
        autoRunRef.current = null
        setAutoRunning(false)
        addLog('[SYSTEM] Auto-run halted cleanly due to decoherence fail-state.')
      }
      return false
    }

    return true
  }

  const doStepIteration = () => {
    stepClassical()
    stepQuantum()
  }

  const toggleAutoRun = () => {
    if (autoRunning) {
      if (autoRunRef.current) {
        clearInterval(autoRunRef.current)
        autoRunRef.current = null
      }
      setAutoRunning(false)
      addLog('[SYSTEM] Auto-run halted by user.')
    } else {
      setAutoRunning(true)
      addLog('[SYSTEM] Auto-run engaged. 1s iteration interval.')
      autoRunRef.current = setInterval(() => {
        const maxR = groverMaxIters(dbSizeRef.current)
        const quantumDone = decoherenceRef.current || quantumItersRef.current >= maxR
        const bothDone = classicalDoneRef.current && quantumDone
        if (bothDone) {
          if (autoRunRef.current) {
            clearInterval(autoRunRef.current)
            autoRunRef.current = null
          }
          setAutoRunning(false)
          addLog('[SYSTEM] Auto-run complete — all engines finished.')
          return
        }
        if (!classicalDoneRef.current) stepClassical()
        if (!quantumDone) stepQuantum()
      }, 1000)
    }
  }

  const resetArena = () => {
    if (autoRunRef.current) {
      clearInterval(autoRunRef.current)
      autoRunRef.current = null
    }
    setAutoRunning(false)
    const n = dbSize
    const sv = initializeStatevector(n)
    setStatevector(sv)
    setClassicalIdx(-1)
    setClassicalIncursions(0)
    setQuantumIterations(0)
    setDecoherence(false)
    setClassicalDone(false)
    classicalIdxRef.current = -1
    quantumItersRef.current = 0
    decoherenceRef.current = false
    statevectorRef.current = sv
    classicalIncursionsRef.current = 0
    classicalDoneRef.current = false
    setLogs([])
    logCounterRef.current = 0
    addLog(`[SYSTEM] Arena reset. Database: ${n} entries · Target: Index ${targetIdx} · Noise: ${noiseValue}%`)
  }

  useEffect(() => {
    return () => {
      if (autoRunRef.current) clearInterval(autoRunRef.current)
      if (decoherenceTimerRef.current) clearInterval(decoherenceTimerRef.current)
    }
  }, [])

  const maxAmp = statevector.length > 0 ? Math.max(...statevector.map((v) => Math.abs(v))) : 1

  const chartData = {
    labels: statevector.map((_, i) => `|${i}⟩`),
    datasets: [
      {
        label: 'Amplitude',
        data: statevector,
        backgroundColor: statevector.map((v, i) => {
          const absV = Math.abs(v)
          const intensity = Math.min(absV / (maxAmp || 1), 1)
          if (i === targetIdx) {
            return decoherence
              ? `rgba(239, 68, 68, ${0.4 + 0.5 * intensity})`
              : `rgba(16, 185, 129, ${0.4 + 0.5 * intensity})`
          }
          return v < 0
            ? `rgba(255, 0, 127, ${0.35 + 0.35 * intensity})`
            : `rgba(0, 240, 255, ${0.35 + 0.35 * intensity})`
        }),
        borderColor: statevector.map((v, i) => {
          if (i === targetIdx) {
            return decoherence ? '#ef4444' : '#10b981'
          }
          return v < 0 ? '#ff007f' : '#00f0ff'
        }),
        borderWidth: 1.5,
        borderRadius: 3,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 400, easing: 'easeOutCubic' },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(2, 6, 23, 0.95)',
        borderColor: 'rgba(0, 240, 255, 0.4)',
        borderWidth: 1,
        titleColor: '#e2e8f0',
        bodyColor: '#00f0ff',
        titleFont: { family: 'monospace' },
        bodyFont: { family: 'monospace' },
        callbacks: {
          label: (ctx) => `  α = ${ctx.parsed.y.toFixed(6)}`,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#64748b',
          font: { family: 'monospace', size: 10 },
          maxRotation: dbSize > 32 ? 90 : 45,
          minRotation: dbSize > 32 ? 90 : 0,
        },
        grid: { color: 'rgba(51, 65, 85, 0.3)', drawBorder: false },
        border: { color: 'rgba(51, 65, 85, 0.6)' },
      },
      y: {
        min: -maxAmp * 1.25,
        max: maxAmp * 1.25,
        ticks: {
          color: '#64748b',
          font: { family: 'monospace', size: 10 },
          callback: (v) => v.toFixed(2),
        },
        grid: { color: 'rgba(51, 65, 85, 0.3)', drawBorder: false },
        border: { color: 'rgba(51, 65, 85, 0.6)' },
      },
    },
  }

  const gridCols =
    dbSize <= 8 ? 'grid-cols-4'
    : dbSize <= 16 ? 'grid-cols-4 md:grid-cols-4'
    : dbSize <= 32 ? 'grid-cols-4 md:grid-cols-8'
    : dbSize <= 64 ? 'grid-cols-8 md:grid-cols-8'
    : 'grid-cols-8 md:grid-cols-16'

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, rgba(255,0,127,0.18), rgba(0,240,255,0.18))',
                border: '1px solid rgba(255,0,127,0.35)',
                boxShadow: '0 0 25px rgba(255,0,127,0.2)',
              }}
            >
              <Zap className="w-5 h-5" style={{ color: '#ff007f', filter: 'drop-shadow(0 0 6px rgba(255,0,127,0.8))' }} />
            </div>
            <div>
              <div className="text-lg md:text-xl font-bold tracking-wide">
                <span className="neon-pink-text">GROVER</span>
                <span className="text-slate-400 mx-2">·</span>
                <span className="neon-cyan-text">SEARCH ARENA</span>
              </div>
              <div className="text-[11px] text-slate-500 tracking-widest uppercase">Classical Linear Scan vs Quantum Amplitude Amplification</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-400">ENGINES</span>
            <span className="text-emerald-400 font-mono">ONLINE</span>
          </div>
        </div>

        <div className="card-panel p-4 md:p-5" style={{
          background: 'linear-gradient(135deg, rgba(30,41,59,0.7), rgba(15,23,42,0.8))',
          borderImage: 'linear-gradient(135deg, rgba(0,240,255,0.3), rgba(255,0,127,0.3), rgba(16,185,129,0.3)) 1',
        }}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3 space-y-2">
              <label className="flex items-center gap-2 text-[11px] text-slate-400 uppercase tracking-wider">
                <Database className="w-3.5 h-3.5" style={{ color: '#00f0ff' }} />
                Database Size N
              </label>
              <select
                value={dbSize}
                onChange={(e) => setDbSize(Number(e.target.value))}
                className="input-neon font-mono text-sm"
              >
                {DB_OPTIONS.map((n) => (
                  <option key={n} value={n} className="bg-slate-900">
                    N = {n}  (2^{Math.log2(n)})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 space-y-2">
              <label className="flex items-center gap-2 text-[11px] text-slate-400 uppercase tracking-wider">
                <Target className="w-3.5 h-3.5" style={{ color: '#ff007f' }} />
                Target Index
              </label>
              <select
                value={targetIdx}
                onChange={(e) => setTargetIdx(Number(e.target.value))}
                className="input-neon font-mono text-sm"
              >
                {Array.from({ length: dbSize }, (_, i) => (
                  <option key={i} value={i} className="bg-slate-900">
                    |{i}⟩  Index {i}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 space-y-2">
              <label className="flex items-center gap-2 text-[11px] text-slate-400 uppercase tracking-wider">
                <Waves className="w-3.5 h-3.5" style={{ color: noiseValue > 40 ? '#ef4444' : '#00f0ff' }} />
                QPU Phase Noise
                <span className={`ml-auto font-mono text-xs ${noiseValue > 40 ? 'text-red-400' : 'neon-cyan-text'}`}>
                  {noiseValue}%
                </span>
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={noiseValue}
                onChange={(e) => setNoiseValue(Number(e.target.value))}
                className={`slider-neon ${noiseValue > 40 ? 'slider-neon-pink' : ''}`}
              />
              <div className="flex justify-between text-[9px] text-slate-600 font-mono">
                <span>0% IDEAL</span>
                <span style={{ color: 'rgba(239,68,68,0.7)' }}>40% THRESH</span>
                <span>100% MAX</span>
              </div>
            </div>

            <div className="md:col-span-3 flex flex-col sm:flex-row md:flex-col xl:flex-row gap-2">
              <button
                onClick={doStepIteration}
                disabled={autoRunning}
                className="btn-neon-cyan flex-1 flex items-center justify-center gap-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none"
              >
                <SkipForward className="w-4 h-4" />
                Step Iteration
              </button>
              <button
                onClick={toggleAutoRun}
                className={`${autoRunning ? 'btn-neon-pink' : 'btn-neon-emerald'} flex-1 flex items-center justify-center gap-2 text-sm`}
              >
                <Play className={`w-4 h-4 ${autoRunning ? 'animate-pulse' : ''}`} />
                {autoRunning ? 'Stop Auto' : 'Auto Run'}
              </button>
              <button
                onClick={resetArena}
                className="btn-neon-pink flex-1 flex items-center justify-center gap-2 text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Arena
              </button>
            </div>
          </div>
        </div>
      </div>

      {decoherence && (
        <div
          className="card-panel p-4 flex items-center gap-4 transition-all duration-300"
          style={{
            borderColor: decoherenceFlash ? 'rgba(239,68,68,0.9)' : 'rgba(239,68,68,0.4)',
            background: decoherenceFlash
              ? 'linear-gradient(90deg, rgba(239,68,68,0.25), rgba(239,68,68,0.08))'
              : 'linear-gradient(90deg, rgba(239,68,68,0.12), rgba(239,68,68,0.04))',
            boxShadow: decoherenceFlash
              ? '0 0 40px rgba(239,68,68,0.35), inset 0 0 30px rgba(239,68,68,0.1)'
              : '0 0 20px rgba(239,68,68,0.15)',
          }}
        >
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all"
            style={{
              background: decoherenceFlash ? 'rgba(239,68,68,0.3)' : 'rgba(239,68,68,0.15)',
              border: `1px solid ${decoherenceFlash ? '#ef4444' : 'rgba(239,68,68,0.5)'}`,
              transform: decoherenceFlash ? 'scale(1.1)' : 'scale(1)',
            }}
          >
            <AlertTriangle
              className="w-6 h-6"
              style={{ color: '#ef4444', filter: 'drop-shadow(0 0 8px rgba(239,68,68,0.9))' }}
            />
          </div>
          <div className="flex-1">
            <div
              className="font-bold tracking-wider font-mono text-sm md:text-base transition-all"
              style={{
                color: decoherenceFlash ? '#fca5a5' : '#ef4444',
                textShadow: decoherenceFlash
                  ? '0 0 18px rgba(239,68,68,0.9), 0 0 30px rgba(239,68,68,0.5)'
                  : '0 0 10px rgba(239,68,68,0.6)',
              }}
            >
              ⚠ WARNING: ENVIRONMENTAL DECOHERENCE DETECTED.
            </div>
            <div className="text-xs text-red-300/80 mt-1 font-mono">
              wave-function collapsed into error state! Quantum register corrupted beyond recovery.
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card-panel p-5 flex flex-col gap-4" style={{
          background: 'linear-gradient(160deg, rgba(15,23,42,0.9), rgba(30,27,75,0.5) 60%, rgba(15,23,42,0.95))',
          borderColor: 'rgba(255,0,127,0.25)',
          boxShadow: '0 0 30px rgba(255,0,127,0.06), inset 0 0 40px rgba(255,0,127,0.03)',
        }}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,0,127,0.2), rgba(255,0,127,0.05))',
                  border: '1px solid rgba(255,0,127,0.45)',
                }}
              >
                <Cpu className="w-5 h-5" style={{ color: '#ff007f', filter: 'drop-shadow(0 0 6px rgba(255,0,127,0.7))' }} />
              </div>
              <div>
                <div className="text-sm font-bold neon-pink-text tracking-wider">CLASSICAL CPU ENGINE</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-[0.2em]">Linear Scan · O(N) Complexity</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono">
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#ff007f', boxShadow: '0 0 8px #ff007f' }} />
              <span className="text-pink-400">ACTIVE</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900/60 rounded-lg p-3 border border-slate-800">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Activity className="w-3 h-3" />
                Total Array Incursions
              </div>
              <div className="font-mono text-xl neon-pink-text tabular-nums">
                {classicalIncursions}
                <span className="text-xs text-slate-500 ml-2 font-sans normal-nums">/ {dbSize} max</span>
              </div>
            </div>
            <div className="bg-slate-900/60 rounded-lg p-3 border border-slate-800">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Gauge className="w-3 h-3" />
                Average-Case Metric
              </div>
              <div className="font-mono text-xl text-slate-200 tabular-nums">
                N/2 = <span className="neon-cyan-text">{(dbSize / 2).toFixed(1)}</span>
                <span className="text-xs text-slate-500 ml-2 font-sans normal-nums">complexity</span>
              </div>
            </div>
          </div>

          <div
            className="rounded-xl p-3 md:p-4 border"
            style={{
              background: 'radial-gradient(ellipse at top, rgba(255,0,127,0.06), transparent 70%), rgba(2,6,23,0.6)',
              borderColor: 'rgba(255,0,127,0.18)',
            }}
          >
            <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-3 font-mono">
              Memory Bus · Index Grid ({dbSize} cells)
            </div>
            <div className={`grid ${gridCols} gap-2`}>
              {Array.from({ length: dbSize }, (_, i) => {
                const isTarget = i === targetIdx
                const isCurrent = i === classicalIdx
                const isPassed = i < classicalIdx
                const isFound = isTarget && isCurrent
                return (
                  <div
                    key={i}
                    className="relative aspect-square rounded-lg flex items-center justify-center font-mono text-[10px] md:text-xs transition-all duration-300"
                    style={{
                      background: isFound
                        ? 'linear-gradient(135deg, rgba(16,185,129,0.4), rgba(16,185,129,0.15))'
                        : isCurrent
                        ? 'linear-gradient(135deg, rgba(255,0,127,0.3), rgba(255,0,127,0.1))'
                        : isPassed
                        ? 'rgba(255,0,127,0.07)'
                        : isTarget
                        ? 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(16,185,129,0.04))'
                        : 'rgba(30,41,59,0.5)',
                      border: isFound
                        ? '1.5px solid rgba(16,185,129,0.9)'
                        : isCurrent
                        ? '1.5px solid rgba(255,0,127,0.9)'
                        : isPassed
                        ? '1px solid rgba(255,0,127,0.3)'
                        : isTarget
                        ? '1.5px dashed rgba(16,185,129,0.6)'
                        : '1px solid rgba(51,65,85,0.6)',
                      boxShadow: isFound
                        ? '0 0 22px rgba(16,185,129,0.55), inset 0 0 15px rgba(16,185,129,0.25)'
                        : isCurrent
                        ? '0 0 18px rgba(255,0,127,0.55), inset 0 0 12px rgba(255,0,127,0.2)'
                        : 'none',
                      color: isFound
                        ? '#6ee7b7'
                        : isCurrent
                        ? '#ffb3d9'
                        : isPassed
                        ? '#ff007f'
                        : isTarget
                        ? '#10b981'
                        : '#64748b',
                    }}
                  >
                    {isCurrent && (
                      <div
                        className="absolute -top-1 left-1/2 -translate-x-1/2 w-0 h-0 z-10"
                        style={{
                          borderLeft: '5px solid transparent',
                          borderRight: '5px solid transparent',
                          borderTop: '6px solid #ff007f',
                          filter: 'drop-shadow(0 0 6px rgba(255,0,127,1))',
                        }}
                      />
                    )}
                    <span className={isCurrent ? 'font-bold' : ''}>{i}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs bg-slate-900/50 rounded-lg px-3 py-2 border border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ background: '#ff007f', boxShadow: '0 0 6px #ff007f' }} />
              <span className="text-slate-400 font-mono">
                Pointer: <span className="neon-pink-text">Index {classicalIdx < 0 ? '—' : classicalIdx}</span>
              </span>
            </div>
            <div className="font-mono text-slate-500">
              {classicalDone
                ? <span className="text-emerald-400">✓ TARGET LOCKED</span>
                : classicalIdx < 0
                ? 'AWAITING START'
                : `SCANNING…  ${((classicalIdx + 1) / dbSize * 100).toFixed(0)}%`}
            </div>
          </div>
        </div>

        <div className="card-panel p-5 flex flex-col gap-4" style={{
          background: 'linear-gradient(160deg, rgba(15,23,42,0.9), rgba(8,47,73,0.45) 60%, rgba(15,23,42,0.95))',
          borderColor: 'rgba(0,240,255,0.25)',
          boxShadow: '0 0 30px rgba(0,240,255,0.06), inset 0 0 40px rgba(0,240,255,0.03)',
        }}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, rgba(0,240,255,0.2), rgba(0,240,255,0.05))',
                  border: '1px solid rgba(0,240,255,0.45)',
                }}
              >
                <Atom
                  className={`w-5 h-5 ${autoRunning ? 'animate-spin' : ''}`}
                  style={{
                    color: decoherence ? '#ef4444' : '#00f0ff',
                    filter: `drop-shadow(0 0 6px ${decoherence ? 'rgba(239,68,68,0.7)' : 'rgba(0,240,255,0.7)'})`,
                    animationDuration: '3s',
                  }}
                />
              </div>
              <div>
                <div className={`text-sm font-bold tracking-wider ${decoherence ? 'text-red-400' : 'neon-cyan-text'}`}>
                  QUANTUM QPU SIMULATOR
                </div>
                <div className="text-[10px] text-slate-500 uppercase tracking-[0.2em]">
                  Grover Iterate · O(√N) Oracle Calls
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono">
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  background: decoherence ? '#ef4444' : autoRunning ? '#10b981' : '#00f0ff',
                  boxShadow: `0 0 8px ${decoherence ? '#ef4444' : autoRunning ? '#10b981' : '#00f0ff'}`,
                  animation: decoherence ? 'none' : 'pulse 1.5s infinite',
                }}
              />
              <span className={decoherence ? 'text-red-400' : autoRunning ? 'text-emerald-400' : 'text-cyan-400'}>
                {decoherence ? 'COLLAPSED' : autoRunning ? 'ITERATING' : 'IDLE'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-900/60 rounded-lg p-3 border border-slate-800">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <SkipForward className="w-3 h-3" />
                Grover Iters
              </div>
              <div className="font-mono text-xl neon-cyan-text tabular-nums">
                {quantumIterations}
                <span className="text-xs text-slate-500 ml-1 font-sans normal-nums">/ ⌊π/4·√N⌋={groverMaxIters(dbSize)}</span>
              </div>
            </div>
            <div className="bg-slate-900/60 rounded-lg p-3 border border-slate-800">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Target Amp</div>
              <div className="font-mono text-lg text-emerald-400 tabular-nums break-all">
                {statevector[targetIdx] !== undefined ? statevector[targetIdx].toFixed(5) : '—'}
              </div>
            </div>
            <div className="bg-slate-900/60 rounded-lg p-3 border border-slate-800">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Waves className="w-3 h-3" />
                Noise Level
              </div>
              <div className={`font-mono text-xl tabular-nums ${noiseValue > 40 ? 'text-red-400' : 'neon-pink-text'}`}>
                {noiseValue}%
                <span className={`text-xs ml-1 font-sans normal-nums ${noiseValue > 40 ? 'text-red-300' : 'text-slate-500'}`}>
                  {noiseValue > 40 ? 'UNSTABLE' : 'SAFE'}
                </span>
              </div>
            </div>
          </div>

          <div
            className="rounded-xl p-3 md:p-4 border flex-1 min-h-[280px]"
            style={{
              background: 'radial-gradient(ellipse at top, rgba(0,240,255,0.05), transparent 70%), rgba(2,6,23,0.7)',
              borderColor: decoherence ? 'rgba(239,68,68,0.35)' : 'rgba(0,240,255,0.18)',
              boxShadow: decoherence
                ? 'inset 0 0 30px rgba(239,68,68,0.08)'
                : 'inset 0 0 30px rgba(0,240,255,0.04)',
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                Statevector · |ψ⟩ = Σ αᵢ |i⟩
              </div>
              <div className="flex items-center gap-3 text-[10px] font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded" style={{ background: 'rgba(0,240,255,0.5)', border: '1px solid #00f0ff' }} />
                  <span className="text-slate-500">+Amp</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded" style={{ background: 'rgba(255,0,127,0.5)', border: '1px solid #ff007f' }} />
                  <span className="text-slate-500">−Amp</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded" style={{ background: 'rgba(16,185,129,0.5)', border: `1px solid ${decoherence ? '#ef4444' : '#10b981'}` }} />
                  <span className="text-slate-500">Target</span>
                </span>
              </div>
            </div>
            <div className="h-[230px] md:h-[260px]">
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs bg-slate-900/50 rounded-lg px-3 py-2 border border-slate-800 font-mono">
            <div className="relative inline-block">
              <span className="text-slate-500">
                Step:{' '}
                <span className="neon-cyan-text">
                  Oracle
                  <button
                    className="inline-flex items-center ml-1 align-middle"
                    onMouseEnter={() => setShowOracleTooltip(true)}
                    onMouseLeave={() => setShowOracleTooltip(false)}
                  >
                    <Info
                      className="w-3 h-3"
                      style={{ color: '#00f0ff', filter: 'drop-shadow(0 0 4px rgba(0,240,255,0.6))' }}
                    />
                  </button>
                  {' → Noise → '}
                  Diffusion
                  <button
                    className="inline-flex items-center ml-1 align-middle"
                    onMouseEnter={() => setShowDiffusionTooltip(true)}
                    onMouseLeave={() => setShowDiffusionTooltip(false)}
                  >
                    <Info
                      className="w-3 h-3"
                      style={{ color: '#ff007f', filter: 'drop-shadow(0 0 4px rgba(255,0,127,0.6))' }}
                    />
                  </button>
                  {' → Renorm'}
                </span>
              </span>

              <div
                className={`absolute z-50 w-[min(28rem,92vw)] rounded-xl card-panel p-3.5 md:p-4 backdrop-blur transition-all duration-150 break-words ${
                  showOracleTooltip ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
                }`}
                style={{
                  bottom: 'calc(100% + 10px)',
                  left: 0,
                  borderColor: 'rgba(0,240,255,0.45)',
                  background: 'linear-gradient(145deg, rgba(2,6,23,0.96), rgba(8,47,73,0.85))',
                  boxShadow: '0 0 30px rgba(0,240,255,0.2), inset 0 0 20px rgba(0,240,255,0.04)',
                }}
              >
                <div
                  className="text-sm font-bold tracking-widest uppercase mb-3"
                  style={{
                    color: '#00f0ff',
                    textShadow: '0 0 8px rgba(0,240,255,0.5)',
                  }}
                >
                  Oracle Operator Uω
                </div>
                <div className="text-slate-300 text-xs leading-relaxed space-y-3">
                  <p className="text-slate-200">
                    Oracle operator
                    <span className="inline-block mx-1 px-1.5 py-0.5 rounded bg-slate-800/70 border border-cyan-500/30 font-mono text-[11px] text-cyan-300">
                      U<sub>ω</sub>|x⟩ = (−1)<sup>f(x)</sup>|x⟩
                    </span>
                    flips the phase of the target element:
                  </p>
                  <div className="px-3 py-2 rounded-lg border border-cyan-500/25 bg-cyan-950/30 font-mono text-[12px] text-center text-cyan-200">
                    a<sub>target</sub> ← −a<sub>target</sub>
                  </div>
                  <p className="text-slate-400">
                    by rotating the target state vector's amplitude by <span className="text-cyan-300 font-mono">π</span> radians.
                    Geometrically this is a reflection that inverts the sign of the marked amplitude while preserving its magnitude — the essential "marking" step that distinguishes the solution before diffusion in the Grover iterate.
                  </p>
                </div>
              </div>

              <div
                className={`absolute z-50 w-[min(28rem,92vw)] rounded-xl card-panel p-3.5 md:p-4 backdrop-blur transition-all duration-150 break-words ${
                  showDiffusionTooltip ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
                }`}
                style={{
                  bottom: 'calc(100% + 10px)',
                  right: 0,
                  borderColor: 'rgba(255,0,127,0.45)',
                  background: 'linear-gradient(145deg, rgba(2,6,23,0.96), rgba(88,28,135,0.55))',
                  boxShadow: '0 0 30px rgba(255,0,127,0.2), inset 0 0 20px rgba(255,0,127,0.04)',
                }}
              >
                <div
                  className="text-sm font-bold tracking-widest uppercase mb-3"
                  style={{
                    color: '#ff007f',
                    textShadow: '0 0 8px rgba(255,0,127,0.5)',
                  }}
                >
                  Diffusion Operator D = 2|ψ⟩⟨ψ| − I
                </div>
                <div className="text-slate-300 text-xs leading-relaxed space-y-3">
                  <p className="text-slate-200">
                    Diffusion operator performs a reflection about the average amplitude <span className="text-pink-300 font-mono">μ</span>:
                  </p>
                  <div className="px-3 py-2 rounded-lg border border-pink-500/25 bg-pink-950/30 font-mono text-[12px] text-center text-pink-200">
                    a<sub>i</sub> ← 2μ − a<sub>i</sub>
                  </div>
                  <p className="text-slate-400">
                    Mathematically, this acts as:
                  </p>
                  <div className="px-3 py-2 rounded-lg border border-pink-500/25 bg-slate-900/60 font-mono text-[11px] text-center text-pink-300">
                    D<sub>ij</sub> = (2 / N) − δ<sub>ij</sub>
                  </div>
                  <p className="text-slate-400">
                    systematically suppressing non-target states while boosting the marked state's amplitude. After reflection, amplitudes below μ flip upward (boosting the already-negative oracle-marked target) and amplitudes above μ flip downward.
                  </p>
                </div>
              </div>
            </div>
            <span className="text-slate-500">
              Register: <span className={decoherence ? 'text-red-400' : 'text-emerald-400'}>
                {decoherence ? 'CORRUPTED' : `${dbSize}-Qubit Superposition`}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div className="card-panel overflow-hidden" style={{
        background: 'linear-gradient(180deg, #020617 0%, #020617 30%, #020617 100%)',
        borderColor: 'rgba(51,65,85,0.7)',
      }}>
        <div
          className="flex items-center justify-between px-4 py-3 border-b"
          style={{
            background: 'linear-gradient(90deg, rgba(51,65,85,0.35), rgba(30,41,59,0.2))',
            borderColor: 'rgba(51,65,85,0.5)',
          }}
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full" style={{ background: '#ef4444', boxShadow: '0 0 6px rgba(239,68,68,0.6)' }} />
              <span className="w-3 h-3 rounded-full" style={{ background: '#f59e0b', boxShadow: '0 0 6px rgba(245,158,11,0.6)' }} />
              <span className="w-3 h-3 rounded-full" style={{ background: '#10b981', boxShadow: '0 0 6px rgba(16,185,129,0.6)' }} />
            </div>
            <Terminal className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-mono text-slate-300 tracking-wide">
              ledger://benchmark-console · DAA·GROVER·v2.4
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span className="text-slate-500">
              QUANTUM_STEPS=<span className={quantumIterations > 0 ? 'neon-cyan-text' : 'text-slate-600'}>{quantumIterations}</span>
            </span>
            <span className="text-slate-500">
              CLASSICAL_OPS=<span className={classicalIncursions > 0 ? 'neon-pink-text' : 'text-slate-600'}>{classicalIncursions}</span>
            </span>
            {classicalIncursions > 0 && quantumIterations > 0 && (
              <span className="text-slate-500">
                SPEEDUP=<span className="neon-emerald-text">{classicalIncursions / Math.max(quantumIterations, 1) > 0
                  ? `${(classicalIncursions / Math.max(quantumIterations, 1)).toFixed(1)}×`
                  : '—'}</span>
              </span>
            )}
            <span className="text-slate-600 text-[10px]">
              [{logs.length} entries]
            </span>
          </div>
        </div>

        <div
          className="h-[260px] overflow-y-auto scrollbar-thin px-4 py-3 font-mono text-[12px] leading-relaxed"
          style={{
            background:
              'repeating-linear-gradient(0deg, rgba(0,0,0,0.15) 0px, rgba(0,0,0,0.15) 1px, transparent 1px, transparent 2px), #020617',
            fontFamily: "'SF Mono', 'Menlo', 'Consolas', monospace",
          }}
        >
          {logs.length === 0 ? (
            <div className="text-slate-600 italic py-8 text-center">
              ═══ ledger awaiting system events ═══
            </div>
          ) : (
            logs.map(({ id, ts, entry }) => {
              const isError = entry.includes('EXCEPTION') || entry.includes('FATAL') || entry.includes('Decoherence') || entry.includes('collapsed') || entry.includes('CORRUPTED')
              const isSuccess = entry.includes('OK') || entry.includes('Target localized') || entry.includes('✓')
              const isQuantum = entry.startsWith('[GROVER]') || entry.startsWith('[QPU]') || entry.startsWith('[QUANTUM]')
              const isClassical = entry.startsWith('[CLASSICAL]')
              const isSystem = entry.startsWith('[SYSTEM]')
              return (
                <div key={id} className="flex gap-3 py-0.5 whitespace-pre-wrap break-all">
                  <span className="text-slate-600 shrink-0 select-none">{ts}</span>
                  <span className="text-slate-700 shrink-0 select-none">│</span>
                  <span
                    style={{
                      color: isError
                        ? '#fca5a5'
                        : isSuccess
                        ? '#6ee7b7'
                        : isQuantum
                        ? '#67e8f9'
                        : isClassical
                        ? '#f9a8d4'
                        : isSystem
                        ? '#fbbf24'
                        : '#cbd5e1',
                      textShadow: isError
                        ? '0 0 6px rgba(252,165,165,0.3)'
                        : isSuccess
                        ? '0 0 5px rgba(110,231,183,0.25)'
                        : isQuantum
                        ? '0 0 5px rgba(103,232,249,0.2)'
                        : isClassical
                        ? '0 0 5px rgba(249,168,212,0.2)'
                        : 'none',
                    }}
                  >
                    {entry}
                  </span>
                </div>
              )
            })
          )}
          <div className="flex gap-3 pt-1 text-slate-500">
            <span className="shrink-0 select-none opacity-0">00:00:00</span>
            <span className="shrink-0 select-none">│</span>
            <span className="flex items-center gap-1">
              <span className="text-cyan-400">root@arena</span>
              <span className="text-slate-600">:</span>
              <span className="text-slate-400">~</span>
              <span className="text-slate-600">$</span>
              <span
                className="inline-block w-2 h-4 align-middle ml-1 animate-pulse"
                style={{ background: '#00f0ff', boxShadow: '0 0 6px rgba(0,240,255,0.8)' }}
              />
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

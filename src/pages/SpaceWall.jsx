import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { Cpu, Database, Zap, Unlink, Link2, AlertTriangle, Activity, Server, Atom, Sparkles } from 'lucide-react'

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) bytes = 0
  if (bytes < 1024) {
    return (Math.round(bytes * 100) / 100).toString() + ' B'
  }
  const units = ['KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB']
  let unitIndex = -1
  let val = bytes
  while (val >= 1024 && unitIndex < units.length - 1) {
    val /= 1024
    unitIndex++
  }
  return val.toFixed(2) + ' ' + units[unitIndex]
}

function computeExactBytes(qubits) {
  const n = BigInt(qubits)
  const bytesBI = (1n << n) * 16n
  const bytesNum = Number(bytesBI)
  if (Number.isFinite(bytesNum) && bytesNum <= Number.MAX_SAFE_INTEGER) {
    return { bytes: bytesNum, bytesBI, exact: true }
  }
  const approx = Math.pow(2, qubits) * 16
  return { bytes: approx, bytesBI, exact: false }
}

function getTier(n) {
  if (n <= 20) {
    return {
      level: 0,
      label: 'Smartphone Tier (KB/MB)',
      color: '#00f0ff',
      glowColor: 'rgba(0, 240, 255, 0.6)',
      bgGradient: 'linear-gradient(135deg, rgba(0,240,255,0.12), rgba(0,240,255,0.03))',
      borderColor: 'rgba(0, 240, 255, 0.5)',
      flash: false,
      shadow: '0 0 40px rgba(0, 240, 255, 0.25), inset 0 0 60px rgba(0, 240, 255, 0.05)'
    }
  } else if (n <= 30) {
    return {
      level: 1,
      label: 'Consumer Computer Tier (GB)',
      color: '#f59e0b',
      glowColor: 'rgba(245, 158, 11, 0.6)',
      bgGradient: 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(245,158,11,0.03))',
      borderColor: 'rgba(245, 158, 11, 0.5)',
      flash: false,
      shadow: '0 0 40px rgba(245, 158, 11, 0.25), inset 0 0 60px rgba(245, 158, 11, 0.05)'
    }
  } else if (n <= 45) {
    return {
      level: 2,
      label: 'HPC Supercomputer Tier (TB/PB)',
      color: '#ef4444',
      glowColor: 'rgba(239, 68, 68, 0.6)',
      bgGradient: 'linear-gradient(135deg, rgba(239,68,68,0.12), rgba(239,68,68,0.03))',
      borderColor: 'rgba(239, 68, 68, 0.5)',
      flash: false,
      shadow: '0 0 40px rgba(239, 68, 68, 0.25), inset 0 0 60px rgba(239, 68, 68, 0.05)'
    }
  } else {
    return {
      level: 3,
      label: 'Global Limits Threshold (EB) — Simulating classically is physically impossible!',
      color: '#a855f7',
      glowColor: 'rgba(168, 85, 247, 0.6)',
      bgGradient: 'linear-gradient(135deg, rgba(168,85,247,0.15), rgba(168,85,247,0.04))',
      borderColor: 'rgba(168, 85, 247, 0.6)',
      flash: true,
      shadow: '0 0 60px rgba(168, 85, 247, 0.4), inset 0 0 80px rgba(168, 85, 247, 0.08)'
    }
  }
}

function QubitCircuit({ forgingEnabled }) {
  const qubits = Array.from({ length: 10 }, (_, i) => i)
  const wireY = (i) => 40 + i * 34

  return (
    <svg viewBox="0 0 520 420" className="w-full h-full" style={{ maxHeight: '420px' }}>
      <defs>
        <linearGradient id="wireGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#00f0ff" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="wireGradRight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ff007f" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#ff007f" stopOpacity="0.2" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="glowStrong">
          <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Wires left section */}
      {qubits.map((q) => (
        <line
          key={`wl-${q}`}
          x1="60"
          y1={wireY(q)}
          x2={forgingEnabled ? '230' : '460'}
          y2={wireY(q)}
          stroke="url(#wireGrad)"
          strokeWidth="2"
          strokeDasharray={forgingEnabled && q >= 5 ? '' : ''}
          filter="url(#glow)"
        />
      ))}

      {/* Wires right section (when forging) */}
      {forgingEnabled &&
        qubits.map((q) => (
          <line
            key={`wr-${q}`}
            x1="290"
            y1={wireY(q)}
            x2="460"
            y2={wireY(q)}
            stroke={q < 5 ? 'url(#wireGrad)' : 'url(#wireGradRight)'}
            strokeWidth="2"
            filter="url(#glow)"
          />
        ))}

      {/* Entanglement connections (CNOT-like lines) when forging is OFF */}
      {!forgingEnabled &&
        qubits.slice(0, 9).map((q) => (
          <g key={`ent-${q}`}>
            <line
              x1="200"
              y1={wireY(q)}
              x2="200"
              y2={wireY(q + 1)}
              stroke="#00f0ff"
              strokeWidth="1.5"
              strokeOpacity="0.6"
              filter="url(#glow)"
            />
            <circle
              cx="200"
              cy={wireY(q)}
              r="5"
              fill="#00f0ff"
              filter="url(#glowStrong)"
            />
            <rect
              x="195"
              y={wireY(q + 1) - 5}
              width="10"
              height="10"
              fill="none"
              stroke="#00f0ff"
              strokeWidth="1.5"
              filter="url(#glow)"
            />
          </g>
        ))}

      {/* Cross connections for full entanglement */}
      {!forgingEnabled &&
        [0, 2, 4, 6].map((q) => (
          <g key={`cross-${q}`}>
            <line
              x1="310"
              y1={wireY(q)}
              x2="310"
              y2={wireY(q + 3)}
              stroke="#ff007f"
              strokeWidth="1.2"
              strokeOpacity="0.5"
              filter="url(#glow)"
            />
            <circle cx="310" cy={wireY(q)} r="4" fill="#ff007f" filter="url(#glowStrong)" />
            <rect x="306" y={wireY(q + 3) - 4} width="8" height="8" fill="none" stroke="#ff007f" strokeWidth="1.2" filter="url(#glow)" />
          </g>
        ))}

      {/* Classical cut line when forging enabled */}
      {forgingEnabled && (
        <g>
          <line
            x1="260"
            y1="10"
            x2="260"
            y2="410"
            stroke="#10b981"
            strokeWidth="2"
            strokeDasharray="8 6"
            filter="url(#glowStrong)"
            opacity="0.9"
          >
            <animate attributeName="stroke-dashoffset" from="0" to="-28" dur="1s" repeatCount="indefinite" />
          </line>
          <rect
            x="205"
            y="190"
            width="110"
            height="32"
            rx="6"
            fill="rgba(16, 185, 129, 0.15)"
            stroke="#10b981"
            strokeWidth="1.5"
            filter="url(#glowStrong)"
          />
          <text
            x="260"
            y="211"
            textAnchor="middle"
            fill="#10b981"
            fontSize="11"
            fontWeight="700"
            letterSpacing="2"
            style={{ textShadow: '0 0 10px rgba(16,185,129,0.8)' }}
          >
            CLASSICAL CUT
          </text>
        </g>
      )}

      {/* Qubit blocks */}
      {qubits.map((q) => {
        const isLeftGroup = q < 5
        const accentColor = forgingEnabled
          ? isLeftGroup
            ? '#00f0ff'
            : '#ff007f'
          : '#00f0ff'
        const glowFilter = 'url(#glowStrong)'
        return (
          <g key={`qb-${q}`} style={{
            transform: forgingEnabled
              ? `translateX(${isLeftGroup ? '-12px' : '12px'})`
              : 'translateX(0)',
            transformOrigin: `${q < 5 ? '60px' : '460px'} ${wireY(q)}px`,
            transition: 'transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)',
          }}>
            <rect
              x="20"
              y={wireY(q) - 13}
              width="32"
              height="26"
              rx="5"
              fill={`${accentColor}15`}
              stroke={accentColor}
              strokeWidth="1.5"
              filter={glowFilter}
            />
            <text
              x="36"
              y={wireY(q) + 4}
              textAnchor="middle"
              fill={accentColor}
              fontSize="10"
              fontWeight="700"
              fontFamily="ui-monospace, monospace"
              style={{ textShadow: `0 0 8px ${accentColor}` }}
            >
              q{q}
            </text>
            {/* End block */}
            <rect
              x="468"
              y={wireY(q) - 13}
              width="32"
              height="26"
              rx="5"
              fill={`${accentColor}10`}
              stroke={accentColor}
              strokeWidth="1"
              strokeOpacity="0.6"
              filter="url(#glow)"
            />
            <text
              x="484"
              y={wireY(q) + 4}
              textAnchor="middle"
              fill={accentColor}
              fontSize="9"
              fontWeight="600"
              fontFamily="ui-monospace, monospace"
              opacity="0.7"
            >
              ψ
            </text>
          </g>
        )
      })}

      {/* Group labels when forging */}
      {forgingEnabled && (
        <g>
          <rect
            x="15"
            y="12"
            width="220"
            height="22"
            rx="4"
            fill="rgba(0, 240, 255, 0.08)"
            stroke="rgba(0, 240, 255, 0.4)"
            strokeWidth="1"
          />
          <text x="125" y="28" textAnchor="middle" fill="#00f0ff" fontSize="11" fontWeight="600" letterSpacing="1.5">
            SUB-SYSTEM A · q₀–q₄
          </text>
          <rect
            x="285"
            y="12"
            width="220"
            height="22"
            rx="4"
            fill="rgba(255, 0, 127, 0.08)"
            stroke="rgba(255, 0, 127, 0.4)"
            strokeWidth="1"
          />
          <text x="395" y="28" textAnchor="middle" fill="#ff007f" fontSize="11" fontWeight="600" letterSpacing="1.5">
            SUB-SYSTEM B · q₅–q₉
          </text>
        </g>
      )}

      {/* Single system label when not forging */}
      {!forgingEnabled && (
        <g>
          <rect
            x="15"
            y="12"
            width="490"
            height="22"
            rx="4"
            fill="rgba(0, 240, 255, 0.06)"
            stroke="rgba(0, 240, 255, 0.3)"
            strokeWidth="1"
          />
          <text x="260" y="28" textAnchor="middle" fill="#00f0ff" fontSize="11" fontWeight="600" letterSpacing="2">
            FULL 10-QUBIT ENTANGLED REGISTER
          </text>
        </g>
      )}
    </svg>
  )
}

export default function SpaceWall() {
  const [qubits, setQubits] = useState(20)
  const [forgingEnabled, setForgingEnabled] = useState(false)
  const [ahsEnabled, setAhsEnabled] = useState(false)
  const [excitedAtoms, setExcitedAtoms] = useState(new Set())
  const [hoveredAtom, setHoveredAtom] = useState(null)
  const [displayMemory, setDisplayMemory] = useState(0)
  const gaugeRef = useRef(null)
  const animationRef = useRef(null)
  const memoryRef = useRef(0)

  const GRID_SIZE = 8
  const BLOCKADE_RADIUS = 3

  const atomPhases = useMemo(() => {
    const arr = []
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
      arr.push(Math.random() * 5)
    }
    return arr
  }, [])

  const isBlocked = useMemo(() => {
    const blocked = new Set()
    excitedAtoms.forEach((excitedIdx) => {
      const ex = excitedIdx % GRID_SIZE
      const ey = Math.floor(excitedIdx / GRID_SIZE)
      for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
        if (i === excitedIdx) continue
        const cx = i % GRID_SIZE
        const cy = Math.floor(i / GRID_SIZE)
        const dist = Math.sqrt((cx - ex) ** 2 + (cy - ey) ** 2)
        if (dist <= BLOCKADE_RADIUS) {
          blocked.add(i)
        }
      }
    })
    return blocked
  }, [excitedAtoms])

  const toggleAtom = useCallback((idx) => {
    setExcitedAtoms((prev) => {
      if (prev.has(idx)) {
        let blocked = false
        prev.forEach((excitedIdx) => {
          if (excitedIdx === idx) return
          const ex = excitedIdx % GRID_SIZE
          const ey = Math.floor(excitedIdx / GRID_SIZE)
          const cx = idx % GRID_SIZE
          const cy = Math.floor(idx / GRID_SIZE)
          const dist = Math.sqrt((cx - ex) ** 2 + (cy - ey) ** 2)
          if (dist <= BLOCKADE_RADIUS) blocked = true
        })
        if (blocked) return prev
      } else {
        const blocked = Array.from(prev).some((excitedIdx) => {
          const ex = excitedIdx % GRID_SIZE
          const ey = Math.floor(excitedIdx / GRID_SIZE)
          const cx = idx % GRID_SIZE
          const cy = Math.floor(idx / GRID_SIZE)
          const dist = Math.sqrt((cx - ex) ** 2 + (cy - ey) ** 2)
          return dist <= BLOCKADE_RADIUS
        })
        if (blocked) return prev
      }
      const next = new Set(prev)
      if (next.has(idx)) {
        next.delete(idx)
      } else {
        next.add(idx)
      }
      return next
    })
  }, [GRID_SIZE, BLOCKADE_RADIUS])

  useEffect(() => {
    memoryRef.current = displayMemory
  }, [displayMemory])

  const exact = useMemo(() => computeExactBytes(qubits), [qubits])
  const rawBytes = exact.bytes
  const actualBytes = forgingEnabled ? rawBytes / 2 : rawBytes
  const rawBytesBI = exact.bytesBI
  const actualBytesBI = forgingEnabled ? rawBytesBI / 2n : rawBytesBI

  useEffect(() => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current)
    const start = memoryRef.current
    const end = actualBytes
    const duration = 600
    const startTime = performance.now()
    const animate = (t) => {
      const elapsed = t - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayMemory(start + (end - start) * eased)
      if (progress < 1) animationRef.current = requestAnimationFrame(animate)
    }
    animationRef.current = requestAnimationFrame(animate)
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [actualBytes])

  const effectiveQubits = forgingEnabled ? qubits - 1 : qubits
  const tier = getTier(effectiveQubits)
  const baseTier = getTier(qubits)

  const gaugePercent = Math.min((effectiveQubits / 60) * 100, 100)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Database className="w-5 h-5" style={{ color: '#00f0ff', filter: 'drop-shadow(0 0 6px rgba(0,240,255,0.6))' }} />
            <span className="text-[11px] uppercase tracking-[0.25em] text-slate-400">Module 02</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            <span className="neon-cyan-text">Space Wall</span>
            <span className="text-slate-300"> · Exponential Memory & Entanglement Forging</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl leading-relaxed">
            Classical simulation of quantum statevectors hits a hard exponential wall. Entanglement forging
            (IBM method) partitions weakly-entangled registers to halve the RAM footprint by leveraging
            classical communication between sub-systems.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="card-panel px-4 py-2.5 flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-slate-300">Simulator Online</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
        </div>
      </div>

      {/* ===== MAIN ROW: Memory Gauge + Circuit ===== */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* LEFT: Memory Gauge Panel (span 3) */}
        <div className="xl:col-span-3 card-panel p-6 md:p-7 relative overflow-hidden">
          {/* Animated background for high tiers */}
          {tier.flash && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(168,85,247,0.08), transparent 70%)',
                animation: 'pulse-purple 1.6s ease-in-out infinite',
              }}
            />
          )}

          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{
                  background: tier.bgGradient,
                  border: `1px solid ${tier.borderColor}`,
                  boxShadow: tier.shadow,
                }}
              >
                <Server className="w-4.5 h-4.5" style={{ color: tier.color }} />
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Statevector Footprint</div>
                <div className="text-base font-semibold text-slate-200">RAM Requirement Gauge</div>
              </div>
            </div>
            <div
              className="text-[10px] px-3 py-1.5 rounded-lg font-bold tracking-widest"
              style={{
                background: tier.bgGradient,
                border: `1px solid ${tier.borderColor}`,
                color: tier.color,
                textShadow: `0 0 10px ${tier.glowColor}`,
                animation: tier.flash ? 'pulse-purple-text 1.6s ease-in-out infinite' : 'none',
              }}
            >
              TIER {tier.level}
            </div>
          </div>

          {/* ========== GIANT MEMORY GAUGE / AHS BYPASS ========== */}
          <div
            ref={gaugeRef}
            className="relative rounded-2xl p-6 md:p-8 mb-6 transition-all duration-700"
            style={{
              background: ahsEnabled
                ? 'linear-gradient(135deg, rgba(16,185,129,0.12), rgba(6,78,59,0.06))'
                : tier.bgGradient,
              border: ahsEnabled
                ? '1.5px solid rgba(16, 185, 129, 0.55)'
                : `1.5px solid ${tier.borderColor}`,
              boxShadow: ahsEnabled
                ? '0 0 40px rgba(16, 185, 129, 0.18), inset 0 0 60px rgba(16, 185, 129, 0.05)'
                : tier.shadow,
            }}
          >
            {ahsEnabled ? (
              <div className="py-4 md:py-6 text-center space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-emerald-400">
                    Classical Memory Wall — BYPASSED
                  </span>
                </div>
                <div className="space-y-2">
                  <div
                    className="font-mono font-black leading-none tracking-tight"
                    style={{
                      fontSize: 'clamp(2.2rem, 5.5vw, 3.8rem)',
                      color: '#10b981',
                      textShadow: '0 0 28px rgba(16,185,129,0.55), 0 0 56px rgba(16,185,129,0.35)',
                      animation: 'pulse-purple-text 2s ease-in-out infinite',
                    }}
                  >
                    O(1)
                  </div>
                  <div className="text-sm md:text-base text-emerald-300 font-semibold tracking-wider">
                    Direct Physical Emulation · Zero statevector stored
                  </div>
                </div>
                <div className="max-w-2xl mx-auto text-xs md:text-sm text-slate-400 leading-relaxed rounded-xl p-4 md:p-5 border border-emerald-800/40 bg-emerald-950/20 text-left space-y-2">
                  <p>
                    <span className="text-emerald-400 font-semibold">Analog Quantum Simulation</span> avoids the
                    classical memory wall (2ⁿ statevector storage) by utilizing neutral-atom arrays trapped in
                    optical tweezers to mimic target many-body Hamiltonians directly.
                  </p>
                  <p>
                    Physical interactions, such as studying exotic quantum phases of matter or topological spin
                    liquids in 2D Rydberg arrays, evolve naturally in the hardware without requiring digital
                    error-correction overhead.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <div className="px-3 py-1.5 rounded-lg text-[11px] font-mono bg-cyan-950/40 border border-cyan-800/40 text-cyan-300">
                    87Rb Atoms · Trapped
                  </div>
                  <div className="px-3 py-1.5 rounded-lg text-[11px] font-mono bg-emerald-950/40 border border-emerald-800/40 text-emerald-300">
                    64-qubit equiv. grid
                  </div>
                  <div className="px-3 py-1.5 rounded-lg text-[11px] font-mono bg-purple-950/40 border border-purple-800/40 text-purple-300">
                    Rydberg Blockade ON
                  </div>
                </div>
              </div>
            ) : (
              <>

            {/* Progress track */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-slate-400 font-mono">1 qubit</span>
                <span className="text-xs text-slate-400 font-mono">Effective: <span style={{ color: tier.color, fontWeight: 600 }}>{effectiveQubits}</span> qubits</span>
                <span className="text-xs text-slate-400 font-mono">60 qubits</span>
              </div>
              <div className="relative h-4 rounded-full bg-slate-800/80 overflow-hidden border border-slate-700">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out relative"
                  style={{
                    width: `${gaugePercent}%`,
                    background: `linear-gradient(90deg, ${tier.color}30, ${tier.color}, ${tier.color}ee)`,
                    boxShadow: `0 0 20px ${tier.glowColor}, inset 0 0 12px rgba(255,255,255,0.15)`,
                  }}
                >
                  <div className="absolute inset-0 bg-white/15" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 50%, 0 50%)' }} />
                </div>
                {/* Shine sweep */}
                <div
                  className="absolute top-0 h-full w-16 pointer-events-none"
                  style={{
                    left: `calc(${gaugePercent}% - 64px)`,
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)',
                    transition: 'left 0.7s ease-out',
                  }}
                />
              </div>
              {/* Tick marks */}
              <div className="flex justify-between mt-1.5 px-0.5">
                {[0, 10, 20, 30, 40, 50, 60].map((t) => {
                  const col =
                    effectiveQubits >= t ? tier.color : 'rgba(100, 116, 139, 0.5)'
                  return (
                    <div key={t} className="flex flex-col items-center gap-0.5">
                      <div className="w-px h-2" style={{ background: col, opacity: 0.7 }} />
                      <span className="text-[9px] font-mono" style={{ color: col }}>{t}</span>
                    </div>
                  )
                })}
              </div>
            </div>

                {/* Giant memory display */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="text-center md:text-left">
                    <div className="text-[11px] uppercase tracking-[0.25em] mb-2" style={{ color: tier.color, opacity: 0.8 }}>
                      Required Classical Memory
                    </div>
                    <div
                      className="font-mono font-black leading-none tracking-tight"
                      style={{
                        fontSize: 'clamp(2.4rem, 6vw, 4.4rem)',
                        color: tier.color,
                        textShadow: `0 0 24px ${tier.glowColor}, 0 0 50px ${tier.glowColor}`,
                        animation: tier.flash ? 'pulse-purple-text 1.6s ease-in-out infinite' : 'none',
                      }}
                    >
                      {formatBytes(displayMemory)}
                    </div>
                    <div className="mt-3 text-xs text-slate-400 font-mono space-y-1">
                      <div>
                        Formula: <span className="text-slate-300">2<sup>{qubits}</sup> × 16 B</span>
                        {forgingEnabled && <span className="text-emerald-400 ml-2">÷ 2 (classical cut halves)</span>}
                      </div>
                      <div className="text-slate-500">
                        = {actualBytesBI.toString().length > 16
                          ? `${actualBytesBI.toString().slice(0, 3)}…${actualBytesBI.toString().slice(-3)} (${displayMemory.toExponential(2)} B)`
                          : `${actualBytesBI.toString()} B`}
                        {forgingEnabled && <span className="ml-1 opacity-80">· baseline {rawBytesBI.toString().length > 16 ? rawBytes.toExponential(2) + ' B' : rawBytesBI.toString() + ' B'}</span>}
                      </div>
                    </div>
                  </div>

                  {/* Tier indicator box */}
                  <div
                    className="rounded-xl p-5 border"
                    style={{
                      borderColor: tier.borderColor,
                      background: `linear-gradient(135deg, ${tier.color}10, transparent)`,
                    }}
                  >
                    <div className="flex items-start gap-3">
                      {tier.level === 3 ? (
                        <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" style={{ color: tier.color, filter: `drop-shadow(0 0 8px ${tier.glowColor})`, animation: tier.flash ? 'pulse-purple-text 1.6s ease-in-out infinite' : 'none' }} />
                      ) : (
                        <Cpu className="w-6 h-6 shrink-0 mt-0.5" style={{ color: tier.color, filter: `drop-shadow(0 0 8px ${tier.glowColor})` }} />
                      )}
                      <div>
                        <div className="text-[10px] uppercase tracking-widest mb-1" style={{ color: tier.color, opacity: 0.8 }}>Classification</div>
                        <div className="text-sm font-bold leading-snug" style={{ color: tier.color, textShadow: `0 0 10px ${tier.glowColor}` }}>
                          {tier.label}
                        </div>
                        <div className="mt-2.5 space-y-1">
                          {forgingEnabled && (
                            <div className="flex items-center gap-1.5 text-[11px]">
                              <Unlink className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400 font-semibold">Forging active:</span>
                              <span className="text-slate-400">saved {formatBytes(rawBytes / 2)}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                            <Zap className="w-3 h-3" style={{ color: baseTier.color }} />
                            <span>Baseline (no forging): <span style={{ color: baseTier.color }}>{formatBytes(rawBytes)}</span></span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* ========== QUBIT SLIDER (hidden when AHS ON) ========== */}
          <div
            className={`rounded-xl p-5 bg-slate-900/50 border border-slate-800 transition-all duration-500 overflow-hidden ${
              ahsEnabled ? 'opacity-0 max-h-0 py-0 border-transparent pointer-events-none' : 'opacity-100 max-h-[420px]'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(0,240,255,0.1)', border: '1px solid rgba(0,240,255,0.3)' }}>
                  <AtomFake />
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Control</div>
                  <div className="text-sm font-semibold text-slate-200">Simulated Physical Qubits <span className="text-cyan-400 font-mono">(n)</span></div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setQubits(Math.max(1, qubits - 1))} className="btn-neon-cyan !px-3 !py-1.5 text-sm">−</button>
                <div
                  className="w-20 h-10 rounded-lg flex items-center justify-center font-mono font-black text-lg"
                  style={{
                    background: 'linear-gradient(135deg, rgba(0,240,255,0.15), rgba(0,240,255,0.04))',
                    border: '1px solid rgba(0, 240, 255, 0.5)',
                    color: '#00f0ff',
                    textShadow: '0 0 12px rgba(0,240,255,0.6)',
                    boxShadow: '0 0 18px rgba(0,240,255,0.2)',
                  }}
                >
                  {qubits}
                </div>
                <button onClick={() => setQubits(Math.min(60, qubits + 1))} className="btn-neon-cyan !px-3 !py-1.5 text-sm">+</button>
              </div>
            </div>

            <input
              type="range"
              min={1}
              max={60}
              value={qubits}
              onChange={(e) => setQubits(Number(e.target.value))}
              className="slider-neon"
              style={{
                background: `linear-gradient(to right, #00f0ff 0%, #00f0ff ${((qubits - 1) / 59) * 100}%, #1e293b ${((qubits - 1) / 59) * 100}%, #1e293b 100%)`,
                boxShadow: '0 0 12px rgba(0,240,255,0.2)',
              }}
            />
            <div className="flex justify-between mt-3 text-[10px] font-mono">
              {[1, 10, 20, 30, 40, 50, 60].map((m) => {
                const active = qubits >= m
                const c = active ? '#00f0ff' : 'rgba(100, 116, 139, 0.7)'
                return (
                  <button
                    key={m}
                    onClick={() => setQubits(m)}
                    className="px-2 py-1 rounded transition hover:bg-slate-800/80"
                    style={{ color: c, textShadow: active ? '0 0 6px rgba(0,240,255,0.6)' : 'none' }}
                  >
                    {m}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: AHS Platform + Entanglement Forging Panel (span 2) */}
        <div className="xl:col-span-2 card-panel p-6 md:p-7 flex flex-col">
          {/* ============ QuEra AHS PLATFORM TOGGLE ============ */}
          <div className="rounded-xl p-4 mb-4 border transition-all duration-500"
            style={{
              background: ahsEnabled
                ? 'linear-gradient(135deg, rgba(16,185,129,0.12), rgba(16,185,129,0.02))'
                : 'linear-gradient(135deg, rgba(245,158,11,0.08), rgba(100,116,139,0.03))',
              borderColor: ahsEnabled ? 'rgba(16,185,129,0.5)' : 'rgba(245,158,11,0.3)',
              boxShadow: ahsEnabled ? '0 0 28px rgba(16,185,129,0.15)' : 'none',
            }}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-500"
                  style={{
                    background: ahsEnabled
                      ? 'linear-gradient(135deg, rgba(16,185,129,0.18), rgba(16,185,129,0.04))'
                      : 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(100,116,139,0.03))',
                    border: ahsEnabled
                      ? '1px solid rgba(16, 185, 129, 0.55)'
                      : '1px solid rgba(245, 158, 11, 0.4)',
                    boxShadow: ahsEnabled ? '0 0 18px rgba(16,185,129,0.25)' : 'none',
                  }}
                >
                  {ahsEnabled ? (
                    <Atom className="w-4.5 h-4.5" style={{ color: '#10b981', filter: 'drop-shadow(0 0 6px rgba(16,185,129,0.7))' }} />
                  ) : (
                    <Atom className="w-4.5 h-4.5" style={{ color: '#f59e0b', filter: 'drop-shadow(0 0 5px rgba(245,158,11,0.5))' }} />
                  )}
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-slate-500">QuEra AHS Platform</div>
                  <div className="text-base font-semibold text-slate-200">Analog Rydberg Neutral-Atom Array</div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between mt-3">
              <div>
                <div className="text-sm font-semibold" style={{ color: ahsEnabled ? '#10b981' : '#f59e0b' }}>
                  {ahsEnabled
                    ? 'Analog Hamiltonian Rydberg Atom Simulator (AHS Platform)'
                    : 'Classical Digital Statevector Emulation'}
                </div>
              </div>
              <button
                onClick={() => {
                  setAhsEnabled(!ahsEnabled)
                  setExcitedAtoms(new Set())
                }}
                className="relative w-16 h-8 rounded-full transition-all duration-400 focus:outline-none shrink-0"
                style={{
                  background: ahsEnabled
                    ? 'linear-gradient(135deg, #10b981, #059669)'
                    : 'linear-gradient(135deg, #475569, #1e293b)',
                  border: ahsEnabled ? '1px solid rgba(16,185,129,0.7)' : '1px solid rgba(245,158,11,0.35)',
                  boxShadow: ahsEnabled ? '0 0 22px rgba(16,185,129,0.5)' : 'none',
                }}
              >
                <div
                  className="absolute top-0.5 w-7 h-7 rounded-full transition-all duration-400 flex items-center justify-center"
                  style={{
                    left: ahsEnabled ? 'calc(100% - 30px)' : '2px',
                    background: ahsEnabled
                      ? 'linear-gradient(135deg, #ffffff, #d1fae5)'
                      : 'linear-gradient(135deg, #f59e0b, #b45309)',
                    boxShadow: ahsEnabled
                      ? '0 0 10px rgba(16,185,129,0.6)'
                      : '0 0 10px rgba(245,158,11,0.55)',
                  }}
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      background: ahsEnabled ? '#10b981' : '#ffffff',
                      opacity: 0.85,
                    }}
                  />
                </div>
              </button>
            </div>

            <div className="mt-3.5 flex items-center gap-2.5 flex-wrap">
              <div
                className="px-3 py-1.5 rounded-lg text-[11px] font-semibold font-mono flex items-center gap-1.5 transition-all duration-500"
                style={{
                  background: ahsEnabled
                    ? 'rgba(16, 185, 129, 0.15)'
                    : 'rgba(100, 116, 139, 0.15)',
                  color: ahsEnabled ? '#10b981' : '#64748b',
                  border: ahsEnabled ? '1px solid rgba(16,185,129,0.4)' : '1px solid rgba(100,116,139,0.25)',
                }}
              >
                {ahsEnabled ? '✓ O(1) PHYSICAL EMULATION' : 'CLASSICAL O(2ⁿ) EMULATION'}
              </div>
              {ahsEnabled && (
                <div className="px-3 py-1.5 rounded-lg text-[11px] font-mono flex items-center gap-1.5 bg-emerald-950/40 border border-emerald-800/40 text-emerald-400">
                  <Sparkles className="w-3 h-3" />
                  RAM: 0 statevector bytes stored
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{
                  background: forgingEnabled
                    ? 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(16,185,129,0.03))'
                    : 'linear-gradient(135deg, rgba(255,0,127,0.12), rgba(255,0,127,0.02))',
                  border: forgingEnabled
                    ? '1px solid rgba(16, 185, 129, 0.5)'
                    : '1px solid rgba(255, 0, 127, 0.45)',
                }}
              >
                {forgingEnabled ? (
                  <Unlink className="w-4.5 h-4.5" style={{ color: '#10b981', filter: 'drop-shadow(0 0 6px rgba(16,185,129,0.6))' }} />
                ) : (
                  <Link2 className="w-4.5 h-4.5" style={{ color: '#ff007f', filter: 'drop-shadow(0 0 6px rgba(255,0,127,0.6))' }} />
                )}
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.2em] text-slate-500">IBM Method</div>
                <div className="text-base font-semibold text-slate-200">Entanglement Forging Sandbox</div>
              </div>
            </div>
          </div>

          {/* Toggle switch (Forging) */}
          <div className="rounded-xl p-4 mb-5 border transition-all duration-500"
            style={{
              background: forgingEnabled
                ? 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(16,185,129,0.02))'
                : 'linear-gradient(135deg, rgba(255,0,127,0.08), rgba(255,0,127,0.01))',
              borderColor: forgingEnabled ? 'rgba(16,185,129,0.4)' : 'rgba(255,0,127,0.35)',
              opacity: ahsEnabled ? 0.45 : 1,
              pointerEvents: ahsEnabled ? 'none' : 'auto',
              filter: ahsEnabled ? 'grayscale(0.5)' : 'none',
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold" style={{ color: forgingEnabled ? '#10b981' : '#ff007f' }}>
                  Enable Entanglement Forging Optimizer
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {ahsEnabled
                    ? 'Digital forging not applicable in analog AHS mode'
                    : (forgingEnabled
                      ? 'Classical cut splits the register · halves memory overhead'
                      : 'Full n-qubit statevector simulated monolithically')}
                </div>
              </div>
              <button
                onClick={() => setForgingEnabled(!forgingEnabled)}
                className="relative w-16 h-8 rounded-full transition-all duration-400 focus:outline-none shrink-0"
                style={{
                  background: forgingEnabled
                    ? 'linear-gradient(135deg, #10b981, #059669)'
                    : 'linear-gradient(135deg, #334155, #1e293b)',
                  border: forgingEnabled ? '1px solid rgba(16,185,129,0.7)' : '1px solid rgba(100,116,139,0.4)',
                  boxShadow: forgingEnabled ? '0 0 20px rgba(16,185,129,0.5)' : 'none',
                }}
              >
                <div
                  className="absolute top-0.5 w-7 h-7 rounded-full transition-all duration-400 flex items-center justify-center"
                  style={{
                    left: forgingEnabled ? 'calc(100% - 30px)' : '2px',
                    background: forgingEnabled
                      ? 'linear-gradient(135deg, #ffffff, #d1fae5)'
                      : 'linear-gradient(135deg, #ff007f, #be185d)',
                    boxShadow: forgingEnabled
                      ? '0 0 10px rgba(16,185,129,0.6)'
                      : '0 0 10px rgba(255,0,127,0.7)',
                  }}
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      background: forgingEnabled ? '#10b981' : '#ffffff',
                      opacity: 0.8,
                    }}
                  />
                </div>
              </button>
            </div>

            <div className="mt-3.5 flex items-center gap-2.5 flex-wrap">
              <div
                className="px-3 py-1.5 rounded-lg text-[11px] font-semibold font-mono flex items-center gap-1.5 transition-all duration-500"
                style={{
                  background: forgingEnabled
                    ? 'rgba(16, 185, 129, 0.15)'
                    : 'rgba(100, 116, 139, 0.15)',
                  color: forgingEnabled ? '#10b981' : '#64748b',
                  border: forgingEnabled ? '1px solid rgba(16,185,129,0.4)' : '1px solid rgba(100,116,139,0.25)',
                }}
              >
                {forgingEnabled ? '✓ 50% MEMORY REDUCTION' : 'NO OPTIMIZATION'}
              </div>
              {forgingEnabled && !ahsEnabled && (
                <div className="px-3 py-1.5 rounded-lg text-[11px] font-mono bg-cyan-950/40 border border-cyan-800/40 text-cyan-400">
                  −{formatBytes(rawBytes / 2)}
                </div>
              )}
            </div>
          </div>

          {/* Circuit SVG OR Rydberg Atom Array */}
          {ahsEnabled ? (
            <div
              className="flex-1 rounded-xl border transition-all duration-700 p-3 md:p-4 relative overflow-hidden"
              style={{
                background: 'linear-gradient(180deg, rgba(2,6,23,0.9), rgba(6,78,59,0.12))',
                borderColor: 'rgba(16,185,129,0.45)',
                boxShadow: 'inset 0 0 40px rgba(16,185,129,0.08), 0 0 28px rgba(16,185,129,0.15)',
                minHeight: '420px',
              }}
            >
              <div className="flex items-center justify-between mb-3 px-1">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-emerald-500/80">87Rb · Optical Tweezers</div>
                  <div className="text-sm font-bold text-emerald-300" style={{ textShadow: '0 0 8px rgba(16,185,129,0.5)' }}>
                    8×8 = 64 Trapped Neutral-Atom Array
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="px-2.5 py-1 rounded-md text-[10px] font-mono bg-cyan-950/40 border border-cyan-800/40 text-cyan-300">
                    {excitedAtoms.size} Rydberg
                  </div>
                  <div className="px-2.5 py-1 rounded-md text-[10px] font-mono bg-red-950/40 border border-red-800/40 text-red-300">
                    {isBlocked.size} Blocked
                  </div>
                </div>
              </div>
              <RydbergAtomArray
                gridSize={GRID_SIZE}
                blockadeRadius={BLOCKADE_RADIUS}
                excitedAtoms={excitedAtoms}
                isBlocked={isBlocked}
                hoveredAtom={hoveredAtom}
                setHoveredAtom={setHoveredAtom}
                toggleAtom={toggleAtom}
                atomPhases={atomPhases}
              />
              <div className="mt-3 px-1 text-[10px] text-slate-500 leading-relaxed">
                Click an atom to excite to Rydberg state (crimson, pulsing). Atoms within the {BLOCKADE_RADIUS}-cell Rydberg blockade radius
                are <span className="text-slate-400">dimmed/blocked</span> and cannot be excited — the hallmark of analog Hamiltonian
                simulation of spin-liquid physics via Rydberg interactions.
              </div>
            </div>
          ) : (
            <div
              className="flex-1 rounded-xl border transition-all duration-700 p-3 md:p-4"
              style={{
                background: 'linear-gradient(180deg, rgba(15,23,42,0.6), rgba(2,6,23,0.9))',
                borderColor: forgingEnabled
                  ? 'rgba(16, 185, 129, 0.35)'
                  : 'rgba(0, 240, 255, 0.25)',
                boxShadow: forgingEnabled
                  ? 'inset 0 0 40px rgba(16,185,129,0.05), 0 0 20px rgba(16,185,129,0.08)'
                  : 'inset 0 0 40px rgba(0,240,255,0.04), 0 0 20px rgba(0,240,255,0.06)',
                minHeight: '420px',
              }}
            >
              <QubitCircuit forgingEnabled={forgingEnabled} />
            </div>
          )}

          {/* Explanation */}
          <div className="mt-4 rounded-xl p-4 border border-slate-800 bg-slate-900/40">
            <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-1.5">
              {ahsEnabled ? 'AHS Physics' : 'How it works'}
            </div>
            <div className="text-xs text-slate-400 leading-relaxed">
              {ahsEnabled ? (
                <span>
                  QuEra AHS platform maps target many-body Hamiltonians directly onto neutral-atom positions and
                  <span className="text-emerald-400 font-semibold"> Rydberg-Rydberg interactions</span>. The classical
                  2<sup>n</sup> statevector is never stored — the <span className="text-cyan-400 font-mono">O(1)</span> hardware
                  emulates quantum dynamics natively, enabling studies of exotic 2D topological spin liquids and quantum
                  phases of matter without error-correction overhead.
                </span>
              ) : (forgingEnabled ? (
                <span>
                  The 10-qubit system is partitioned at the <span className="text-emerald-400 font-semibold">CLASSICAL CUT</span>.
                  Sub-system A (q₀–q₄) and B (q₅–q₉) are simulated separately. Only weak entanglement across the cut is
                  reconstructed classically via <span className="text-cyan-400 font-mono">2⁵·16B × 2 = 2¹⁰·8B</span>,
                  halving the overhead versus the monolithic <span className="text-pink-400 font-mono">2¹⁰·16B</span> register.
                </span>
              ) : (
                <span>
                  All 10 qubits form a single, fully connected entangled statevector. Every CNOT bridge couples
                  arbitrary pairs — requiring the full <span className="text-pink-400 font-mono">2¹⁰ × 16 B</span>{' '}
                  complex-amplitude array in memory, with no opportunity to split across classical channels.
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row: Quick tier reference */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {[
          { max: 20, label: 'Smartphone', color: '#00f0ff', desc: 'KB / MB range', icon: '📱' },
          { max: 30, label: 'Consumer PC', color: '#f59e0b', desc: 'Gigabytes', icon: '💻' },
          { max: 45, label: 'HPC / Super', color: '#ef4444', desc: 'TB → Petabytes', icon: '🖥️' },
          { max: 60, label: 'Global Limit', color: '#a855f7', desc: 'Exabytes · Impossible', icon: '🌌' },
        ].map((t, i) => {
          const active =
            (i === 0 && effectiveQubits <= 20) ||
            (i === 1 && effectiveQubits > 20 && effectiveQubits <= 30) ||
            (i === 2 && effectiveQubits > 30 && effectiveQubits <= 45) ||
            (i === 3 && effectiveQubits > 45)
          return (
            <div
              key={t.label}
              className="card-panel p-4 transition-all duration-500"
              style={{
                borderColor: active ? `${t.color}70` : 'rgba(30, 41, 59, 0.8)',
                boxShadow: active ? `0 0 24px ${t.color}25, inset 0 0 24px ${t.color}10` : 'none',
                transform: active ? 'translateY(-2px)' : 'none',
              }}
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xl">{t.icon}</span>
                <span
                  className="text-[10px] px-2 py-0.5 rounded-md font-bold font-mono tracking-wider"
                  style={{
                    background: `${t.color}15`,
                    color: t.color,
                    border: `1px solid ${t.color}50`,
                    textShadow: active ? `0 0 6px ${t.color}90` : 'none',
                  }}
                >
                  n ≤ {t.max}
                </span>
              </div>
              <div className="text-sm font-bold mb-0.5" style={{ color: active ? t.color : '#cbd5e1', textShadow: active ? `0 0 10px ${t.color}80` : 'none' }}>
                {t.label}
              </div>
              <div className="text-[11px] text-slate-500">{t.desc}</div>
            </div>
          )
        })}
      </div>

      {/* Local keyframes */}
      <style>{`
        @keyframes pulse-purple {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.02); }
        }
        @keyframes pulse-purple-text {
          0%, 100% { opacity: 0.85; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  )
}

function RydbergAtomArray({
  gridSize,
  blockadeRadius,
  excitedAtoms,
  isBlocked,
  hoveredAtom,
  setHoveredAtom,
  toggleAtom,
  atomPhases,
}) {
  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const tRef = useRef(0)

  const excitedRef = useRef(excitedAtoms)
  const blockedRef = useRef(isBlocked)
  const hoveredRef = useRef(hoveredAtom)
  const toggleRef = useRef(toggleAtom)
  const setHoveredRef = useRef(setHoveredAtom)
  const phasesRef = useRef(atomPhases)

  useEffect(() => { excitedRef.current = excitedAtoms }, [excitedAtoms])
  useEffect(() => { blockedRef.current = isBlocked }, [isBlocked])
  useEffect(() => { hoveredRef.current = hoveredAtom }, [hoveredAtom])
  useEffect(() => { toggleRef.current = toggleAtom }, [toggleAtom])
  useEffect(() => { setHoveredRef.current = setHoveredAtom }, [setHoveredAtom])
  useEffect(() => { phasesRef.current = atomPhases }, [atomPhases])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let running = true

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const render = () => {
      if (!running) return
      const rect = canvas.getBoundingClientRect()
      const W = rect.width
      const H = rect.height
      tRef.current += 0.016
      const t = tRef.current

      const excited = excitedRef.current
      const blockedSet = blockedRef.current
      const hoverIdx = hoveredRef.current
      const phases = phasesRef.current

      ctx.fillStyle = 'rgba(2, 6, 23, 0.35)'
      ctx.fillRect(0, 0, W, H)

      const pad = 28
      const cellW = (W - pad * 2) / gridSize
      const cellH = (H - pad * 2) / gridSize

      ctx.strokeStyle = 'rgba(16, 185, 129, 0.08)'
      ctx.lineWidth = 1
      for (let i = 0; i <= gridSize; i++) {
        const x = pad + i * cellW
        ctx.beginPath()
        ctx.moveTo(x, pad)
        ctx.lineTo(x, H - pad)
        ctx.stroke()
        const y = pad + i * cellH
        ctx.beginPath()
        ctx.moveTo(pad, y)
        ctx.lineTo(W - pad, y)
        ctx.stroke()
      }

      for (let idx = 0; idx < gridSize * gridSize; idx++) {
        const gx = idx % gridSize
        const gy = Math.floor(idx / gridSize)
        const cx = pad + gx * cellW + cellW / 2
        const cy = pad + gy * cellH + cellH / 2
        const phase = phases[idx] || 0

        const floatX = Math.sin(t * 0.6 + phase) * 1.8
        const floatY = Math.cos(t * 0.5 + phase * 1.3) * 1.5
        const ax = cx + floatX
        const ay = cy + floatY

        const isExcited = excited.has(idx)
        const blocked = blockedSet.has(idx)
        const isHover = hoverIdx === idx

        if (isExcited) {
          const blockPx = blockadeRadius * Math.min(cellW, cellH)
          for (let ring = 3; ring >= 1; ring--) {
            ctx.beginPath()
            ctx.globalAlpha = 0.08 / ring
            ctx.arc(ax, ay, blockPx * ring, 0, Math.PI * 2)
            const rg = ctx.createRadialGradient(ax, ay, 0, ax, ay, blockPx * ring)
            rg.addColorStop(0, 'rgba(239, 68, 68, 0.35)')
            rg.addColorStop(1, 'rgba(239, 68, 68, 0)')
            ctx.fillStyle = rg
            ctx.fill()
          }
          const pulse = 1 + Math.sin(t * 4) * 0.12
          ctx.beginPath()
          ctx.globalAlpha = 0.55
          ctx.arc(ax, ay, 12 * pulse, 0, Math.PI * 2)
          ctx.strokeStyle = '#ef4444'
          ctx.lineWidth = 1.5
          ctx.setLineDash([4, 3])
          ctx.stroke()
          ctx.setLineDash([])
        }

        ctx.beginPath()
        ctx.globalAlpha = blocked ? 0.08 : 0.2
        ctx.arc(cx, cy, Math.min(cellW, cellH) * 0.38, 0, Math.PI * 2)
        const tw = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(cellW, cellH) * 0.38)
        if (isExcited) {
          tw.addColorStop(0, 'rgba(239, 68, 68, 0.5)')
          tw.addColorStop(1, 'rgba(239, 68, 68, 0)')
        } else if (blocked) {
          tw.addColorStop(0, 'rgba(100, 116, 139, 0.3)')
          tw.addColorStop(1, 'rgba(100, 116, 139, 0)')
        } else {
          tw.addColorStop(0, 'rgba(16, 185, 129, 0.4)')
          tw.addColorStop(1, 'rgba(16, 185, 129, 0)')
        }
        ctx.fillStyle = tw
        ctx.fill()

        ctx.beginPath()
        ctx.globalAlpha = blocked ? 0.4 : 1
        const coreR = isExcited ? 6.5 : 4.2
        const coreGrad = ctx.createRadialGradient(ax - 1, ay - 1, 0, ax, ay, coreR)
        if (isExcited) {
          coreGrad.addColorStop(0, '#fecaca')
          coreGrad.addColorStop(0.5, '#ef4444')
          coreGrad.addColorStop(1, '#7f1d1d')
        } else if (blocked) {
          coreGrad.addColorStop(0, '#94a3b8')
          coreGrad.addColorStop(1, '#334155')
        } else {
          coreGrad.addColorStop(0, '#a7f3d0')
          coreGrad.addColorStop(0.5, '#10b981')
          coreGrad.addColorStop(1, '#064e3b')
        }
        ctx.fillStyle = coreGrad
        ctx.arc(ax, ay, coreR, 0, Math.PI * 2)
        ctx.fill()

        if (!blocked) {
          ctx.beginPath()
          ctx.globalAlpha = isExcited ? 0.8 : 0.55
          ctx.arc(ax, ay, coreR + 1.5, 0, Math.PI * 2)
          ctx.strokeStyle = isExcited ? '#fca5a5' : '#6ee7b7'
          ctx.lineWidth = 1
          ctx.stroke()
        }

        if (isHover && !blocked) {
          ctx.beginPath()
          ctx.globalAlpha = 0.9
          ctx.arc(ax, ay, coreR + 5, 0, Math.PI * 2)
          ctx.strokeStyle = isExcited ? '#f87171' : '#34d399'
          ctx.lineWidth = 1.5
          ctx.setLineDash([3, 2])
          ctx.stroke()
          ctx.setLineDash([])
        }
      }

      ctx.globalAlpha = 1
      animRef.current = requestAnimationFrame(render)
    }
    render()

    const handleClick = (e) => {
      const rect = canvas.getBoundingClientRect()
      const W = rect.width
      const H = rect.height
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top
      const pad = 28
      const cellW = (W - pad * 2) / gridSize
      const cellH = (H - pad * 2) / gridSize
      const gx = Math.floor((mx - pad) / cellW)
      const gy = Math.floor((my - pad) / cellH)
      if (gx < 0 || gx >= gridSize || gy < 0 || gy >= gridSize) return
      const idx = gy * gridSize + gx
      toggleRef.current?.(idx)
    }

    const handleMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      const W = rect.width
      const H = rect.height
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top
      const pad = 28
      const cellW = (W - pad * 2) / gridSize
      const cellH = (H - pad * 2) / gridSize
      const gx = Math.floor((mx - pad) / cellW)
      const gy = Math.floor((my - pad) / cellH)
      if (gx < 0 || gx >= gridSize || gy < 0 || gy >= gridSize) {
        setHoveredRef.current?.(null)
        return
      }
      setHoveredRef.current?.(gy * gridSize + gx)
    }

    const handleLeave = () => setHoveredRef.current?.(null)

    canvas.addEventListener('click', handleClick)
    canvas.addEventListener('mousemove', handleMove)
    canvas.addEventListener('mouseleave', handleLeave)

    return () => {
      running = false
      window.removeEventListener('resize', resize)
      if (animRef.current) cancelAnimationFrame(animRef.current)
      try {
        canvas.removeEventListener('click', handleClick)
        canvas.removeEventListener('mousemove', handleMove)
        canvas.removeEventListener('mouseleave', handleLeave)
      } catch (_e) { /* no-op */ }
    }
  }, [gridSize, blockadeRadius])

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block rounded-lg cursor-pointer"
      style={{ background: 'rgba(2, 6, 23, 0.4)', aspectRatio: '1 / 1', maxHeight: '360px' }}
    />
  )
}

function AtomFake() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
      <circle cx="12" cy="12" r="2" fill="#00f0ff" style={{ filter: 'drop-shadow(0 0 4px rgba(0,240,255,0.9))' }} />
      <ellipse cx="12" cy="12" rx="9" ry="3.5" stroke="#00f0ff" strokeWidth="1" opacity="0.8" style={{ filter: 'drop-shadow(0 0 3px rgba(0,240,255,0.7))' }} />
      <ellipse cx="12" cy="12" rx="9" ry="3.5" stroke="#00f0ff" strokeWidth="1" opacity="0.6" transform="rotate(60 12 12)" style={{ filter: 'drop-shadow(0 0 3px rgba(0,240,255,0.5))' }} />
      <ellipse cx="12" cy="12" rx="9" ry="3.5" stroke="#00f0ff" strokeWidth="1" opacity="0.6" transform="rotate(-60 12 12)" style={{ filter: 'drop-shadow(0 0 3px rgba(0,240,255,0.5))' }} />
    </svg>
  )
}

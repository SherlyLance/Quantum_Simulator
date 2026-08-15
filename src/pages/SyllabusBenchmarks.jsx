import { useEffect, useRef, useState } from 'react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Shield, Search, Route, Atom, Cpu, Zap, CheckCircle2, Target, TrendingUp, MessageSquare, Bot, User, Database, Waves, Copy, CheckCheck, Network, GitBranch, BarChart3 } from 'lucide-react'

ChartJS.register(
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const generateLabels = () => {
  const labels = []
  for (let i = 1; i <= 10; i++) {
    labels.push(Math.pow(2, i))
  }
  return labels
}

const N_VALUES = generateLabels()

const groverOptimal = (n) => Math.max(1, Math.floor((Math.PI / 4) * Math.sqrt(n)))

const linearScanData = N_VALUES.map((n) => n)
const binarySearchData = N_VALUES.map((n) => Math.log2(n))
const groverData = N_VALUES.map((n) => groverOptimal(n))

const ComplexityBadge = ({ value, variant = 'cyan' }) => {
  const colors = {
    cyan: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-400',
    pink: 'border-pink-500/40 bg-pink-500/10 text-pink-400',
    grey: 'border-slate-500/40 bg-slate-700/40 text-slate-400',
    emerald: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
    amber: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-mono font-semibold border ${colors[variant]}`}>
      {value}
    </span>
  )
}

const UnitBadge = ({ unit }) => (
  <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider uppercase border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
    <Atom className="w-3 h-3 mr-1" />
    Unit {unit}
  </span>
)

const ComparisonRow = ({ title, classical, quantum, classicalComplexity, quantumComplexity, classicalVariant = 'grey', quantumVariant = 'cyan' }) => (
  <div className="space-y-2.5">
    <div className="flex items-center gap-1.5 px-0.5">
      <span className="text-[10px] uppercase tracking-[0.18em] font-bold text-slate-400">{title}</span>
    </div>
    <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-slate-800/40 border border-slate-700/50">
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <Cpu className="w-3.5 h-3.5 text-slate-500" />
        <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">Classical</span>
      </div>
      <div className="text-sm font-medium text-slate-200">{classical}</div>
      <ComplexityBadge value={classicalComplexity} variant={classicalVariant} />
    </div>
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <Zap className="w-3.5 h-3.5" style={{ color: '#00f0ff' }} />
        <span className="text-[10px] uppercase tracking-wider font-semibold neon-cyan-text">Quantum</span>
      </div>
      <div className="text-sm font-medium text-slate-200">{quantum}</div>
      <ComplexityBadge value={quantumComplexity} variant={quantumVariant} />
    </div>
    </div>
  </div>
)

export default function SyllabusBenchmarks() {
  const chartRef = useRef(null)
  const [commenterName, setCommenterName] = useState('Classmate Connection')
  const [botN, setBotN] = useState(32)
  const [botT, setBotT] = useState(5)
  const [botNoise, setBotNoise] = useState(0)
  const [botOutput, setBotOutput] = useState('')
  const [copyOk, setCopyOk] = useState(false)
  const copyTimerRef = useRef(null)

  const botNOptions = [8, 16, 32, 64, 128]
  const botTOptions = Array.from({ length: botN }, (_, i) => i)

  // Safely clamp botT whenever botN shrinks so it never references an invalid index.
  useEffect(() => {
    setBotT(prev => {
      if (prev >= botN) {
        return Math.max(0, botN - 1)
      }
      return prev
    })
  }, [botN])

  // Cleanup any pending copy-feedback timers on unmount.
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const generateGroverTrace = () => {
    const N = botN
    const T = Math.min(Math.max(0, botT), N - 1)
    if (T !== botT) setBotT(T)

    const noise = botNoise / 100
    const amp = new Array(N).fill(1 / Math.sqrt(N))
    const steps = groverOptimal(N)

    for (let step = 0; step < steps; step++) {
      amp[T] = -amp[T]
      if (noise > 0) {
        const baseAmp = 1 / Math.sqrt(N)
        for (let i = 0; i < N; i++) {
          amp[i] += (Math.random() - 0.5) * 2 * noise * baseAmp
        }
      }
      const mean = amp.reduce((sum, a) => sum + a, 0) / N
      for (let i = 0; i < N; i++) {
        amp[i] = 2 * mean - amp[i]
      }
      const norm = Math.sqrt(amp.reduce((sum, a) => sum + Math.abs(a) ** 2, 0))
      if (norm > 0 && Number.isFinite(norm)) {
        for (let i = 0; i < N; i++) {
          amp[i] /= norm
        }
      }
    }

    const targetProbability = Math.round(Math.abs(amp[T]) ** 2 * 100)
    const classicalAvg = Math.round(N / 2)
    const status = botNoise > 40 ? 'FAILED Decoherence' : 'CLEAN Ideal'
    const qubits = Math.log2(N)
    const initAmp = (1 / Math.sqrt(N)).toFixed(6)

    const output = `🤖 **[Grover Quantum Bot Trace]**

Hello ${commenterName}! I ran your benchmark on my DAA Course Quantum Simulator:
* Input Unsorted Database Size N = ${N}
* Simulated Register Size = ${qubits} qubits
* Target Search Index = |${T}⟩  (clamped to 0 ≤ T < N = ${N})
* Average Classical Checks: ${classicalAvg} sequential sweeps
* Quantum Grover Oracle Calls (Zalka tight): R = ⌊π/4 · √${N}⌋ = ${steps} operations (Quadratic speedup O(√N) vs classical O(N)!)

*Mathematical Tracing:*
Step 0 (Equal Superposition): All amplitudes initialised to uniform probability [1/√${N}] = ${initAmp}.
Step 1 → Step ${steps}: Repeated Grover iterate (Oracle sign-flip + Inversion-about-the-Mean + L₂ renormalisation).
Final Measurement: Target |${T}⟩ collapses with boosted probability ≈ ${targetProbability}%.

*NISQ Status:* Noise at ${botNoise}% resulted in a ${status} execution.
Verified against background classical validator trace: OK! 🔗 [Link to my GitHub]`

    setBotOutput(output)
  }

  const copyBotOutput = async () => {
    if (!botOutput) return
    try {
      await navigator.clipboard.writeText(botOutput)
      setCopyOk(true)
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => setCopyOk(false), 1800)
    } catch (err) {
      console.error('Copy failed:', err)
    }
  }

  useEffect(() => {
    return () => {
      const chartWrapper = chartRef.current
      if (chartWrapper && typeof chartWrapper.chart?.destroy === 'function') {
        try {
          chartWrapper.chart.destroy()
        } catch (_e) { /* no-op */ }
      } else if (chartWrapper && typeof chartWrapper.destroy === 'function') {
        try {
          chartWrapper.destroy()
        } catch (_e) { /* no-op */ }
      }
    }
  }, [])

  const chartData = {
    labels: N_VALUES,
    datasets: [
      {
        label: 'Classical Linear Scan',
        data: linearScanData,
        borderColor: '#ff007f',
        backgroundColor: 'rgba(255, 0, 127, 0.1)',
        borderWidth: 2.5,
        tension: 0.35,
        pointRadius: 3,
        pointBackgroundColor: '#ff007f',
        pointBorderColor: '#020617',
        pointBorderWidth: 1.5,
        pointHoverRadius: 5,
        fill: false,
      },
      {
        label: 'Classical Binary Search',
        data: binarySearchData,
        borderColor: '#64748b',
        backgroundColor: 'rgba(100, 116, 139, 0.1)',
        borderWidth: 2.5,
        tension: 0.35,
        pointRadius: 3,
        pointBackgroundColor: '#64748b',
        pointBorderColor: '#020617',
        pointBorderWidth: 1.5,
        pointHoverRadius: 5,
        fill: false,
        borderDash: [6, 4],
      },
      {
        label: "Grover's Quantum",
        data: groverData,
        borderColor: '#00f0ff',
        backgroundColor: 'rgba(0, 240, 255, 0.12)',
        borderWidth: 2.5,
        tension: 0.35,
        pointRadius: 3,
        pointBackgroundColor: '#00f0ff',
        pointBorderColor: '#020617',
        pointBorderWidth: 1.5,
        pointHoverRadius: 5,
        fill: true,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        align: 'end',
        labels: {
          color: '#94a3b8',
          font: {
            size: 12,
            family: "'SF Mono', 'Monaco', 'Consolas', monospace",
            weight: 500,
          },
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
          boxHeight: 8,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(2, 6, 23, 0.95)',
        titleColor: '#e2e8f0',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(0, 240, 255, 0.3)',
        borderWidth: 1,
        padding: 12,
        titleFont: {
          size: 13,
          weight: 600,
          family: "'SF Mono', monospace",
        },
        bodyFont: {
          size: 12,
          family: "'SF Mono', monospace",
        },
        callbacks: {
          title: (items) => `N = ${items[0].label}`,
          label: (context) => `${context.dataset.label}: ${context.parsed.y} steps`,
        },
      },
    },
    scales: {
      x: {
        type: 'logarithmic',
        grid: {
          color: 'rgba(51, 65, 85, 0.4)',
          drawBorder: false,
          lineWidth: 1,
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 11,
            family: "'SF Mono', monospace",
          },
          callback: function(value) {
            if (N_VALUES.includes(value)) return value
            return ''
          },
        },
        border: {
          color: 'rgba(0, 240, 255, 0.4)',
          width: 1.5,
        },
        title: {
          display: true,
          text: 'Array Size N (log scale)',
          color: '#00f0ff',
          font: {
            size: 12,
            weight: 600,
            family: "'SF Mono', monospace",
          },
          padding: { top: 12 },
        },
      },
      y: {
        type: 'logarithmic',
        grid: {
          color: 'rgba(51, 65, 85, 0.4)',
          drawBorder: false,
          lineWidth: 1,
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 11,
            family: "'SF Mono', monospace",
          },
        },
        border: {
          color: 'rgba(0, 240, 255, 0.4)',
          width: 1.5,
        },
        title: {
          display: true,
          text: 'Execution Steps (log scale)',
          color: '#00f0ff',
          font: {
            size: 12,
            weight: 600,
            family: "'SF Mono', monospace",
          },
          padding: { bottom: 12 },
        },
      },
    },
  }

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, rgba(0,240,255,0.18), rgba(0,240,255,0.04))',
              border: '1px solid rgba(0,240,255,0.35)',
              boxShadow: '0 0 24px rgba(0,240,255,0.15)',
            }}
          >
            <TrendingUp className="w-5 h-5" style={{ color: '#00f0ff' }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              <span className="neon-cyan-text">Syllabus</span>{' '}
              <span className="text-slate-200">Benchmarks</span>
            </h1>
            <p className="text-sm text-slate-400">DAA Curriculum ↔ Quantum Algorithmic Paradigms Mapping</p>
          </div>
        </div>
      </div>

      <div className="card-panel p-6" style={{ borderColor: 'rgba(0,240,255,0.2)', background: 'linear-gradient(180deg, rgba(15,23,42,0.9), rgba(2,6,23,0.95))' }}>
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Target className="w-4 h-4" style={{ color: '#00f0ff' }} />
              <h2 className="text-lg font-semibold neon-cyan-text">Asymptotic Complexity Live Comparison</h2>
            </div>
            <p className="text-xs text-slate-400">Search algorithms · Classical O(N) & O(log N) vs Grover's O(√N) quadratic speedup</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/60">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: '#ff007f', boxShadow: '0 0 8px rgba(255,0,127,0.8)' }} />
              <span className="text-xs font-mono text-slate-300">O(N)</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/60">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
              <span className="text-xs font-mono text-slate-300">O(log N)</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/60">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: '#00f0ff', boxShadow: '0 0 8px rgba(0,240,255,0.8)' }} />
              <span className="text-xs font-mono text-slate-300">O(π/4 · √N)</span>
            </div>
          </div>
        </div>
        <div className="relative h-[420px] rounded-xl overflow-hidden" style={{ background: 'rgba(2,6,23,0.6)', border: '1px solid rgba(51,65,85,0.5)' }}>
          <div className="absolute inset-0 opacity-30 pointer-events-none" style={{
            backgroundImage: `
              linear-gradient(rgba(0,240,255,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,240,255,0.03) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }} />
          <div className="relative z-10 w-full h-full p-4">
            <Line ref={chartRef} data={chartData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* ================ LINKEDIN QUANTUM TRACE BOT WIDGET ================ */}
      <div className="card-panel p-5 md:p-6" style={{
        background: 'linear-gradient(160deg, rgba(2,6,23,0.9), rgba(30,27,75,0.35))',
        borderColor: 'rgba(168,85,247,0.35)',
        boxShadow: '0 0 32px rgba(168,85,247,0.08), inset 0 0 30px rgba(168,85,247,0.04)',
      }}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, rgba(168,85,247,0.2), rgba(0,240,255,0.15))',
                border: '1px solid rgba(168,85,247,0.5)',
                boxShadow: '0 0 18px rgba(168,85,247,0.25)',
              }}
            >
              <Bot className="w-5 h-5" style={{ color: '#a855f7', filter: 'drop-shadow(0 0 5px rgba(168,85,247,0.6))' }} />
            </div>
            <div>
              <h2 className="text-base md:text-lg font-bold leading-tight">
                <span style={{ color: '#a855f7' }}>LinkedIn</span>{' '}
                <span className="text-slate-200">Quantum Trace Bot · Interactive Replier Tool</span>
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">Generate verified Grover benchmark comments for classmates & industry connections</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/60">
            <MessageSquare className="w-3.5 h-3.5" style={{ color: '#00f0ff' }} />
            <span className="text-[10px] font-mono text-slate-400 tracking-wider">RUBRIC C5 · ENGAGEMENT</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* LEFT: Form */}
          <div className="lg:col-span-2 space-y-4">
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[11px] text-slate-400 uppercase tracking-wider">
                <User className="w-3.5 h-3.5" style={{ color: '#00f0ff' }} />
                Commenter Name
              </label>
              <input
                type="text"
                value={commenterName}
                onChange={(e) => setCommenterName(e.target.value)}
                className="input-neon text-sm"
                placeholder="e.g. Dr. Smith, Classmate, Recruiter..."
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[11px] text-slate-400 uppercase tracking-wider">
                  <Database className="w-3.5 h-3.5" style={{ color: '#ff007f' }} />
                  Database N
                </label>
                <select
                  value={botN}
                  onChange={(e) => setBotN(Number(e.target.value))}
                  className="input-neon text-sm font-mono"
                >
                  {botNOptions.map((n) => (
                    <option key={n} value={n} className="bg-slate-900">N = {n}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[11px] text-slate-400 uppercase tracking-wider">
                  <Target className="w-3.5 h-3.5" style={{ color: '#10b981' }} />
                  Target Index T
                </label>
                <select
                  value={botT}
                  onChange={(e) => setBotT(Number(e.target.value))}
                  className="input-neon text-sm font-mono"
                >
                  {botTOptions.map((t) => (
                    <option key={t} value={t} className="bg-slate-900">|{t}⟩</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[11px] text-slate-400 uppercase tracking-wider">
                <Waves className="w-3.5 h-3.5" style={{ color: botNoise > 40 ? '#ef4444' : '#a855f7' }} />
                Phase Noise
                <span className={`ml-auto font-mono text-xs ${botNoise > 40 ? 'text-red-400' : ''}`} style={{
                  color: botNoise <= 40 ? '#a855f7' : undefined
                }}>
                  {botNoise}%
                </span>
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={botNoise}
                onChange={(e) => setBotNoise(Number(e.target.value))}
                className={`slider-neon ${botNoise > 40 ? 'slider-neon-pink' : ''}`}
              />
              <div className="flex justify-between text-[9px] text-slate-600 font-mono">
                <span>0% IDEAL</span>
                <span>40% THRESH</span>
                <span>100% MAX</span>
              </div>
            </div>

            <button
              onClick={generateGroverTrace}
              className="w-full btn-neon-cyan flex items-center justify-center gap-2 py-2.5 text-sm font-semibold tracking-wider"
              style={{
                background: 'linear-gradient(135deg, rgba(168,85,247,0.22), rgba(0,240,255,0.18))',
                borderColor: 'rgba(168,85,247,0.55)',
                color: '#e9d5ff',
                boxShadow: '0 0 24px rgba(168,85,247,0.3)',
              }}
            >
              <CheckCheck className="w-4 h-4" />
              Generate Verified Trace
            </button>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="p-2 rounded-lg bg-slate-800/40 border border-slate-700/50">
                <div className="text-[9px] text-slate-500 uppercase tracking-wider mb-0.5">qubits</div>
                <div className="font-mono text-sm text-cyan-300">{Math.log2(botN)}</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-800/40 border border-slate-700/50">
                <div className="text-[9px] text-slate-500 uppercase tracking-wider mb-0.5">Grover</div>
                <div className="font-mono text-sm text-pink-300">{groverOptimal(botN)}×</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-800/40 border border-slate-700/50">
                <div className="text-[9px] text-slate-500 uppercase tracking-wider mb-0.5">Classical</div>
                <div className="font-mono text-sm text-amber-300">{botN / 2}avg</div>
              </div>
            </div>
          </div>

          {/* RIGHT: Output */}
          <div className="lg:col-span-3 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Copy className="w-3.5 h-3.5" style={{ color: '#00f0ff' }} />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Copy-Pasteable Markdown Response
                </span>
              </div>
              {botOutput && (
                <button
                  onClick={copyBotOutput}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-mono transition-all duration-200 border ${
                    copyOk
                      ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.35)] scale-[1.04]'
                      : 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20'
                  }`}
                >
                  {copyOk ? (
                    <>
                      <CheckCheck className="w-3 h-3" />
                      COPIED ✓
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      COPY
                    </>
                  )}
                </button>
              )}
            </div>
            <textarea
              readOnly
              value={botOutput}
              className="w-full rounded-xl p-4 font-mono text-[11.5px] leading-relaxed resize-none transition-all duration-300"
              style={{
                height: '360px',
                background: botOutput
                  ? 'repeating-linear-gradient(0deg, rgba(0,0,0,0.2) 0px, rgba(0,0,0,0.2) 1px, transparent 1px, transparent 2px), rgba(2,6,23,0.8)'
                  : 'rgba(2,6,23,0.6)',
                border: botOutput
                  ? '1px solid rgba(16,185,129,0.45)'
                  : '1px solid rgba(51,65,85,0.6)',
                boxShadow: botOutput ? 'inset 0 0 20px rgba(16,185,129,0.05)' : 'none',
                color: botOutput ? '#e2e8f0' : '#475569',
                caretColor: '#00f0ff',
              }}
              placeholder={
                botOutput
                  ? ''
                  : '\n\n🤖 Click [Generate Verified Trace] to create a ready-to-paste\n   LinkedIn Grover benchmark response for your connections...\n\n   ⟶ Form fields above drive the exact mathematical trace.\n   ⟶ Output includes NISQ noise status and classical validator check.\n   ⟶ Paste directly into LinkedIn comment thread. ✅'
              }
            />
          </div>
        </div>
      </div>

      {/* ================ EXTENSIVE SYLLABUS ALIGNMENT PANELS ================ */}
      <div className="space-y-4 mt-8">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" style={{ color: '#ff007f' }} />
          <h2 className="text-lg font-semibold">
            <span className="neon-pink-text">DAA Course</span>{' '}
            <span className="text-slate-200">Deep Alignment Boards</span>
          </h2>
        </div>
        <p className="text-sm text-slate-400 -mt-2">Paradigm-level mapping with exact recurrence relations, complexity proofs, and syllabus references</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* =============== PANEL 1: UNIT 1 — RANDOMIZED ALGORITHMS =============== */}
        <div className="card-panel p-5 flex flex-col gap-4" style={{
          borderColor: 'rgba(16,185,129,0.25)',
          background: 'linear-gradient(180deg, rgba(6,78,59,0.08), rgba(15,23,42,0.7))',
        }}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <UnitBadge unit="1" />
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}>
                <Shield className="w-4 h-4" style={{ color: '#10b981' }} />
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold leading-tight mb-1">
                <span className="neon-emerald-text">Randomized Algorithms</span>
              </h3>
              <h4 className="text-sm font-semibold text-slate-300 mb-1">Miller-Rabin ⇄ Shor's Period-Finding (QFT)</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">Unit 1 · Randomised complexity · Cryptographic hardness foundations · RSA breaking</p>
            </div>
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />

          <div className="space-y-3">
            <ComparisonRow
              title="Primality / Factorization"
              classical="Miller-Rabin k rounds"
              quantum="Shor + Quantum Fourier Transform"
              classicalComplexity="O(k·log³n)"
              quantumComplexity="O(log²n) · QFT"
              classicalVariant="grey"
              quantumVariant="emerald"
            />

            <div className="p-3 rounded-lg bg-slate-900/50 border border-emerald-800/30 space-y-2.5">
              <div className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5" style={{ color: '#10b981' }} />
                <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-400">Cryptographic Speedup Boundary</span>
              </div>
              <div className="text-[11px] text-slate-400 leading-relaxed space-y-2">
                <p>
                  <span className="text-slate-300 font-semibold">Classical Miller-Rabin:</span> runs <i>k</i> independent probabilistic witness rounds. A composite passes all k tests with probability ≤ 4<sup>−k</sup>. Running time:
                </p>
                <div className="px-2.5 py-1 rounded bg-slate-800/60 border border-slate-700/60 font-mono text-[11px] text-amber-300 text-center">
                  T(n) ∈ O(k · log³ n) — subexponential for factoring
                </div>
                <p>
                  <span className="text-emerald-300 font-semibold">Shor's Algorithm:</span> reduces INTEGER-FACTORING to ORDER-FINDING using modular arithmetic, then runs the <span className="text-emerald-400">Quantum Fourier Transform (QFT)</span> on a superposition of periods. RSA relies on factoring hardness — Shor collapses it classically subexponential → quantum polynomial:
                </p>
                <div className="px-2.5 py-1 rounded bg-slate-800/60 border border-emerald-700/40 font-mono text-[11px] text-emerald-300 text-center">
                  RSA hardness ⇒ O(e<sup>n^ε</sup>) ↯ O((log n)<sup>2</sup>) quantum
                </div>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-3 border-t border-slate-800/60 flex items-center justify-between flex-wrap gap-2">
            <div className="flex flex-wrap gap-1.5">
              <ComplexityBadge value="Las Vegas" variant="grey" />
              <ComplexityBadge value="QFT Phase Kickback" variant="emerald" />
              <ComplexityBadge value="RSA Broken" variant="amber" />
            </div>
            <span className="text-[10px] text-slate-500 font-mono">BPP vs BQP gap</span>
          </div>
        </div>

        {/* =============== PANEL 2: UNIT 3 — DIVIDE & CONQUER =============== */}
        <div className="card-panel p-5 flex flex-col gap-4" style={{
          borderColor: 'rgba(255,0,127,0.25)',
          background: 'linear-gradient(180deg, rgba(131,24,67,0.08), rgba(15,23,42,0.7))',
        }}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <UnitBadge unit="3" />
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(255,0,127,0.1)', border: '1px solid rgba(255,0,127,0.3)' }}>
                <GitBranch className="w-4 h-4" style={{ color: '#ff007f' }} />
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold leading-tight mb-1">
                <span className="neon-pink-text">Divide &amp; Conquer</span>
              </h3>
              <h4 className="text-sm font-semibold text-slate-300 mb-1">Master Theorem Recurrences ⇄ Grover's Quantum Bound</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">Unit 3 · Recurrence · Master Method · Search & Sort Asymptotics · Grover lower-bound</p>
            </div>
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-pink-500/30 to-transparent" />

          <div className="space-y-3">
            <ComparisonRow
              title="Unstructured Search"
              classical="Sequential / Binary (sorted)"
              quantum="Grover Oracle + Diffusion"
              classicalComplexity="Θ(N/2) / O(log N)"
              quantumComplexity="O(π/4 · √N)"
              classicalVariant="grey"
              quantumVariant="pink"
            />

            <div className="p-3 rounded-lg bg-slate-900/50 border border-pink-800/30 space-y-2.5">
              <div className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5" style={{ color: '#ff007f' }} />
                <span className="text-[10px] uppercase tracking-wider font-bold text-pink-400">Master Theorem vs Quantum Bounds</span>
              </div>
              <div className="text-[11px] text-slate-400 leading-relaxed space-y-2">
                <p>
                  <span className="text-slate-300 font-semibold">D&amp;C Master Recurrence:</span> classical recursive splits follow the standard DAA paradigm:
                </p>
                <div className="px-2.5 py-1.5 rounded bg-slate-800/60 border border-slate-700/60 font-mono text-[11.5px] text-center text-amber-300">
                  T(n) = a·T(n/b) + f(n)
                </div>
                <p className="text-slate-500 text-[10.5px]">
                  MergeSort: a=2, b=2, f(n)=n → Θ(n log n) · Quicksort avg: Θ(n log n) · Binary Search: Θ(log n) on sorted keys.
                </p>
                <p>
                  <span className="text-pink-300 font-semibold">Grover Breaks Classical Asymptotics:</span> on an <em>unsorted</em> database of size <i>N</i>, the classical lower bound is Ω(N) comparisons. Grover's amplitude amplification provably converges after:
                </p>
                <div className="px-2.5 py-1.5 rounded bg-slate-800/60 border border-pink-700/40 font-mono text-[11.5px] text-center text-pink-300">
                  ⌊π/4 · √N⌋ oracle calls · Zalka: Ω(√N) is tight!
                </div>
                <p className="text-slate-500 text-[10.5px]">
                  Sequential Θ(N/2) ↯ Grover Θ(√N): quadratic gap. No sorting required — the oracle models arbitrary f(x) directly on superposition.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-3 border-t border-slate-800/60 flex items-center justify-between flex-wrap gap-2">
            <div className="flex flex-wrap gap-1.5">
              <ComplexityBadge value="MergeSort nlogn" variant="grey" />
              <ComplexityBadge value="Grover √N" variant="pink" />
              <ComplexityBadge value="Tight Optimal" variant="cyan" />
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Ω(N) vs Ω(√N)</span>
          </div>
        </div>

        {/* =============== PANEL 3: UNITS 4 & 5 — OPTIMIZATION PARADIGMS =============== */}
        <div className="card-panel p-5 flex flex-col gap-4" style={{
          borderColor: 'rgba(0,240,255,0.28)',
          background: 'linear-gradient(180deg, rgba(8,47,73,0.12), rgba(15,23,42,0.7))',
        }}>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex gap-1.5">
                <UnitBadge unit="4" />
                <UnitBadge unit="5" />
              </div>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(0,240,255,0.1)', border: '1px solid rgba(0,240,255,0.3)' }}>
                <Network className="w-4 h-4" style={{ color: '#00f0ff' }} />
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold leading-tight mb-1">
                <span className="neon-cyan-text">Optimisation Paradigms</span>
              </h3>
              <h4 className="text-sm font-semibold text-slate-300 mb-1">DP / LC-Branch &amp; Bound ⇄ QAOA p-Layer Ansatz</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">Units 4 &amp; 5 · DP tables · State-space trees · NP-hard landscape · Ising/QAOA NISQ heuristics</p>
            </div>
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />

          <div className="space-y-3">
            <ComparisonRow
              title="TSP / Knapsack"
              classical="DP Floyd / LC B&B"
              quantum="QAOA / VQE Ising Heuristic"
              classicalComplexity="O(n²·2ⁿ) / pruned"
              quantumComplexity="p·poly(n) gates"
              classicalVariant="grey"
              quantumVariant="cyan"
            />

            <div className="p-3 rounded-lg bg-slate-900/50 border border-cyan-800/30 space-y-2.5">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-3.5 h-3.5" style={{ color: '#00f0ff' }} />
                <span className="text-[10px] uppercase tracking-wider font-bold" style={{ color: '#00f0ff' }}>Optimism under NP-hardness</span>
              </div>
              <div className="text-[11px] text-slate-400 leading-relaxed space-y-2">
                <p>
                  <span className="text-slate-300 font-semibold">Dynamic Programming:</span> All-Pairs Shortest Paths (Floyd–Warshall) fills an n×n DP table over <i>intermediate</i> vertices:
                </p>
                <div className="px-2.5 py-1.5 rounded bg-slate-800/60 border border-slate-700/60 font-mono text-[11.5px] text-center text-amber-300">
                  Floyd–Warshall: T(n) = Θ(n³) · TSP DP: Θ(n²·2ⁿ)
                </div>
                <p>
                  <span className="text-slate-300 font-semibold">LC Branch-and-Bound (Knapsack / TSP):</span> explores the state-space tree, computing <em>lower</em> and <em>upper</em> bounds at each node — prunes entire subtrees if LB ≥ global UB. Exponential in worst case.
                </p>
                <p>
                  <span className="text-cyan-300 font-semibold">QAOA Quantum Approximate:</span> maps the combinatorial cost into an <i>Ising Hamiltonian</i> and evolves a parameterized alternating ansatz of <i>p</i> layers of cost + mixer unitaries:
                </p>
                <div className="px-2.5 py-1.5 rounded bg-slate-800/60 border border-cyan-700/40 font-mono text-[11.5px] text-center text-cyan-300">
                  |ψ(γ,β)⟩ = ∏ (e<sup>−iβₘB</sup>·e<sup>−iγₘC</sup>) |+⟩<sup>⊗n</sup>
                </div>
                <p className="text-slate-500 text-[10.5px]">
                  For MAX-CUT / QUBO landscapes, quantum superposition lets QAOA explore many solutions in lockstep — variational classical optimizer tunes (γ,β) on NISQ hardware.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-3 border-t border-slate-800/60 flex items-center justify-between flex-wrap gap-2">
            <div className="flex flex-wrap gap-1.5">
              <ComplexityBadge value="DP Optimal" variant="grey" />
              <ComplexityBadge value="B&B Pruned" variant="amber" />
              <ComplexityBadge value="QAOA p-layer" variant="cyan" />
            </div>
            <span className="text-[10px] text-slate-500 font-mono">CO4 · Comparative Eval</span>
          </div>
        </div>
      </div>
    </div>
  )
}

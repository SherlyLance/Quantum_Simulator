import { useState, useEffect, useRef, useCallback } from 'react'
import { Waves, Zap, AlertTriangle, ChevronRight, Activity, Droplets, Info } from 'lucide-react'

export default function NonlinearFrontier() {
  const canvasRef = useRef(null)
  const animationRef = useRef(null)
  const timeRef = useRef(0)
  const tweenIntervalRef = useRef(null)
  const justWarnedTimerRef = useRef(null)
  const [carlemanOn, setCarlemanOn] = useState(false)
  const [displayedLoss, setDisplayedLoss] = useState(0)
  const [warningPulseActive, setWarningPulseActive] = useState(false)
  const [showInfoTooltip, setShowInfoTooltip] = useState(false)

  const targetLoss = carlemanOn ? 75 : 0

  // Single writer: tween displayedLoss every 20ms. No intermediate double-render.
  // Also: gate the warning-pulse animation — 5s only after newly entering warning.
  useEffect(() => {
    tweenIntervalRef.current = setInterval(() => {
      setDisplayedLoss(prev => {
        const diff = targetLoss - prev
        const next = Math.abs(diff) < 0.5 ? targetLoss : prev + diff * 0.08
        const prevWarn = prev > 50
        const nextWarn = next > 50
        if (!prevWarn && nextWarn) {
          setWarningPulseActive(true)
          if (justWarnedTimerRef.current) clearTimeout(justWarnedTimerRef.current)
          justWarnedTimerRef.current = setTimeout(() => setWarningPulseActive(false), 5000)
        } else if (prevWarn && !nextWarn) {
          setWarningPulseActive(false)
          if (justWarnedTimerRef.current) {
            clearTimeout(justWarnedTimerRef.current)
            justWarnedTimerRef.current = null
          }
        }
        return next
      })
    }, 20)
    return () => {
      if (tweenIntervalRef.current) clearInterval(tweenIntervalRef.current)
      if (justWarnedTimerRef.current) clearTimeout(justWarnedTimerRef.current)
    }
  }, [targetLoss])

  const getFlowVector = useCallback((x, y, width, height, time, linear) => {
    const nx = x / width
    const ny = y / height
    const cx = width / 2
    const cy = height / 2

    if (linear) {
      const baseAngle = (nx - 0.5) * 0.4
      const speed = 1.2
      return {
        vx: Math.cos(baseAngle) * speed,
        vy: Math.sin(baseAngle) * speed + (ny - 0.5) * 0.3
      }
    }

    const dx = x - cx
    const dy = y - cy
    const dist = Math.sqrt(dx * dx + dy * dy)
    const normDist = dist / Math.min(width, height)

    let vx = 0
    let vy = 0

    const vortexCount = 4
    for (let i = 0; i < vortexCount; i++) {
      const angle = (i / vortexCount) * Math.PI * 2 + time * 0.3
      const radius = Math.min(width, height) * 0.28
      const vcx = cx + Math.cos(angle + time * 0.15 * (i % 2 === 0 ? 1 : -1)) * radius
      const vcy = cy + Math.sin(angle + time * 0.15 * (i % 2 === 0 ? 1 : -1)) * radius
      const vdx = x - vcx
      const vdy = y - vcy
      const vdist = Math.sqrt(vdx * vdx + vdy * vdy) + 1
      const strength = 2.5 / (vdist * 0.012 + 0.5)
      const swirl = i % 2 === 0 ? 1 : -1
      vx += (-vdy / vdist) * strength * swirl
      vy += (vdx / vdist) * strength * swirl
    }

    vx += Math.sin(nx * 6 + time * 0.8) * 1.5 + Math.cos(ny * 9 + time * 0.6) * 0.8
    vy += Math.cos(nx * 7 - time * 0.7) * 1.2 + Math.sin(ny * 5 + time * 0.9) * 0.6

    const edgePush = Math.sin(normDist * Math.PI * 3 + time * 0.5) * 0.8
    vx += (nx - 0.5) * edgePush
    vy += (ny - 0.5) * edgePush * 0.5

    const mag = Math.sqrt(vx * vx + vy * vy)
    if (mag > 5) {
      vx = (vx / mag) * 5
      vy = (vy / mag) * 5
    }

    return { vx, vy }
  }, [])

  const drawArrow = (ctx, x, y, vx, vy, scale, color) => {
    const length = Math.sqrt(vx * vx + vy * vy)
    if (length < 0.1) return
    const endX = x + vx * scale
    const endY = y + vy * scale
    const arrowLen = Math.min(length * scale, 10)
    const angle = Math.atan2(vy, vx)
    const alpha = Math.min(0.4 + length * 0.12, 1)

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.strokeStyle = color
    ctx.fillStyle = color
    ctx.lineWidth = 1.3

    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(endX, endY)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(endX, endY)
    ctx.lineTo(endX - arrowLen * Math.cos(angle - Math.PI / 6), endY - arrowLen * Math.sin(angle - Math.PI / 6))
    ctx.lineTo(endX - arrowLen * Math.cos(angle + Math.PI / 6), endY - arrowLen * Math.sin(angle + Math.PI / 6))
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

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

      timeRef.current += 0.016
      const t = timeRef.current

      ctx.fillStyle = carlemanOn
        ? 'rgba(2, 6, 23, 0.18)'
        : 'rgba(2, 6, 23, 0.22)'
      ctx.fillRect(0, 0, W, H)

      const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.5, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.6)
      if (carlemanOn) {
        bgGrad.addColorStop(0, 'rgba(0, 240, 255, 0.03)')
        bgGrad.addColorStop(1, 'rgba(168, 85, 247, 0.02)')
      } else {
        bgGrad.addColorStop(0, 'rgba(255, 0, 127, 0.04)')
        bgGrad.addColorStop(1, 'rgba(0, 240, 255, 0.02)')
      }
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, W, H)

      const spacing = 28
      const arrowScale = 4.5
      const cols = Math.ceil(W / spacing)
      const rows = Math.ceil(H / spacing)

      for (let i = 0; i <= rows; i++) {
        for (let j = 0; j <= cols; j++) {
          const x = j * spacing + spacing / 2
          const y = i * spacing + spacing / 2
          const { vx, vy } = getFlowVector(x, y, W, H, t, carlemanOn)

          const mag = Math.sqrt(vx * vx + vy * vy)

          let color
          if (carlemanOn) {
            const hue = 185 + (j / cols) * 30
            color = `hsla(${hue}, 100%, ${55 + mag * 5}%, 0.9)`
          } else {
            const hue = 310 + (i / rows) * 60
            color = `hsla(${hue}, 95%, ${50 + mag * 4}%, 0.9)`
          }

          drawArrow(ctx, x, y, vx, vy, arrowScale, color)
        }
      }

      if (carlemanOn) {
        const streamCount = 5
        for (let s = 0; s < streamCount; s++) {
          ctx.beginPath()
          const startY = (s + 1) * (H / (streamCount + 1))
          const startX = 10
          let px = startX
          let py = startY
          ctx.moveTo(px, py)
          for (let step = 0; step < 120; step++) {
            const { vx, vy } = getFlowVector(px, py, W, H, t * 0.5, true)
            px += vx * 2.5
            py += vy * 2.5
            if (px > W || py < 0 || py > H) break
            ctx.lineTo(px, py)
          }
          const sAlpha = 0.25
          ctx.strokeStyle = `rgba(0, 240, 255, ${sAlpha})`
          ctx.lineWidth = 1
          ctx.stroke()
        }
      } else {
        const vortices = [
          { x: W * 0.3, y: H * 0.35, r: 70, rot: t * 1.2, dir: 1 },
          { x: W * 0.7, y: H * 0.6, r: 60, rot: -t * 1.4, dir: -1 },
          { x: W * 0.5, y: H * 0.75, r: 55, rot: t * 1.6, dir: 1 },
        ]
        vortices.forEach(v => {
          ctx.save()
          ctx.translate(v.x, v.y)
          for (let ring = 1; ring <= 3; ring++) {
            ctx.beginPath()
            ctx.globalAlpha = 0.12 / ring
            const rr = v.r * (ring * 0.5)
            ctx.arc(0, 0, rr, 0, Math.PI * 2)
            const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rr)
            grad.addColorStop(0, 'rgba(255, 0, 127, 0.2)')
            grad.addColorStop(1, 'rgba(0, 240, 255, 0)')
            ctx.fillStyle = grad
            ctx.fill()
          }
          ctx.restore()
        })
      }

      animationRef.current = requestAnimationFrame(render)
    }

    render()

    return () => {
      running = false
      window.removeEventListener('resize', resize)
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [carlemanOn, getFlowVector])

  const lossPercent = Math.round(displayedLoss)
  const isWarning = displayedLoss > 50

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Waves className="w-7 h-7" style={{ color: '#00f0ff', filter: 'drop-shadow(0 0 8px rgba(0,240,255,0.6))' }} />
            <span className="text-[11px] text-slate-500 uppercase tracking-[0.25em]">Module 03</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            <span className="neon-cyan-text">Nonlinear</span>{' '}
            <span className="text-slate-200">Frontier</span>
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Fluid dynamics & Carleman linearization — accuracy tradeoff simulator
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: carlemanOn ? '#10b981' : '#ff007f' }} />
          <span className="text-slate-400">Flow Engine:</span>
          <span className={carlemanOn ? 'neon-emerald-text font-medium' : 'neon-pink-text font-medium'}>
            {carlemanOn ? 'LINEAR (Carleman)' : 'NONLINEAR (Navier-Stokes)'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 space-y-5">
          <div className="card-panel p-3 relative overflow-hidden" style={{
            background: 'linear-gradient(135deg, rgba(0,240,255,0.04), rgba(255,0,127,0.03))'
          }}>
            <div className="flex items-center justify-between mb-3 px-2">
              <div className="flex items-center gap-2">
                <Droplets className="w-4 h-4" style={{ color: carlemanOn ? '#00f0ff' : '#ff007f' }} />
                <span className="text-xs font-medium tracking-wider uppercase text-slate-400">
                  Flow Field Vector Visualization
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-500">
                <Activity className="w-3 h-3" />
                <span>60 FPS</span>
                <span className="w-1 h-1 rounded-full bg-slate-600" />
                <span>{carlemanOn ? 'Laminar' : 'Turbulent'}</span>
              </div>
            </div>
            <div className="relative rounded-lg overflow-hidden border border-slate-800" style={{ aspectRatio: '16/10', background: '#020617' }}>
              <canvas ref={canvasRef} className="w-full h-full block" style={{ display: 'block' }} />
              <div className="absolute top-3 left-3 flex flex-col gap-1">
                <div className="px-2 py-1 rounded text-[10px] font-mono backdrop-blur-sm" style={{
                  background: 'rgba(2, 6, 23, 0.7)',
                  border: `1px solid ${carlemanOn ? 'rgba(0,240,255,0.3)' : 'rgba(255,0,127,0.3)'}`
                }}>
                  <span style={{ color: carlemanOn ? '#00f0ff' : '#ff007f' }}>MODE:</span>{' '}
                  <span className="text-slate-200">{carlemanOn ? 'CARLEMAN' : 'NAVIER-STOKES'}</span>
                </div>
              </div>
              <div className="absolute bottom-3 right-3 px-2 py-1 rounded text-[10px] font-mono backdrop-blur-sm" style={{
                background: 'rgba(2, 6, 23, 0.7)',
                border: '1px solid rgba(100,116,139,0.3)'
              }}>
                <span className="text-slate-500">∇ × ū</span>
                <span className="text-slate-400 ml-2">{carlemanOn ? '≈ 0' : '≠ 0'}</span>
              </div>
            </div>
          </div>

          <div className="card-panel p-5" style={{
            background: 'linear-gradient(135deg, rgba(168,85,247,0.05), rgba(0,240,255,0.03))'
          }}>
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-4 h-4" style={{ color: '#a855f7', filter: 'drop-shadow(0 0 6px rgba(168,85,247,0.6))' }} />
              <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">
                Governing Equations · Navier-Stokes → Carleman Linearization
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="relative p-4 rounded-xl border transition-all duration-500" style={{
                background: carlemanOn
                  ? 'rgba(255, 0, 127, 0.04)'
                  : 'rgba(0, 240, 255, 0.08)',
                borderColor: carlemanOn
                  ? 'rgba(255, 0, 127, 0.2)'
                  : 'rgba(0, 240, 255, 0.35)',
                boxShadow: carlemanOn ? 'none' : '0 0 25px rgba(0, 240, 255, 0.08)'
              }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full" style={{ background: carlemanOn ? '#64748b' : '#00f0ff', boxShadow: carlemanOn ? 'none' : '0 0 8px rgba(0,240,255,0.6)' }} />
                  <span className={`text-[11px] font-semibold tracking-wider uppercase ${carlemanOn ? 'text-slate-500' : 'neon-cyan-text'}`}>
                    Original · FULL NAVIER-STOKES
                  </span>
                </div>
                <div className="font-mono text-sm md:text-base leading-relaxed space-y-2">
                  <div className={`${carlemanOn ? 'text-slate-500' : 'text-slate-200'} transition-colors duration-500`}>
                    <span className={carlemanOn ? '' : 'neon-cyan-text'}>∂ū/∂t</span>
                    <span> + </span>
                    <span className={carlemanOn ? 'line-through decoration-pink-500/60 decoration-2' : 'neon-pink-text'}>(ū·∇)ū</span>
                    <span> = </span>
                    <span>−</span>
                    <span className="text-slate-400">(1/ρ)</span>
                    <span>∇p + </span>
                    <span className="text-slate-400">ν</span>
                    <span>∇²ū</span>
                  </div>
                  <div className={`text-[11px] ${carlemanOn ? 'text-slate-600' : 'text-slate-500'} font-sans mt-3 pt-3 border-t border-slate-800/60`}>
                    <span className={carlemanOn ? '' : 'text-pink-400'}>(ū·∇)ū</span>
                    {carlemanOn ? ' — truncated nonlinear convective term' : ' — nonlinear convective term · drives vortices & turbulence'}
                  </div>
                </div>
              </div>

              <div className="relative flex items-center justify-center lg:hidden">
                <ChevronRight className="w-6 h-6 text-slate-600 rotate-90" />
              </div>
              <div className="hidden lg:flex items-center justify-center">
                <div className="flex flex-col items-center gap-1">
                  <ChevronRight className="w-6 h-6" style={{ color: '#a855f7', filter: 'drop-shadow(0 0 6px rgba(168,85,247,0.5))' }} />
                  <span className="text-[9px] tracking-widest uppercase text-slate-500">Carleman</span>
                </div>
              </div>

              <div className="relative p-4 rounded-xl border transition-all duration-500" style={{
                background: carlemanOn
                  ? 'rgba(16, 185, 129, 0.08)'
                  : 'rgba(100, 116, 139, 0.04)',
                borderColor: carlemanOn
                  ? 'rgba(16, 185, 129, 0.35)'
                  : 'rgba(100, 116, 139, 0.2)',
                boxShadow: carlemanOn ? '0 0 25px rgba(16, 185, 129, 0.08)' : 'none'
              }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full" style={{ background: carlemanOn ? '#10b981' : '#64748b', boxShadow: carlemanOn ? '0 0 8px rgba(16,185,129,0.6)' : 'none' }} />
                  <span className={`text-[11px] font-semibold tracking-wider uppercase ${carlemanOn ? 'neon-emerald-text' : 'text-slate-500'}`}>
                    Linearized · CARLEMAN APPROX
                  </span>
                </div>
                <div className="font-mono text-sm md:text-base leading-relaxed space-y-2">
                  <div className={`${carlemanOn ? 'text-slate-200' : 'text-slate-500'} transition-colors duration-500`}>
                    <span className={carlemanOn ? 'neon-emerald-text' : ''}>dX/dt</span>
                    <span> = </span>
                    <span className={carlemanOn ? 'text-purple-400' : ''}>A</span>
                    <span> · </span>
                    <span>X</span>
                  </div>
                  <div className={`text-[11px] ${carlemanOn ? 'text-slate-400' : 'text-slate-600'} font-sans mt-3 pt-3 border-t border-slate-800/60`}>
                    <span className={carlemanOn ? 'text-emerald-400' : ''}>A</span>
                    {carlemanOn ? ' — finite-dimensional linear state matrix' : ' — linear ODE · infinite modes truncated → accuracy loss'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="xl:col-span-4 space-y-5">
          <div className="relative">
            <div className="card-panel p-5" style={{
              background: 'linear-gradient(180deg, rgba(255,0,127,0.06), rgba(0,240,255,0.03))'
            }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4" style={{ color: '#ff007f', filter: 'drop-shadow(0 0 6px rgba(255,0,127,0.6))' }} />
                  <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">
                    Carleman Controller
                  </span>
                  <div
                    className="relative inline-flex"
                    onMouseEnter={() => setShowInfoTooltip(true)}
                    onMouseLeave={() => setShowInfoTooltip(false)}
                  >
                    <Info
                      className="w-4 h-4 cursor-help transition-all duration-150"
                      style={{
                        color: showInfoTooltip ? '#a855f7' : '#64748b',
                        filter: showInfoTooltip ? 'drop-shadow(0 0 6px rgba(168,85,247,0.6))' : 'none'
                      }}
                    />
                    {/* ========== CARLEMAN MATH TOOLTIP ========== */}
                    <div
                      className={`absolute z-50 w-[min(32rem,92vw)] rounded-xl card-panel p-4 md:p-5 backdrop-blur transition-all duration-200 ${
                        showInfoTooltip ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible translate-y-2 pointer-events-none'
                      }`}
                      style={{
                        bottom: 'calc(100% + 14px)',
                        left: '50%',
                        transform: showInfoTooltip ? 'translateX(-50%)' : 'translateX(-50%) translateY(6px)',
                        transformOrigin: '50% 100%',
                        borderColor: 'rgba(168, 85, 247, 0.45)',
                        background: 'linear-gradient(160deg, rgba(2,6,23,0.97), rgba(88,28,135,0.45))',
                        boxShadow: '0 0 36px rgba(168,85,247,0.25), inset 0 0 22px rgba(168,85,247,0.06)',
                      }}
                    >
                      {/* Caret pointing down at icon */}
                      <div
                        aria-hidden
                        className="absolute left-1/2 -translate-x-1/2 w-3 h-3 rotate-45"
                        style={{
                          bottom: '-6px',
                          background: 'rgba(2,6,23,0.97)',
                          borderRight: '1px solid rgba(168,85,247,0.45)',
                          borderBottom: '1px solid rgba(168,85,247,0.45)',
                        }}
                      />
                      <div
                        className="text-sm font-bold tracking-widest uppercase mb-3 flex items-center gap-2"
                        style={{
                          color: '#a855f7',
                          textShadow: '0 0 10px rgba(168,85,247,0.55)',
                        }}
                      >
                        <Zap className="w-4 h-4" />
                        Carleman Linearisation · Math Deep-Dive
                      </div>

                      {/* Split panel: Nonlinear vs Linear */}
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        {/* LEFT: Nonlinear */}
                        <div className="rounded-lg p-3 border transition-all duration-300" style={{
                          background: carlemanOn ? 'rgba(100,116,139,0.08)' : 'rgba(255,0,127,0.12)',
                          borderColor: carlemanOn ? 'rgba(100,116,139,0.25)' : 'rgba(255,0,127,0.4)',
                        }}>
                          <div className={`text-[10px] uppercase tracking-[0.15em] mb-2 font-bold ${carlemanOn ? 'text-slate-500' : 'text-pink-400'}`}>
                            {carlemanOn ? 'DEACTIVATED' : 'ACTIVE'}
                          </div>
                          <div className="text-[11px] text-slate-400 mb-1.5 leading-tight">Nonlinear convective acceleration:</div>
                          <div className={`font-mono text-[13px] leading-tight ${carlemanOn ? 'text-slate-500 line-through decoration-slate-500/50 decoration-2' : 'text-pink-300'}`}>
                            (ū·∇)ū
                          </div>
                          <div className="text-[9px] mt-2 text-slate-500 leading-snug">
                            {carlemanOn ? '— truncated to fit unitary architecture' : 'Vortex stretching · Energy cascade across scales'}
                          </div>
                        </div>

                        {/* RIGHT: Linear */}
                        <div className="rounded-lg p-3 border transition-all duration-300" style={{
                          background: carlemanOn ? 'rgba(16,185,129,0.12)' : 'rgba(100,116,139,0.06)',
                          borderColor: carlemanOn ? 'rgba(16,185,129,0.45)' : 'rgba(100,116,139,0.25)',
                        }}>
                          <div className={`text-[10px] uppercase tracking-[0.15em] mb-2 font-bold ${carlemanOn ? 'text-emerald-400' : 'text-slate-500'}`}>
                            {carlemanOn ? 'EMBEDDED' : 'DORMANT'}
                          </div>
                          <div className="text-[11px] text-slate-400 mb-1.5 leading-tight">Linearised Koopman-Carleman:</div>
                          <div className={`font-mono text-[12px] leading-tight ${carlemanOn ? 'text-emerald-300' : 'text-slate-500'}`}>
                            dX / dt = A · X
                          </div>
                          <div className="text-[9px] mt-2 text-slate-500 leading-snug">
                            {carlemanOn ? '∞-dim Hilbert embedding — truncated k-order' : 'Quantum unitary: U = e⁻ⁱᴴᵗ'}
                          </div>
                        </div>
                      </div>

                      {/* Explanation */}
                      <div className="space-y-2.5 text-[11px] leading-relaxed text-slate-400 border-t border-purple-800/30 pt-3">
                        <p>
                          Because unitary quantum operations (
                          <span className="font-mono text-cyan-300">U = e<sup>−iHt</sup></span>
                          ) are <span className="text-purple-300 font-semibold">strictly linear</span>,
                          physical nonlinear equations must undergo <span className="text-purple-300 font-semibold">Carleman Linearisation</span>.
                        </p>
                        <p>
                          This projects nonlinear terms onto an <span className="text-cyan-300">infinite Hilbert space</span>.
                          Truncating this system at a finite order (<i>k</i>-order) to run on NISQ hardware introduces an immediate accuracy penalty:
                        </p>
                        <div className="px-3 py-1.5 rounded-lg bg-slate-900/70 border border-pink-500/25 font-mono text-center text-pink-300 text-[11px]">
                          E ∝ O(x<sup>k+1</sup>)
                        </div>
                        <p className="text-slate-500">
                          — shown on the Accuracy Loss Gauge.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-5 py-4 px-1">
                <button
                  onClick={() => setCarlemanOn(!carlemanOn)}
                  className="relative w-full py-5 px-6 rounded-xl font-bold tracking-wider uppercase text-sm transition-all duration-500 border-2"
                  style={{
                    background: carlemanOn
                      ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(0, 240, 255, 0.1))'
                      : 'linear-gradient(135deg, rgba(255, 0, 127, 0.2), rgba(168, 85, 247, 0.1))',
                    borderColor: carlemanOn ? 'rgba(16, 185, 129, 0.6)' : 'rgba(255, 0, 127, 0.6)',
                    boxShadow: carlemanOn
                      ? '0 0 25px rgba(16, 185, 129, 0.35), inset 0 0 25px rgba(0, 240, 255, 0.06)'
                      : '0 0 25px rgba(255, 0, 127, 0.35), inset 0 0 25px rgba(168, 85, 247, 0.06)'
                  }}
                >
                  <div className="flex items-center justify-center gap-3">
                    <span className={carlemanOn ? 'neon-emerald-text' : 'neon-pink-text'}>
                      {carlemanOn ? '⬤ CARLEMAN: ON' : '◯ CARLEMAN: OFF'}
                    </span>
                  </div>
                  <div className="text-[10px] mt-1 tracking-widest" style={{ color: carlemanOn ? 'rgba(16, 185, 129, 0.7)' : 'rgba(255, 0, 127, 0.7)' }}>
                    {carlemanOn ? 'Linear laminar flow active' : 'Full nonlinear simulation'}
                  </div>
                </button>

                <div className="grid grid-cols-3 w-full gap-3 items-start">
                  <div className="col-span-1 flex justify-center">
                    <div className="relative" style={{ height: '220px', width: '46px' }}>
                      <svg viewBox="0 0 46 220" className="w-full h-full">
                        <defs>
                          <linearGradient id="lossGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                            <stop offset="0%" stopColor="#10b981" stopOpacity="0.9" />
                            <stop offset="40%" stopColor="#eab308" stopOpacity="0.9" />
                            <stop offset="75%" stopColor="#f97316" stopOpacity="0.95" />
                            <stop offset="100%" stopColor="#ff007f" stopOpacity="1" />
                          </linearGradient>
                          <linearGradient id="bgGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                            <stop offset="0%" stopColor="rgba(16,185,129,0.15)" />
                            <stop offset="100%" stopColor="rgba(255,0,127,0.15)" />
                          </linearGradient>
                        </defs>

                        <rect x="10" y="15" width="26" height="190" rx="13"
                          fill="url(#bgGrad)"
                          stroke="rgba(100,116,139,0.4)"
                          strokeWidth="1"
                        />

                        {[0, 25, 50, 75, 100].map(v => {
                          const yPos = 205 - (v / 100) * 190
                          return (
                            <g key={v}>
                              <line x1="6" y1={yPos} x2="10" y2={yPos} stroke="rgba(148,163,184,0.5)" strokeWidth="1" />
                              <text x="2" y={yPos + 3} fontSize="8" fill="rgba(148,163,184,0.8)" textAnchor="end" fontFamily="monospace">
                                {v}
                              </text>
                            </g>
                          )
                        })}

                        {(() => {
                          const fillHeight = (displayedLoss / 100) * 184
                          const fillY = 205 - fillHeight
                          if (fillHeight <= 0) return null
                          return (
                            <rect
                              x="13" y={fillY} width="20" height={fillHeight} rx="10"
                              fill="url(#lossGrad)"
                              style={{
                                filter: isWarning ? `drop-shadow(0 0 8px rgba(255,0,127,0.7))` : `drop-shadow(0 0 6px rgba(16,185,129,0.6))`
                              }}
                            />
                          )
                        })()}

                        {(() => {
                          const indicatorY = 205 - (displayedLoss / 100) * 190
                          return (
                            <g style={{ transition: 'all 0.15s ease-out' }}>
                              <line x1="38" y1={indicatorY} x2="46" y2={indicatorY}
                                stroke={isWarning ? '#ff007f' : '#10b981'}
                                strokeWidth="2"
                                style={{ filter: `drop-shadow(0 0 4px ${isWarning ? 'rgba(255,0,127,0.8)' : 'rgba(16,185,129,0.8)'})` }}
                              />
                              <circle cx="36" cy={indicatorY} r="3.5"
                                fill={isWarning ? '#ff007f' : '#10b981'}
                                stroke="#020617"
                                strokeWidth="1.5"
                                style={{ filter: `drop-shadow(0 0 5px ${isWarning ? 'rgba(255,0,127,0.9)' : 'rgba(16,185,129,0.9)'})` }}
                              />
                            </g>
                          )
                        })()}
                      </svg>
                    </div>
                  </div>

                  <div className="col-span-2 flex flex-col justify-between h-full py-1 space-y-4">
                    <div>
                      <div className="text-[10px] tracking-widest uppercase text-slate-500">Information &</div>
                      <div className="text-[10px] tracking-widest uppercase text-slate-500 mb-1">Accuracy Loss</div>
                      <div className="mt-2 flex items-baseline gap-1">
                        <span className="text-4xl font-bold font-mono" style={{
                          color: isWarning ? '#ff007f' : '#10b981',
                          textShadow: isWarning ? '0 0 18px rgba(255,0,127,0.5)' : '0 0 15px rgba(16,185,129,0.4)'
                        }}>
                          {lossPercent}
                        </span>
                        <span className="text-lg font-mono" style={{ color: isWarning ? 'rgba(255,0,127,0.7)' : 'rgba(16,185,129,0.7)' }}>%</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-[10px]">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Nonlinear terms</span>
                        <span className="font-mono" style={{ color: carlemanOn ? '#ff007f' : '#10b981' }}>
                          {carlemanOn ? 'TRUNCATED' : 'FULL'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Flow regime</span>
                        <span className="font-mono" style={{ color: carlemanOn ? '#00f0ff' : '#a855f7' }}>
                          {carlemanOn ? 'LAMINAR' : 'TURBULENT'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Dimensionality</span>
                        <span className="font-mono text-slate-300">
                          {carlemanOn ? 'FINITE' : 'INFINITE'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={`card-panel p-5 transition-all duration-500 ${warningPulseActive ? 'animate-pulse' : ''}`} style={{
            background: isWarning
              ? 'linear-gradient(135deg, rgba(255, 0, 127, 0.1), rgba(249, 115, 22, 0.05))'
              : 'linear-gradient(135deg, rgba(16, 185, 129, 0.06), rgba(0, 240, 255, 0.03))',
            borderColor: isWarning ? 'rgba(255, 0, 127, 0.35)' : 'rgba(16, 185, 129, 0.2)',
            boxShadow: isWarning ? '0 0 30px rgba(255, 0, 127, 0.12)' : 'none'
          }}>
            <div className="flex items-start gap-3">
              {isWarning ? (
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" style={{
                  color: '#ff007f',
                  filter: 'drop-shadow(0 0 8px rgba(255,0,127,0.7))'
                }} />
              ) : (
                <Info className="w-5 h-5 shrink-0 mt-0.5" style={{
                  color: '#10b981',
                  filter: 'drop-shadow(0 0 6px rgba(16,185,129,0.6))'
                }} />
              )}
              <div>
                <div className={`text-xs font-bold tracking-wider uppercase mb-2 ${isWarning ? 'neon-pink-text' : 'neon-emerald-text'}`}>
                  {isWarning ? '⚠ Accuracy Loss Warning' : '✓ Simulation Stable'}
                </div>
                <p className={`text-xs leading-relaxed ${isWarning ? 'text-slate-300' : 'text-slate-400'}`}>
                  {isWarning
                    ? 'Truncating infinite-dimensional Carleman linear terms results in immediate simulation accuracy loss. Nonlinear convective accelerations that drive vortex formation, energy cascade, and turbulent mixing are mathematically eliminated in the truncated state matrix A.'
                    : 'Full Navier-Stokes equations active — all nonlinear convective terms preserved. Vortical structures, energy cascade, and turbulent flow features are simulated with zero truncation error.'}
                </p>
                {isWarning && (
                  <div className="mt-3 p-2.5 rounded-lg text-[11px] font-mono leading-relaxed" style={{
                    background: 'rgba(255,0,127,0.08)',
                    border: '1px solid rgba(255,0,127,0.2)'
                  }}>
                    <span className="text-pink-400">lim</span>
                    <span className="text-slate-400">{' '}N→∞{' '}</span>
                    <span className="text-slate-300">Ā = A{' '}</span>
                    <span className="text-slate-500">· · · </span>
                    <span className="text-pink-400">UNATTAINABLE</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="card-panel p-5" style={{
            background: 'linear-gradient(135deg, rgba(168,85,247,0.05), rgba(255,0,127,0.02))'
          }}>
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-4 h-4" style={{ color: '#a855f7', filter: 'drop-shadow(0 0 6px rgba(168,85,247,0.6))' }} />
              <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">
                Truncation Formula
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg font-mono text-center" style={{
                background: 'rgba(2, 6, 23, 0.6)',
                border: '1px solid rgba(168,85,247,0.25)'
              }}>
                <div className="text-slate-400 text-[10px] mb-1.5 tracking-wider">KOOPMAN-CARLEMAN EMBEDDING</div>
                <div className="text-slate-200">
                  <span className="neon-pink-text">∂</span>
                  <span className="text-purple-300">ₜ</span>
                  <span> x </span>
                  <span className="text-slate-400">=</span>
                  <span> f(x) </span>
                  <span className="text-slate-500">⟶</span>
                  <span> </span>
                  <span className="neon-cyan-text">∂</span>
                  <span className="text-cyan-300">ₜ</span>
                  <span> X </span>
                  <span className="text-slate-400">=</span>
                  <span> </span>
                  <span className="text-purple-400">A</span>
                  <span>X + </span>
                  <span className="text-pink-400 line-through decoration-2">ÂX̂</span>
                </div>
              </div>

              <div className="flex items-start gap-2 p-3 rounded-lg" style={{
                background: 'rgba(255, 0, 127, 0.06)',
                border: '1px solid rgba(255, 0, 127, 0.2)'
              }}>
                <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: '#ff007f', boxShadow: '0 0 6px rgba(255,0,127,0.8)' }} />
                <div>
                  <div className="text-pink-400 font-semibold text-[11px]">Nonlinearity is required</div>
                  <div className="text-slate-400 text-[11px] mt-1 leading-relaxed">
                    The convective term <span className="font-mono text-pink-300">(ū·∇)ū</span> generates the rich vortex stretching, energy cascade across scales, and turbulent intermittency that characterize real fluid flow.
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <div className="p-2.5 rounded-lg text-center" style={{
                  background: 'rgba(0, 240, 255, 0.05)',
                  border: '1px solid rgba(0, 240, 255, 0.15)'
                }}>
                  <div className="text-[10px] text-cyan-400 font-semibold tracking-wider mb-1">VORTICITY</div>
                  <div className="text-lg font-mono" style={{ color: carlemanOn ? '#64748b' : '#00f0ff' }}>
                    {carlemanOn ? '→ 0' : 'ω ≠ 0'}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg text-center" style={{
                  background: 'rgba(168, 85, 247, 0.05)',
                  border: '1px solid rgba(168, 85, 247, 0.15)'
                }}>
                  <div className="text-[10px] text-purple-400 font-semibold tracking-wider mb-1">REYNOLDS</div>
                  <div className="text-lg font-mono" style={{ color: carlemanOn ? '#64748b' : '#a855f7' }}>
                    {carlemanOn ? 'Low' : 'High'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

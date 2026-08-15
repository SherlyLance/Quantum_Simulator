import { NavLink, Outlet } from 'react-router-dom'
import { Zap, Cpu, Waves, LineChart, Atom, Menu, X } from 'lucide-react'
import { useState } from 'react'

const navItems = [
  {
    to: '/arena',
    label: 'Search Arena',
    sub: 'Grover vs CPU',
    Icon: Zap,
  },
  {
    to: '/space-wall',
    label: 'Space Wall',
    sub: 'Exponential RAM',
    Icon: Cpu,
  },
  {
    to: '/frontier',
    label: 'Nonlinear Frontier',
    sub: 'Fluid & Carleman',
    Icon: Waves,
  },
  {
    to: '/benchmarks',
    label: 'Syllabus Benchmarks',
    sub: 'Curriculum Maps',
    Icon: LineChart,
  },
]

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen w-full flex bg-slate-950 text-slate-100">
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-slate-900/95 backdrop-blur border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Atom className="w-6 h-6" style={{ color: '#00f0ff', filter: 'drop-shadow(0 0 8px rgba(0,240,255,0.6))' }} />
          <span className="font-bold text-sm tracking-wider neon-cyan-text">Q·SIM</span>
        </div>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 text-slate-300 hover:text-cyan-400 transition">
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`
          lg:w-64 w-72 shrink-0 border-r border-slate-800 bg-slate-950/80 backdrop-blur-md
          flex-col z-40 transition-transform duration-300
          fixed lg:sticky top-0 h-screen
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="px-6 py-5 border-b border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Atom
                  className="w-8 h-8"
                  style={{ color: '#00f0ff', filter: 'drop-shadow(0 0 10px rgba(0,240,255,0.7))' }}
                />
                <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <div>
                <div className="text-sm font-bold tracking-wider neon-cyan-text">QUANTUM SIM</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest">Algorithmic Research Portal</div>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-5 space-y-1">
            <div className="text-[10px] text-slate-500 uppercase tracking-[0.2em] px-3 mb-2 mt-1">Simulator Modules</div>
            {navItems.map(({ to, label, sub, Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''} group`
                }
              >
                <div className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
                  style={{
                    background: 'linear-gradient(135deg, rgba(0,240,255,0.08), rgba(0,240,255,0.02))',
                    border: '1px solid rgba(0,240,255,0.15)',
                  }}
                >
                  <Icon className="w-4 h-4" style={{ color: '#00f0ff' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium leading-tight">{label}</div>
                  <div className="text-[11px] text-slate-500 truncate">{sub}</div>
                </div>
              </NavLink>
            ))}
          </nav>

          {/* Footer card */}
          <div className="px-4 py-4 border-t border-slate-800/80">
            <div className="card-panel p-4" style={{ background: 'linear-gradient(135deg, rgba(0,240,255,0.06), rgba(255,0,127,0.04))' }}>
              <div className="text-[11px] text-slate-400 mb-1 uppercase tracking-wider">Research Context</div>
              <div className="text-xs text-slate-200 leading-snug">
                Design & Analysis of Algorithms · CIA 3 Portal · NISQ-Era Performance Simulation
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] text-emerald-400">All engines online</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 z-30 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="flex-1 min-w-0 lg:min-h-screen pt-16 lg:pt-0">
        <div className="px-5 md:px-8 py-6 lg:py-8 max-w-[1600px] mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

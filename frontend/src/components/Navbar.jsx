import { NavLink } from 'react-router-dom'
import { History, Sparkles } from 'lucide-react'
import ThemeToggle from './ThemeToggle.jsx'

const navLinkClass = ({ isActive }) =>
  `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-amber/15 text-amber'
      : 'text-ink-soft hover:text-ink hover:bg-panel-raised'
  }`

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-canvas/85 backdrop-blur supports-[backdrop-filter]:bg-canvas/70">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
        <NavLink to="/" className="flex items-center gap-2.5">
          <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-ink dark:bg-panel-raised">
            <span className="h-2 w-2 rounded-full bg-rose animate-pulseSoft" />
          </span>
          <span className="font-display text-[1.05rem] font-semibold tracking-tight">
            Hookline
            <span className="ml-1.5 align-middle font-mono text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted">
              caption studio
            </span>
          </span>
        </NavLink>

        <nav className="flex items-center gap-1.5">
          <NavLink to="/" end className={navLinkClass}>
            <Sparkles size={14} />
            Studio
          </NavLink>
          <NavLink to="/history" className={navLinkClass}>
            <History size={14} />
            History
          </NavLink>
          <span className="mx-1 h-5 w-px bg-border" />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}

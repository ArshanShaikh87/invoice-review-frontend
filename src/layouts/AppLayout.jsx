import { useCallback, useMemo, useState } from 'react'
import Link from '../components/Link'
import UploadModal from '../components/UploadModal'
import { useTheme } from '../hooks/useTheme'
import { useLocation } from '../utils/navigation'
import { AppContext } from './AppContext'

const NAV = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/invoices', label: 'Invoices' },
]

export default function AppLayout({ children }) {
  const { pathname } = useLocation()
  const { theme, toggle } = useTheme()
  const [navOpen, setNavOpen] = useState(false)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [dataVersion, setDataVersion] = useState(0)

  const invalidate = useCallback(() => setDataVersion((v) => v + 1), [])
  const openUpload = useCallback(() => setUploadOpen(true), [])
  const ctx = useMemo(() => ({ openUpload, dataVersion, invalidate }), [openUpload, dataVersion, invalidate])

  return (
    <AppContext.Provider value={ctx}>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="shell">
        <header className="mobilebar">
          <button className="btn btn-sm" onClick={() => setNavOpen((o) => !o)} aria-expanded={navOpen} aria-controls="sidebar">
            {navOpen ? 'Close' : 'Menu'}
          </button>
          <span className="brand">Invoice Review</span>
        </header>

        <aside id="sidebar" className={`sidebar ${navOpen ? 'open' : ''}`}>
          <div className="brand brand-lg">Invoice Review</div>
          <nav aria-label="Main">
            {NAV.map((item) => {
              const active = pathname === item.to || (item.to === '/invoices' && pathname.startsWith('/invoices/'))
              return (
                <Link key={item.to} to={item.to} className={active ? 'nav-link active' : 'nav-link'}
                  aria-current={active ? 'page' : undefined} onClick={() => setNavOpen(false)}>
                  {item.label}
                </Link>
              )
            })}
          </nav>
          <div className="sidebar-foot">
            <button className="btn btn-accent btn-block" onClick={() => { setNavOpen(false); openUpload() }}>
              Upload invoice
            </button>
            <button className="btn btn-block" onClick={toggle} aria-pressed={theme === 'dark'}>
              {theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            </button>
            <p className="soft small">Review tool only. No invoice is approved or paid here.</p>
          </div>
        </aside>

        <main id="main" className="main">{children}</main>
      </div>
      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </AppContext.Provider>
  )
}
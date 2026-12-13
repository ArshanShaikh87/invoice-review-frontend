import { useEffect } from 'react'
import AppLayout from './layouts/AppLayout'
import Dashboard from './pages/Dashboard'
import InvoiceDetails from './pages/InvoiceDetails'
import Invoices from './pages/Invoices'
import NotFound from './pages/NotFound'
import { navigate, useLocation } from './utils/navigation'

function Redirect({ to }) {
  useEffect(() => navigate(to, { replace: true }), [to])
  return null
}

export default function App() {
  const { pathname, search } = useLocation()
  const path = pathname.replace(/\/+$/, '') || '/'
  const detail = path.match(/^\/invoices\/([^/]+)$/)

  let page
  if (path === '/') page = <Redirect to="/dashboard" />
  else if (path === '/dashboard') page = <Dashboard />
  else if (path === '/invoices') page = <Invoices key={search} />
  else if (detail) page = <InvoiceDetails key={detail[1]} id={detail[1]} />
  else page = <NotFound />

  return <AppLayout>{page}</AppLayout>
}
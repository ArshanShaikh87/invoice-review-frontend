import Link from '../components/Link'
import { EmptyState } from '../components/States'

export default function NotFound() {
  return (
    <EmptyState title="Page not found" action={<Link className="btn btn-primary" to="/dashboard">Go to dashboard</Link>}>
      That page does not exist.
    </EmptyState>
  )
}
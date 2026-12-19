import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function NotFound({ what = 'page' }: { what?: string }) {
  return (
    <div className="mx-auto max-w-lg py-24 text-center">
      <h1 className="text-xl font-semibold">Not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">This {what} does not exist in the curriculum.</p>
      <Button asChild variant="outline" className="mt-6">
        <Link to="/courses">Browse courses</Link>
      </Button>
    </div>
  )
}

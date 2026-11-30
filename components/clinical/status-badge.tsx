import { Badge } from "@/components/ui/badge"
import { getStatus, type StatusDomain, type StatusKey } from "@/lib/status"

type StatusBadgeProps<D extends StatusDomain> = {
  domain: D
  status: StatusKey<D> | (string & {})
  className?: string
}

function StatusBadge<D extends StatusDomain>({ domain, status, className }: StatusBadgeProps<D>) {
  const { label, tone, icon: Icon } = getStatus(domain, status)
  return (
    <Badge variant={tone} className={className} data-slot="status-badge">
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  )
}

export { StatusBadge }

'use client'

import { useDraggable } from '@dnd-kit/core'
import { Avatar } from '@/components/ui/Avatar'
import { cn, formatCurrency, formatLeadCode } from '@/lib/utils'
import type { ILead, IUser } from '@/types'

interface LeadCardContentProps {
  lead: ILead
}

/** Visual body of a lead card — shared by the in-column card and the drag overlay. */
export function LeadCardContent({ lead }: LeadCardContentProps) {
  const assigneeName = lead.assignedTo && typeof lead.assignedTo === 'object' ? (lead.assignedTo as IUser).name : undefined

  return (
    <>
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-xs font-semibold text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
          {formatLeadCode(lead.leadCode)}
        </span>
        {lead.amount ? <span className="text-xs font-semibold text-gray-900">{formatCurrency(lead.amount)}</span> : null}
      </div>
      <p className="text-sm font-semibold text-gray-900 truncate">{lead.name}</p>
      {lead.companyName && <p className="text-xs text-gray-500 truncate">{lead.companyName}</p>}
      <div className="flex items-center justify-between mt-2.5 gap-2">
        <p className="text-xs text-gray-500 truncate">
          {lead.productType || '—'}
          {lead.quantity ? ` · ${lead.quantity.toLocaleString()} pcs` : ''}
        </p>
        {assigneeName && <Avatar name={assigneeName} size="sm" />}
      </div>
    </>
  )
}

interface LeadKanbanCardProps {
  lead: ILead
  disabled?: boolean
  onOpen: (lead: ILead) => void
}

export function LeadKanbanCard({ lead, disabled, onOpen }: LeadKanbanCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: lead._id,
    data: { lead },
    disabled,
  })

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      // The mouse/touch sensors only start a drag after a small movement or
      // long-press, so a plain click still opens the lead.
      onClick={() => onOpen(lead)}
      className={cn(
        'w-full text-left bg-white rounded-lg border border-gray-200 p-3 transition-colors select-none touch-manipulation',
        'hover:border-gray-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
        disabled ? 'cursor-wait opacity-60' : 'cursor-grab',
        isDragging && 'opacity-40'
      )}
    >
      <LeadCardContent lead={lead} />
    </div>
  )
}

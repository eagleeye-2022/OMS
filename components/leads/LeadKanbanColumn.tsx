'use client'

import { useDroppable } from '@dnd-kit/core'
import { cn } from '@/lib/utils'
import { LEAD_STATUS_LABEL, type LeadStatus } from '@/lib/constants'
import { LeadKanbanCard } from './LeadKanbanCard'
import type { ILead } from '@/types'

// Literal class names so Tailwind's scanner generates them (see the note on
// LEAD_STATUS_DOT_COLOR in lib/constants.ts).
const COLUMN_ACCENT: Record<LeadStatus, string> = {
  new_enquiries: 'border-t-blue-400',
  attempted_to_contact: 'border-t-amber-400',
  contacted: 'border-t-indigo-400',
  proposal_sent: 'border-t-purple-400',
  negotiation: 'border-t-orange-400',
  converted: 'border-t-green-400',
  lost: 'border-t-red-400',
  contact_in_future: 'border-t-gray-400',
}

interface LeadKanbanColumnProps {
  status: LeadStatus
  leads: ILead[]
  savingIds: Set<string>
  onOpen: (lead: ILead) => void
}

export function LeadKanbanColumn({ status, leads, savingIds, onOpen }: LeadKanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex flex-col w-full sm:w-72 shrink-0 bg-gray-50 rounded-xl border transition-colors',
        isOver ? 'border-blue-400 bg-blue-50/60' : 'border-gray-200'
      )}
    >
      <div className={cn('flex items-center justify-between px-3 py-2.5 border-t-2 rounded-t-xl', COLUMN_ACCENT[status])}>
        <h3 className="text-sm font-semibold text-gray-900">{LEAD_STATUS_LABEL[status]}</h3>
        <span className="text-xs bg-white border border-gray-200 text-gray-600 px-1.5 py-0.5 rounded-full font-medium">{leads.length}</span>
      </div>
      <div className="flex-1 p-2 space-y-2 min-h-24 max-h-[65vh] overflow-y-auto">
        {leads.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-6">{isOver ? 'Drop here' : 'No leads here'}</p>
        ) : (
          leads.map((lead) => (
            <LeadKanbanCard key={lead._id} lead={lead} disabled={savingIds.has(lead._id)} onOpen={onOpen} />
          ))
        )}
      </div>
    </div>
  )
}

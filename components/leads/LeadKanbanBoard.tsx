'use client'

import { useId, useMemo, useState } from 'react'
import {
  DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors,
  type DragEndEvent, type DragStartEvent,
} from '@dnd-kit/core'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { LEAD_STATUS_LABEL, LEAD_STATUS_VALUES, type LeadStatus } from '@/lib/constants'
import { formatLeadCode } from '@/lib/utils'
import { LeadKanbanColumn } from './LeadKanbanColumn'
import { LeadCardContent } from './LeadKanbanCard'
import type { ILead } from '@/types'

interface LeadKanbanBoardProps {
  leads: ILead[]
  loading: boolean
  search: string
  savingIds: Set<string>
  onMove: (lead: ILead, status: LeadStatus) => void
  onOpen: (lead: ILead) => void
}

export function LeadKanbanBoard({ leads, loading, search, savingIds, onMove, onOpen }: LeadKanbanBoardProps) {
  // Stable id so dnd-kit's generated aria ids match between server and client render.
  const dndId = useId()
  const [activeLead, setActiveLead] = useState<ILead | null>(null)
  const [pendingConvert, setPendingConvert] = useState<ILead | null>(null)

  const sensors = useSensors(
    // Small movement / long-press threshold so a plain click still opens the lead.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor),
  )

  const groups = useMemo(() => {
    const g = Object.fromEntries(LEAD_STATUS_VALUES.map((s) => [s, [] as ILead[]])) as Record<LeadStatus, ILead[]>
    for (const lead of leads) (g[lead.status] ?? g.new_enquiries).push(lead)
    return g
  }, [leads])

  function handleDragStart(e: DragStartEvent) {
    setActiveLead((e.active.data.current?.lead as ILead) ?? null)
  }

  function handleDragEnd(e: DragEndEvent) {
    setActiveLead(null)
    const lead = e.active.data.current?.lead as ILead | undefined
    const next = e.over?.id as LeadStatus | undefined
    if (!lead || !next || lead.status === next) return

    // Moving into "Converted" creates a real Order the first time — that's
    // irreversible, so confirm before doing it. A lead that already has an
    // order won't create another (guarded server-side), so no prompt needed.
    if (next === 'converted' && !lead.convertedOrder) {
      setPendingConvert(lead)
      return
    }
    onMove(lead, next)
  }

  if (loading) {
    return (
      <div className="flex flex-col sm:flex-row gap-4 sm:overflow-x-hidden">
        {LEAD_STATUS_VALUES.slice(0, 4).map((s) => (
          <div key={s} className="w-full sm:w-72 shrink-0 space-y-2">
            <div className="h-9 bg-gray-100 rounded-lg animate-pulse" />
            <div className="h-24 bg-gray-100 rounded-lg animate-pulse" />
            <div className="h-24 bg-gray-100 rounded-lg animate-pulse" />
          </div>
        ))}
      </div>
    )
  }

  if (leads.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200">
        <EmptyState
          title={search ? 'No matching leads' : 'No leads yet'}
          description={search ? `No leads found for "${search}"` : 'New enquiries will appear here once they are added.'}
        />
      </div>
    )
  }

  return (
    <>
      <DndContext
        id={dndId}
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveLead(null)}
      >
        <div className="flex flex-col sm:flex-row gap-4 sm:overflow-x-auto sm:pb-2">
          {LEAD_STATUS_VALUES.map((status) => (
            <LeadKanbanColumn key={status} status={status} leads={groups[status]} savingIds={savingIds} onOpen={onOpen} />
          ))}
        </div>
        <DragOverlay dropAnimation={null}>
          {activeLead ? (
            <div className="w-72 bg-white rounded-lg border border-blue-400 p-3 shadow-lg rotate-2 cursor-grabbing">
              <LeadCardContent lead={activeLead} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <Modal open={!!pendingConvert} onClose={() => setPendingConvert(null)} title="Convert lead to order?" size="sm">
        {pendingConvert && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Moving <span className="font-semibold text-gray-900">{pendingConvert.name}</span>{' '}
              ({formatLeadCode(pendingConvert.leadCode)}) to <span className="font-semibold">{LEAD_STATUS_LABEL.converted}</span>{' '}
              will create a new order for this client. This can&apos;t be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setPendingConvert(null)}>Cancel</Button>
              <Button
                onClick={() => {
                  onMove(pendingConvert, 'converted')
                  setPendingConvert(null)
                }}
              >
                Convert to order
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

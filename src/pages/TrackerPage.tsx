import { useMemo, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Calendar, CheckSquare, Columns3, Filter, GripVertical, List, Square, Trash2 } from 'lucide-react';
import { MatchRing } from '@/components/MatchRing';
import { EmptyState, ErrorState, PageLoadingSkeleton } from '@/components/StateFeedback';
import { SourceBadge, StatusBadge } from '@/components/StatusBadge';
import { Button, Card, Select } from '@/components/ui/Primitives';
import { cn, daysFromNow, formatRelativeDue, STATUS_ORDER, STATUS_STYLES } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import type { Application, ApplicationSource, ApplicationStatus } from '@/types';

function KanbanCard({
  app,
  onSelect,
  isOverlay = false,
}: {
  app: Application;
  onSelect: () => void;
  isOverlay?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: app.id,
    disabled: isOverlay,
  });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  const dueDiff = daysFromNow(app.deadline);
  const urgent = dueDiff !== null && dueDiff >= 0 && dueDiff <= 3;

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      className={cn(
        'rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3 space-y-2.5 transition-shadow cursor-pointer hover:border-[var(--border-strong)]',
        isDragging && 'opacity-40',
        isOverlay && 'shadow-lg rotate-[1deg]'
      )}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h4 className="text-[13px] font-semibold text-[var(--text)] truncate">{app.company}</h4>
            <SourceBadge source={app.source} />
          </div>
          <p className="text-[12px] text-[var(--text-secondary)] truncate">{app.role}</p>
        </div>
        {!isOverlay && (
          <button
            type="button"
            aria-label={`Drag ${app.company}`}
            {...listeners}
            {...attributes}
            onClick={(e) => e.stopPropagation()}
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] cursor-grab active:cursor-grabbing shrink-0"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <MatchRing
        score={app.match.score}
        reasons={app.match.reasons}
        size="sm"
        compactReasons
      />

      <div className="pt-1 border-t border-[var(--border)] flex items-center justify-between gap-2 text-[11px]">
        <span className="text-[var(--text-secondary)] truncate flex-1">{app.nextStep}</span>
        {app.deadline && (
          <span
            className={cn(
              'inline-flex items-center gap-1 tabular-nums shrink-0 font-medium',
              urgent ? 'text-amber-600 dark:text-amber-400' : 'text-[var(--text-muted)]'
            )}
          >
            <Calendar className="h-3 w-3" />
            {formatRelativeDue(app.deadline)}
          </span>
        )}
      </div>
    </div>
  );
}

function KanbanColumn({
  status,
  apps,
  onSelectApp,
}: {
  status: ApplicationStatus;
  apps: Application[];
  onSelectApp: (id: string) => void;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: status });
  const styles = STATUS_STYLES[status];

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'w-72 shrink-0 rounded-[10px] border border-[var(--border)] bg-[var(--surface-subtle)]/60 flex flex-col max-h-[calc(100vh-14.5rem)] transition-colors',
        isOver && 'border-[var(--accent)] bg-[var(--accent-subtle)]/40'
      )}
    >
      <div className="px-3 py-2.5 border-b border-[var(--border)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={cn('h-2 w-2 rounded-full', styles.dot)} />
          <span className="text-[13px] font-semibold text-[var(--text)]">{status}</span>
        </div>
        <span className="text-[12px] font-medium tabular-nums text-[var(--text-muted)]">
          {apps.length}
        </span>
      </div>

      <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
        {apps.length === 0 ? (
          <div className="rounded-[8px] border border-dashed border-[var(--border)] p-4 text-center text-[12px] text-[var(--text-muted)]">
            Drop an application here
          </div>
        ) : (
          apps.map((app) => (
            <KanbanCard key={app.id} app={app} onSelect={() => onSelectApp(app.id)} />
          ))
        )}
      </div>
    </div>
  );
}

export function TrackerPage({ searchQuery }: { searchQuery: string }) {
  const applications = useAppStore((s) => s.applications);
  const updateStatus = useAppStore((s) => s.updateApplicationStatus);
  const bulkUpdateStatus = useAppStore((s) => s.bulkUpdateStatus);
  const bulkDeleteApplications = useAppStore((s) => s.bulkDeleteApplications);
  const setSelectedApplicationId = useAppStore((s) => s.setSelectedApplicationId);
  const setQuickAddOpen = useAppStore((s) => s.setQuickAddOpen);
  const simulateLoading = useAppStore((s) => s.simulateLoading);
  const simulateError = useAppStore((s) => s.simulateError);
  const setSimulateError = useAppStore((s) => s.setSimulateError);

  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'All'>('All');
  const [sourceFilter, setSourceFilter] = useState<ApplicationSource | 'All'>('All');
  const [deadlineFilter, setDeadlineFilter] = useState<'all' | '72h' | '7d' | 'has_deadline'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [bulkTargetStatus, setBulkTargetStatus] = useState<ApplicationStatus>('Applied');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      if (statusFilter !== 'All' && app.status !== statusFilter) return false;
      if (sourceFilter !== 'All' && app.source !== sourceFilter) return false;
      if (deadlineFilter !== 'all') {
        const diff = daysFromNow(app.deadline);
        if (deadlineFilter === 'has_deadline' && diff === null) return false;
        if (deadlineFilter === '72h' && (diff === null || diff < 0 || diff > 3)) return false;
        if (deadlineFilter === '7d' && (diff === null || diff < 0 || diff > 7)) return false;
      }
      if (q) {
        const hay = `${app.company} ${app.role} ${app.location} ${app.skillsRequired.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [applications, statusFilter, sourceFilter, deadlineFilter, searchQuery]);

  const activeDragApp = applications.find((a) => a.id === activeDragId) ?? null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragId(null);
    const { active, over } = event;
    if (!over) return;
    const nextStatus = String(over.id) as ApplicationStatus;
    if (STATUS_ORDER.includes(nextStatus)) {
      updateStatus(String(active.id), nextStatus);
    }
  };

  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((a) => a.id));
    }
  };

  if (simulateLoading) {
    return <PageLoadingSkeleton variant={view === 'table' ? 'table' : 'cards'} />;
  }

  if (simulateError) {
    return (
      <ErrorState
        title="Unable to sync tracker board"
        description="Simulated error state active. Click Retry to restore the pipeline."
        onRetry={() => setSimulateError(false)}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Page Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[var(--text)]">
            Application Tracker
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)]">
            <span className="tabular-nums font-medium text-[var(--text)]">{filtered.length}</span>{' '}
            of <span className="tabular-nums">{applications.length}</span> applications shown · Drag cards across stages or switch to table bulk view.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-0.5">
            <button
              type="button"
              onClick={() => setView('kanban')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-[12px] font-medium transition-colors min-h-[36px] sm:min-h-[30px]',
                view === 'kanban'
                  ? 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
              )}
            >
              <Columns3 className="h-3.5 w-3.5" />
              Board
            </button>
            <button
              type="button"
              onClick={() => setView('table')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-[12px] font-medium transition-colors min-h-[36px] sm:min-h-[30px]',
                view === 'table'
                  ? 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
              )}
            >
              <List className="h-3.5 w-3.5" />
              Table
            </button>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <Card className="p-3 flex flex-wrap items-center gap-2.5">
        <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--text-muted)] mr-1">
          <Filter className="h-3.5 w-3.5" />
          Filters:
        </div>

        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | 'All')}
        >
          <option value="All">All statuses</option>
          {STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter by source"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as ApplicationSource | 'All')}
        >
          <option value="All">All sources</option>
          <option value="Campus">Campus</option>
          <option value="Off-campus">Off-campus</option>
          <option value="Referral">Referral</option>
        </Select>

        <Select
          aria-label="Filter by deadline"
          value={deadlineFilter}
          onChange={(e) => setDeadlineFilter(e.target.value as 'all' | '72h' | '7d' | 'has_deadline')}
        >
          <option value="all">Any deadline</option>
          <option value="72h">Due in 72h</option>
          <option value="7d">Due in 7 days</option>
          <option value="has_deadline">Has deadline</option>
        </Select>

        {(statusFilter !== 'All' || sourceFilter !== 'All' || deadlineFilter !== 'all' || searchQuery) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setStatusFilter('All');
              setSourceFilter('All');
              setDeadlineFilter('all');
            }}
          >
            Reset filters
          </Button>
        )}

        {view === 'table' && selectedIds.length > 0 && (
          <div className="ml-auto flex items-center gap-2 flex-wrap">
            <span className="text-[12px] font-medium text-[var(--text-secondary)] tabular-nums">
              {selectedIds.length} selected
            </span>
            <Select
              aria-label="Bulk target status"
              value={bulkTargetStatus}
              onChange={(e) => setBulkTargetStatus(e.target.value as ApplicationStatus)}
            >
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  Move to {s}
                </option>
              ))}
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                bulkUpdateStatus(selectedIds, bulkTargetStatus);
                setSelectedIds([]);
              }}
            >
              Apply
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                bulkDeleteApplications(selectedIds);
                setSelectedIds([]);
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          </div>
        )}
      </Card>

      {/* Main Pipeline Area */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No applications match these filters"
          description="Try widening your source/deadline filters or paste a new job description in Quick Add."
          actionLabel="Quick Add Application"
          onAction={() => setQuickAddOpen(true)}
        />
      ) : view === 'kanban' ? (
        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="flex gap-3 overflow-x-auto pb-3">
            {(statusFilter === 'All' ? STATUS_ORDER : [statusFilter]).map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                apps={filtered.filter((a) => a.status === status)}
                onSelectApp={(id) => setSelectedApplicationId(id)}
              />
            ))}
          </div>
          <DragOverlay>
            {activeDragApp ? <KanbanCard app={activeDragApp} onSelect={() => {}} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-subtle)]/70 text-[12px] font-medium text-[var(--text-secondary)]">
                  <th className="p-3 w-10">
                    <button
                      type="button"
                      aria-label="Select all visible applications"
                      onClick={toggleSelectAll}
                      className="p-1 rounded hover:bg-[var(--surface-hover)]"
                    >
                      {selectedIds.length === filtered.length && filtered.length > 0 ? (
                        <CheckSquare className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      ) : (
                        <Square className="h-4 w-4" />
                      )}
                    </button>
                  </th>
                  <th className="p-3">Company & Role</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Source</th>
                  <th className="p-3">Match Score & Reasons</th>
                  <th className="p-3">Deadline</th>
                  <th className="p-3">Next Step</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-[13px]">
                {filtered.map((app) => {
                  const checked = selectedIds.includes(app.id);
                  return (
                    <tr
                      key={app.id}
                      onClick={() => setSelectedApplicationId(app.id)}
                      className="hover:bg-[var(--surface-subtle)]/60 cursor-pointer transition-colors"
                    >
                      <td className="p-3" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          aria-label={`Select ${app.company}`}
                          onClick={() => toggleSelectId(app.id)}
                          className="p-1 rounded hover:bg-[var(--surface-hover)]"
                        >
                          {checked ? (
                            <CheckSquare className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                          ) : (
                            <Square className="h-4 w-4 text-[var(--text-muted)]" />
                          )}
                        </button>
                      </td>
                      <td className="p-3 min-w-[200px]">
                        <div className="font-medium text-[var(--text)]">{app.company}</div>
                        <div className="text-[12px] text-[var(--text-secondary)]">{app.role}</div>
                      </td>
                      <td className="p-3" onClick={(e) => e.stopPropagation()}>
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="p-3">
                        <SourceBadge source={app.source} />
                      </td>
                      <td className="p-3 min-w-[280px]">
                        <MatchRing
                          score={app.match.score}
                          reasons={app.match.reasons}
                          size="sm"
                          compactReasons
                        />
                      </td>
                      <td className="p-3 tabular-nums text-[12px] text-[var(--text-secondary)] whitespace-nowrap">
                        {formatRelativeDue(app.deadline)}
                      </td>
                      <td className="p-3 text-[12px] text-[var(--text-secondary)] max-w-[240px] truncate">
                        {app.nextStep}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

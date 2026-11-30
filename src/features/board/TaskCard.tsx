import { useDraggable } from '@dnd-kit/core';
import { MessageSquare } from 'lucide-react';
import type { TaskDto } from '../../api/types';
import { DIFFICULTY_CLASS, DIFFICULTY_LABEL, PRIORITY_LABEL } from './labels';

// Drag is mouse/long-press only; keyboard users move a card with the "Coluna" select in the modal.
export function TaskCard({ task, onOpen }: { task: TaskDto; onOpen(): void }) {
  const { listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task.id, data: { task } });
  const done = task.acceptance.filter((a) => a.done).length;
  return (
    <article ref={setNodeRef} {...listeners}
      style={transform ? { transform: `translate(${transform.x}px, ${transform.y}px)` } : undefined}
      className={`cursor-grab touch-manipulation select-none space-y-2 rounded-xl bg-surface-elevated p-3 shadow-sm ring-1 ring-line-subtle ${isDragging ? 'relative z-10 opacity-70' : ''}`}>
      <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
        <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-content-secondary">{task.epic}</span>
        <span className={`rounded-full px-2 py-0.5 ${DIFFICULTY_CLASS[task.difficulty]}`}>{DIFFICULTY_LABEL[task.difficulty]}</span>
      </div>
      <button type="button" className="block w-full text-left text-sm font-semibold leading-snug" onClick={onOpen}>
        {task.code && <span className="text-content-tertiary">{task.code} · </span>}{task.title}
      </button>
      <div className="flex justify-between gap-2 text-xs text-content-secondary">
        <span className="flex items-center gap-2">
          {task.acceptance.length > 0 && <span>{done}/{task.acceptance.length} critérios</span>}
          {task.commentCount > 0 && (
            <span className="flex items-center gap-1" aria-label={`${task.commentCount} comentários`}>
              <MessageSquare className="inline h-3 w-3" aria-hidden />{task.commentCount}
            </span>
          )}
        </span>
        <span>{PRIORITY_LABEL[task.priority]}</span>
      </div>
    </article>
  );
}

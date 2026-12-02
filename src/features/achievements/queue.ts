import type { Achievement } from './api';

/**
 * New-medal queue: appends the unseen medals that are neither queued nor already closed in this
 * session (their "seen" may still be in flight), keeping the catalog order. Same array back when
 * nothing changes, so a refetch does not re-render the modal.
 */
/** One showing of a medal: a monthly medal earned again (count 2, 3…) is a new one. */
export const showingKey = (a: Achievement) => `${a.code}#${a.count}`;

export function enqueue(queue: Achievement[], incoming: readonly Achievement[], handled: ReadonlySet<string>): Achievement[] {
  const queued = new Set(queue.map((a) => a.code));
  const add = incoming.filter((a) => !queued.has(a.code) && !handled.has(showingKey(a)));
  return add.length ? [...queue, ...add] : queue;
}

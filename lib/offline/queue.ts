export type MutationType = 'add' | 'update' | 'delete';

export interface PendingMutation {
  id: string;
  type: MutationType;
  payload: Record<string, unknown>;
  localId?: string;
  timestamp: number;
}

const QUEUE_KEY = 'expense_offline_queue';

export function getQueue(): PendingMutation[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function saveQueue(queue: PendingMutation[]): void {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export function enqueue(mutation: Omit<PendingMutation, 'timestamp'>): void {
  const queue = getQueue();
  queue.push({ ...mutation, timestamp: Date.now() });
  saveQueue(queue);
}

export function dequeue(id: string): void {
  saveQueue(getQueue().filter((m) => m.id !== id));
}

export function clearQueue(): void {
  localStorage.removeItem(QUEUE_KEY);
}

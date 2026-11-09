/** Tiny synchronous pub/sub used by the in-memory backend. */
export class Emitter {
  private listeners = new Set<() => void>();

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit(): void {
    this.listeners.forEach((l) => l());
  }
}

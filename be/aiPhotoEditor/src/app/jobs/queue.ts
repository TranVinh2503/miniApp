import { randomUUID } from 'crypto';
import type { GenerateJobInput, GenerateJobResult, JobRecord } from './types.js';

class InMemoryQueue {
  private store = new Map<string, JobRecord<GenerateJobInput, GenerateJobResult>>();
  private pending: string[] = [];

  enqueue(input: GenerateJobInput) {
    const id = randomUUID();
    const now = Date.now();
    const rec: JobRecord<GenerateJobInput, GenerateJobResult> = {
      id,
      status: 'pending',
      input,
      createdAt: now,
      updatedAt: now
    };
    this.store.set(id, rec);
    this.pending.push(id);
    return id;
  }

  next(): JobRecord<GenerateJobInput, GenerateJobResult> | undefined {
    const id = this.pending.shift();
    if (!id) return undefined;
    const rec = this.store.get(id);
    if (!rec) return undefined;
    if (rec.status !== 'pending') return undefined;
    rec.status = 'processing';
    rec.updatedAt = Date.now();
    this.store.set(id, rec);
    return rec;
  }

  update(id: string, patch: Partial<JobRecord<GenerateJobInput, GenerateJobResult>>) {
    const cur = this.store.get(id);
    if (!cur) return;
    const next = { ...cur, ...patch, updatedAt: Date.now() } as JobRecord<GenerateJobInput, GenerateJobResult>;
    this.store.set(id, next);
  }

  get(id: string) {
    return this.store.get(id);
  }
}

export const jobQueue = new InMemoryQueue();

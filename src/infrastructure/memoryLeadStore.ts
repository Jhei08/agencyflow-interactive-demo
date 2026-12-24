import type { StoredLead } from '../domain/lead';

export class MemoryLeadStore {
  #rows: StoredLead[] = [];
  read(): StoredLead[] {
    return this.#rows.map((row) => ({ ...row }));
  }
  append(row: StoredLead) {
    this.#rows.push({ ...row });
  }
  reset() {
    this.#rows = [];
  }
}

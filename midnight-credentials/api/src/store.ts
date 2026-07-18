/**
 * store.ts
 *
 * In-memory credential registry (replace with a proper DB in production).
 * Only stores the commitment hash + public metadata — NO private data.
 */

import type { IssuedRecord } from "./types";

const db = new Map<string, IssuedRecord>();

export const store = {
  save(record: IssuedRecord): void {
    db.set(record.commitment, record);
  },

  get(commitment: string): IssuedRecord | undefined {
    return db.get(commitment);
  },

  revoke(commitment: string): boolean {
    const r = db.get(commitment);
    if (!r) return false;
    r.revoked = true;
    return true;
  },

  list(): IssuedRecord[] {
    return [...db.values()];
  },

  isRevoked(commitment: string): boolean {
    return db.get(commitment)?.revoked ?? false;
  },
};

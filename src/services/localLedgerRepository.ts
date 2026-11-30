import { LedgerRepository, LedgerSnapshot } from './ledgerRepository';

const STORAGE_KEY = 'apna_haq_state_v1';

export class LocalLedgerRepository implements LedgerRepository {
  async load(): Promise<LedgerSnapshot | null> {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as LedgerSnapshot;
    } catch {
      return null;
    }
  }

  async save(snapshot: LedgerSnapshot): Promise<void> {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage quota issues
    }
  }

  async clear(): Promise<void> {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}

export const localLedgerRepository = new LocalLedgerRepository();

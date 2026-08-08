import { backupV1Schema } from './schemas';
import type { BackupV1 } from './types';

export const CURRENT_FORMAT_VERSION = 1;

export function migrateBackup(input: unknown): BackupV1 {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new Error('Backup must be a JSON object.');
  }
  const version = (input as Record<string, unknown>).formatVersion;
  if (typeof version !== 'number' || !Number.isInteger(version)) {
    throw new Error('Backup formatVersion is missing or invalid.');
  }
  if (version > CURRENT_FORMAT_VERSION) {
    throw new Error(
      `Backup version ${String(version)} is newer than this app supports (${String(CURRENT_FORMAT_VERSION)}).`,
    );
  }
  if (version < 1) throw new Error(`Backup version ${String(version)} is not supported.`);
  return backupV1Schema.parse(input);
}

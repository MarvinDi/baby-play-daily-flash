import { readObject, storageKeys, writeObject } from './storage';

function toIdList(value: unknown): string[] {
  if (typeof value !== 'object' || value === null) {
    return [];
  }
  const raw = (value as { ids?: unknown }).ids;
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter((id): id is string => typeof id === 'string' && id.length > 0);
}

export async function readBirthdayKey(): Promise<string | null> {
  const stored = await readObject(storageKeys.birthday);
  const date = stored?.['date'];
  return typeof date === 'string' && date.trim() !== '' ? date.trim() : null;
}

export async function writeBirthdayKey(dateKey: string): Promise<boolean> {
  return writeObject(storageKeys.birthday, { date: dateKey });
}

export async function readOffset(dateKey: string): Promise<number> {
  const stored = await readObject(storageKeys.offset(dateKey));
  const value = stored?.['offset'];
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    return 0;
  }
  return value;
}

export async function writeOffset(dateKey: string, offset: number): Promise<boolean> {
  return writeObject(storageKeys.offset(dateKey), { offset });
}

export async function readCheckin(dateKey: string): Promise<string[]> {
  return toIdList(await readObject(storageKeys.checkin(dateKey)));
}

export async function writeCheckin(dateKey: string, ids: string[]): Promise<boolean> {
  return writeObject(storageKeys.checkin(dateKey), { ids });
}

export async function readTooHard(dateKey: string): Promise<string[]> {
  return toIdList(await readObject(storageKeys.tooHard(dateKey)));
}

export async function writeTooHard(dateKey: string, ids: string[]): Promise<boolean> {
  return writeObject(storageKeys.tooHard(dateKey), { ids });
}

export function toggleId(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

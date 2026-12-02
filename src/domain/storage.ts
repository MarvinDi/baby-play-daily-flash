const STORAGE_PREFIX = 'bpd:';

type StoredObject = Record<string, unknown>;

function isPlainObject(value: unknown): value is StoredObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function platformStorage(): LingguangAPI['storage'] | null {
  const host = window as unknown as { lingguang?: LingguangAPI };
  return host.lingguang?.storage ?? null;
}

function readLocal(key: string): StoredObject | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === '') {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    return isPlainObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * 统一读写入口：优先宿主的异步存储，宿主不可用时退回浏览器 localStorage。
 * 读取永远做兜底，旧版本残留的脏数据不能影响渲染。
 */
export async function readObject(key: string): Promise<StoredObject | null> {
  const fullKey = STORAGE_PREFIX + key;
  const store = platformStorage();
  if (store) {
    try {
      const value: unknown = await store.getItem(fullKey);
      return isPlainObject(value) ? value : null;
    } catch {
      return null;
    }
  }
  return readLocal(fullKey);
}

export async function writeObject(key: string, value: StoredObject): Promise<boolean> {
  const fullKey = STORAGE_PREFIX + key;
  const store = platformStorage();
  if (store) {
    try {
      return await store.setItem(fullKey, value);
    } catch {
      return false;
    }
  }
  try {
    window.localStorage.setItem(fullKey, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** 仅供调试与自测：当前生效的存储后端，不提供修改入口。 */
export const storageBackend = (): 'host' | 'local' => (platformStorage() !== null ? 'host' : 'local');

export const storageKeys = {
  birthday: 'birthday',
  offset: (dateKey: string) => `offset:${dateKey}`,
  checkin: (dateKey: string) => `checkin:${dateKey}`,
  tooHard: (dateKey: string) => `too-hard:${dateKey}`,
};

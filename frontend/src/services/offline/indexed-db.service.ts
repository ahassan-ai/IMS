const DB_NAME = 'ims-offline-db';
const DB_VERSION = 1;

interface StoreSchema {
  name: string;
  keyPath: string;
  indexes?: { name: string; keyPath: string; options?: IDBIndexParameters }[];
}

const STORES: StoreSchema[] = [
  {
    name: 'audits',
    keyPath: 'id',
    indexes: [{ name: 'status', keyPath: 'status' }, { name: 'updatedAt', keyPath: 'updatedAt' }],
  },
  {
    name: 'documents',
    keyPath: 'id',
    indexes: [{ name: 'status', keyPath: 'status' }, { name: 'updatedAt', keyPath: 'updatedAt' }],
  },
  {
    name: 'findings',
    keyPath: 'id',
    indexes: [{ name: 'status', keyPath: 'status' }],
  },
  {
    name: 'ncrs',
    keyPath: 'id',
    indexes: [{ name: 'status', keyPath: 'status' }],
  },
  {
    name: 'capa',
    keyPath: 'id',
    indexes: [{ name: 'status', keyPath: 'status' }],
  },
  {
    name: 'users',
    keyPath: 'id',
  },
  {
    name: 'metadata',
    keyPath: 'key',
  },
];

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      for (const store of STORES) {
        if (!db.objectStoreNames.contains(store.name)) {
          const objectStore = db.createObjectStore(store.name, { keyPath: store.keyPath });
          for (const index of store.indexes || []) {
            objectStore.createIndex(index.name, index.keyPath, index.options);
          }
        }
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getStore(mode: IDBTransactionMode, storeName: string) {
  const db = await openDB();
  const transaction = db.transaction(storeName, mode);
  const store = transaction.objectStore(storeName);
  return { db, transaction, store };
}

export const IndexedDbService = {
  async getAll<T>(storeName: string): Promise<T[]> {
    const { db, transaction, store } = await getStore('readonly', storeName);
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result as T[]);
      request.onerror = () => reject(request.error);
      transaction.oncomplete = () => db.close();
    });
  },

  async getById<T>(storeName: string, id: string): Promise<T | undefined> {
    const { db, transaction, store } = await getStore('readonly', storeName);
    return new Promise((resolve, reject) => {
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result as T | undefined);
      request.onerror = () => reject(request.error);
      transaction.oncomplete = () => db.close();
    });
  },

  async put<T>(storeName: string, value: T): Promise<void> {
    const { db, transaction, store } = await getStore('readwrite', storeName);
    return new Promise((resolve, reject) => {
      const request = store.put(value);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      transaction.oncomplete = () => db.close();
    });
  },

  async putMany<T>(storeName: string, values: T[]): Promise<void> {
    const { db, transaction, store } = await getStore('readwrite', storeName);
    return new Promise((resolve, reject) => {
      for (const value of values) {
        store.put(value);
      }
      transaction.oncomplete = () => {
        db.close();
        resolve();
      };
      transaction.onerror = () => reject(transaction.error);
    });
  },

  async delete(storeName: string, id: string): Promise<void> {
    const { db, transaction, store } = await getStore('readwrite', storeName);
    return new Promise((resolve, reject) => {
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      transaction.oncomplete = () => db.close();
    });
  },

  async clear(storeName: string): Promise<void> {
    const { db, transaction, store } = await getStore('readwrite', storeName);
    return new Promise((resolve, reject) => {
      const request = store.clear();
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      transaction.oncomplete = () => db.close();
    });
  },

  async getByIndex<T>(storeName: string, indexName: string, value: string): Promise<T[]> {
    const { db, transaction, store } = await getStore('readonly', storeName);
    return new Promise((resolve, reject) => {
      const index = store.index(indexName);
      const request = index.getAll(value);
      request.onsuccess = () => resolve(request.result as T[]);
      request.onerror = () => reject(request.error);
      transaction.oncomplete = () => db.close();
    });
  },

  async getMetadata(key: string): Promise<string | undefined> {
    const { db, transaction, store } = await getStore('readonly', 'metadata');
    return new Promise((resolve, reject) => {
      const request = store.get(key);
      request.onsuccess = () => resolve((request.result as { key: string; value: string } | undefined)?.value);
      request.onerror = () => reject(request.error);
      transaction.oncomplete = () => db.close();
    });
  },

  async setMetadata(key: string, value: string): Promise<void> {
    await this.put('metadata', { key, value });
  },
};

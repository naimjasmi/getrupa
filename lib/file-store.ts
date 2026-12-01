// Keeps the user's files (logo, 3D model, background photo) in the browser's
// IndexedDB, so they're still there after a refresh. Files never leave the
// device. Each file is stored under a fixed key.

export type FileKey = 'logo' | 'model' | 'backgroundPhoto'

const DB_NAME = 'rupa'
const STORE = 'files'

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await openDb()
  return new Promise<T>((resolve, reject) => {
    const request = action(db.transaction(STORE, mode).objectStore(STORE))
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }).finally(() => db.close())
}

// Save a file, or remove it with null. Failures (private browsing, storage
// full) are ignored: the app still works, it just won't remember the file.
export async function saveFile(key: FileKey, file: Blob | null) {
  try {
    if (file) await run('readwrite', (store) => store.put(file, key))
    else await run('readwrite', (store) => store.delete(key))
  } catch {
    // Not saved this time
  }
}

export async function loadFile(key: FileKey): Promise<Blob | null> {
  try {
    return ((await run('readonly', (store) => store.get(key))) as Blob | undefined) ?? null
  } catch {
    return null
  }
}

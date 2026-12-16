export function safeParse(text: string | null): unknown {
  if (text === null) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export class Store<T> {
  readonly key: string;
  readonly #parse: (raw: unknown) => T;
  readonly #storage: Storage;

  constructor(key: string, parse: (raw: unknown) => T, storage: Storage = localStorage) {
    this.key = key;
    this.#parse = parse;
    this.#storage = storage;
  }

  read(): T {
    return this.#parse(safeParse(this.#storage.getItem(this.key)));
  }

  write(value: T): boolean {
    try {
      this.#storage.setItem(this.key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  clear(): void {
    this.#storage.removeItem(this.key);
  }

  subscribe(listener: (value: T) => void): () => void {
    const handleStorage = (event: StorageEvent): void => {
      if (event.key === this.key) {
        listener(this.#parse(safeParse(event.newValue)));
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }
}

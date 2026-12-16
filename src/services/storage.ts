export function safeParse(text: string | null): unknown {
  if (text === null) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export const STORE_CHANGE_EVENT = 'store-change';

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
      this.#notify();
      return true;
    } catch {
      return false;
    }
  }

  clear(): void {
    this.#storage.removeItem(this.key);
    this.#notify();
  }

  #notify(): void {
    window.dispatchEvent(new CustomEvent<string>(STORE_CHANGE_EVENT, { detail: this.key }));
  }

  subscribe(listener: (value: T) => void): () => void {
    const handleOtherTab = (event: StorageEvent): void => {
      if (event.key === this.key) {
        listener(this.#parse(safeParse(event.newValue)));
      }
    };
    const handleSameTab = (event: Event): void => {
      if (event instanceof CustomEvent && event.detail === this.key) {
        listener(this.read());
      }
    };

    window.addEventListener('storage', handleOtherTab);
    window.addEventListener(STORE_CHANGE_EVENT, handleSameTab);
    return () => {
      window.removeEventListener('storage', handleOtherTab);
      window.removeEventListener(STORE_CHANGE_EVENT, handleSameTab);
    };
  }
}

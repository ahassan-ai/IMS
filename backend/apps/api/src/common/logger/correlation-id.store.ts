import { AsyncLocalStorage } from 'async_hooks';

export const correlationIdStore = new AsyncLocalStorage<string>();

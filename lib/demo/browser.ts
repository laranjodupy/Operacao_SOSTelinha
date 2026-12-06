import { demoRequest, initialDemo, type DemoState } from './store.ts';

export const storageKey = 'tray-balcao:public-demo:v1';
let memory: DemoState | undefined;
let memoryOnly=false;
let tail: Promise<unknown> = Promise.resolve();

function read(): DemoState {
  if(memoryOnly) return structuredClone(memory || initialDemo());
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved) {
      const value = JSON.parse(saved);
      if (value.version === 1 && Array.isArray(value.products) && Array.isArray(value.orders) && Array.isArray(value.conversations) && value.settings && value.replays && Array.isArray(value.audit)) return value;
    }
  } catch { /* Storage blocked or invalid: keep the demo usable in memory. */ }
  return structuredClone(memory || initialDemo());
}

export function browserDemo<T>(path: string, options: RequestInit): Promise<T> {
  const execute = () => {
    const state = read();
    const result = demoRequest(state, path, options);
    try { if(!memoryOnly) window.localStorage.setItem(storageKey, JSON.stringify(state)); } catch { memoryOnly=true; }
    memory = structuredClone(state);
    return structuredClone(result) as T;
  };
  // Coordinate same-origin tabs when supported, including the checkout preview.
  if (navigator.locks) return navigator.locks.request(storageKey, execute);
  const next = tail.then(execute, execute);
  tail = next.catch(() => undefined);
  return next;
}

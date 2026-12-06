import { browserDemo } from './demo/browser';

export async function api<T = any>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  return browserDemo<T>(path, options);
}
export const request = (
  method: string,
  value?: unknown,
  key?: string,
): RequestInit => ({
  method,
  body: value === undefined ? undefined : JSON.stringify(value),
  headers: key ? { "idempotency-key": key } : {},
});

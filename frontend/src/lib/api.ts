import type { ZodType } from 'zod';
import { auth } from './firebase';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? '';

async function request<T>(path: string, schema: ZodType<T>, init?: RequestInit): Promise<T> {
  const token = await auth.currentUser?.getIdToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (token !== undefined && token !== '') {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    throw new Error(`API ${String(response.status)}: ${response.statusText}`);
  }

  const json: unknown = await response.json();
  return schema.parse(json);
}

export const api = {
  get<T>(path: string, schema: ZodType<T>): Promise<T> {
    return request(path, schema);
  },

  post<T>(path: string, body: unknown, schema: ZodType<T>): Promise<T> {
    return request(path, schema, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  put<T>(path: string, body: unknown, schema: ZodType<T>): Promise<T> {
    return request(path, schema, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  delete<T>(path: string, schema: ZodType<T>): Promise<T> {
    return request(path, schema, {
      method: 'DELETE',
    });
  },
} as const;

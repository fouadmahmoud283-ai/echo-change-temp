import { Response } from 'express';

export interface SSEStream {
  send(data: any, event?: string): void;
  comment(text: string): void;
  close(): void;
  startHeartbeat(intervalMs?: number): () => void;
}

export interface JSONStream {
  start(): void;
  write(item: any): void;
  end(): void;
  getCount(): number;
}

export type StreamTransform<T> = (item: T) => string;

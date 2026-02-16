import { WebSocket } from 'ws';

export interface WebSocketMessage {
  type: string;
  payload?: any;
  timestamp?: number;
}

export interface ExtendedWebSocket extends WebSocket {
  isAlive: boolean;
  userId?: string;
  channels?: Set<string>;
}

export type WebSocketHandler = (ws: WebSocket, message: WebSocketMessage) => void | Promise<void>;

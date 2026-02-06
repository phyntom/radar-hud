/**
 * Client state tracking for each WebSocket connection
 */
export interface ClientState {
  isPlaying: boolean; // Whether playback is active
  playbackSpeed: number; // Playback speed multiplier (0.1 - 10)
  currentIndex: number; // Current position in messages array
  simTime: number; // Current simulation time in milliseconds
  realStartTime: number;
  action?: unknown; // Real-world timestamp when playback started/resumed
}

/**
 * WebSocket client type with Bun's native typing
 * Extends the base WebSocket with custom data property
 */
export type WSClient = {
  send: (data: string | Buffer) => void; // Bun supports both string and Buffer
  readyState: number; // WebSocket ready state (0-3)
  data: ClientState; // Custom data attached to this connection
};

/**
 * Simulation message structure from JSONL file
 */
export interface SimMessage {
  type: string; // Message type (position, telemetry, status, etc.)
  msecTime: string; // Timestamp in milliseconds as string
  [key: string]: unknown; // Additional dynamic properties
}

/**
 * Server data container holding all loaded messages
 */
export interface ServerData {
  messages: SimMessage[]; // All messages loaded from file
  simStartTime: number; // Simulation start time in milliseconds
  minTime: number; // Earliest message timestamp
  maxTime: number; // Latest message timestamp
}

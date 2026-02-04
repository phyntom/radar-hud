// src/radar/websocketClient.ts - WebSocket client for streaming flight data
import type { Aircraft } from "@/types/Aircraft";
import type { SimMessage } from "@/types/SimMessage";
import { processMessage, getAircrafts, clearCache } from "./simDataParser";

export interface RadarStreamClient {
  connect: () => Promise<void>;
  disconnect: () => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
  onAircraftsUpdate: (callback: (aircrafts: Aircraft[]) => void) => void;
  onStatusChange: (callback: (status: StreamStatus) => void) => void;
  onTimeUpdate: (callback: (simTime: number) => void) => void;
}

export interface StreamStatus {
  connected: boolean;
  isPlaying: boolean;
  speed: number;
  progress: number;
  totalMessages: number;
}

const WS_URL = "ws://localhost:3001/ws";

export function createRadarStreamClient(): RadarStreamClient {
  let ws: WebSocket | null = null;
  let aircraftsCallback: ((aircrafts: Aircraft[]) => void) | null = null;
  let statusCallback: ((status: StreamStatus) => void) | null = null;
  let timeCallback: ((simTime: number) => void) | null = null;

  const status: StreamStatus = {
    connected: false,
    isPlaying: false,
    speed: 1,
    progress: 0,
    totalMessages: 0,
  };

  function updateStatus(updates: Partial<StreamStatus>) {
    Object.assign(status, updates);
    statusCallback?.(status);
  }

  function handleMessage(event: MessageEvent) {
    try {
      const data = JSON.parse(event.data);

      switch (data.type) {
        case "init":
          updateStatus({ totalMessages: data.totalMessages });
          timeCallback?.(data.startTime);
          break;

        case "messages":
          // Process each message through the parser
          for (const msg of data.messages as SimMessage[]) {
            processMessage(msg);
          }
          console.log(`Processed ${data.messages.length} messages`);
          // Update aircraft list
          aircraftsCallback?.(getAircrafts());
          // Update progress and time
          updateStatus({ progress: data.progress });
          timeCallback?.(data.simTime);
          break;

        case "status":
          updateStatus({ isPlaying: data.isPlaying });
          break;

        case "speed":
          updateStatus({ speed: data.speed });
          break;

        case "reset":
          clearCache();
          aircraftsCallback?.([]);
          updateStatus({ progress: 0, isPlaying: false });
          timeCallback?.(data.simTime);
          break;

        case "seeked":
          timeCallback?.(data.simTime);
          break;

        case "finished":
          updateStatus({ isPlaying: false, progress: 1 });
          break;
      }
    } catch (err) {
      console.error("Error handling WebSocket message:", err);
    }
  }

  return {
    connect(): Promise<void> {
      return new Promise((resolve, reject) => {
        clearCache();

        ws = new WebSocket(WS_URL);

        ws.onopen = () => {
          updateStatus({ connected: true });
          resolve();
        };

        ws.onclose = () => {
          updateStatus({ connected: false, isPlaying: false });
        };

        ws.onerror = (error) => {
          console.error("WebSocket error:", error);
          reject(error);
        };

        ws.onmessage = handleMessage;
      });
    },

    disconnect() {
      if (ws) {
        ws.close();
        ws = null;
      }
      clearCache();
      updateStatus({ connected: false, isPlaying: false });
    },

    play() {
      console.log("sending play command");
      ws?.send(JSON.stringify({ action: "play" }));
    },

    pause() {
      ws?.send(JSON.stringify({ action: "pause" }));
    },

    reset() {
      ws?.send(JSON.stringify({ action: "reset" }));
    },

    setSpeed(speed: number) {
      ws?.send(JSON.stringify({ action: "setSpeed", speed }));
    },

    onAircraftsUpdate(callback) {
      aircraftsCallback = callback;
    },

    onStatusChange(callback) {
      statusCallback = callback;
    },

    onTimeUpdate(callback) {
      timeCallback = callback;
    },
  };
}

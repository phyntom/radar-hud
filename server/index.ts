import { send } from "vite";
import type { ClientState, WSClient, SimMessage } from "././types/commons";
import type { ServerWebSocket } from "bun";
import { totalmem } from "node:os";

const PORT = process.env.PORT || 3001;

// Configuration
const CONFIG = {
  UPDATE_INTERVAL_MS: 50, // 20 updates per second
  BATCH_SIZE: 100, // Max messages per batch
  TIME_WINDOW_MS: 100, // Send messages within this time window
} as const;

// Load data asynchronously on startup
let messages: SimMessage[] = [];
let simStartTime = 0;
let minTime = 0;
let maxTime = 0;

const clients = new Set<WSClient>();

async function loadData() {
  const file = Bun.file("./flight_data/sim_data_5.jsonl");
  const text = await file.text();
  const lines = text.split("\n");

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith("start_time:")) {
      simStartTime = parseInt(trimmed.split(":")[1] ?? "0") || 0;
      continue;
    }

    try {
      const parsed = JSON.parse(trimmed) as SimMessage;
      messages.push(parsed);
    } catch {
      // Skip invalid lines
    }
  }

  messages.sort((a, b) => parseInt(a.msecTime) - parseInt(b.msecTime));

  // Calculate time range
  minTime = messages.length > 0 ? parseInt(messages[0]?.msecTime!) : 0;
  maxTime =
    messages.length > 0
      ? parseInt(messages[messages.length - 1]?.msecTime!)
      : 0;

  console.log(`Loaded ${messages.length} messages`);
  console.log(`Simulation start time: ${simStartTime}ms`);
  console.log(`Time range: ${minTime}ms - ${maxTime}ms`);
}

await loadData();

function startPlaybackLoop(ws: WSClient, state: ClientState) {
  if ((ws as any)._playbackTimer) return;

  (ws as any)._playbackTimer = setInterval(() => {
    if (!state.isPlaying) return;

    const now = Date.now();
    const deltaReal = now - state.realStartTime;
    state.realStartTime = now;

    state.simTime += deltaReal * state.playbackSpeed;

    processMessagesForClient(ws, state);
  }, CONFIG.UPDATE_INTERVAL_MS);
}

function processMessagesForClient(ws: WSClient, state: ClientState): void {
  const messagesToSend: SimMessage[] = [];

  while (state.currentIndex < messages.length) {
    const msg: SimMessage = messages[state.currentIndex]!;
    const msgTime = parseInt(msg.msecTime);

    if (msgTime <= state.simTime) {
      messagesToSend.push(msg);
      sendToClient(ws, {
        type: "messages",
        messages: msg,
        simTime: state.simTime,
        progress: state.currentIndex / messages.length,
      });
      state.currentIndex++;
    } else {
      break;
    }
  }

  // Check if finished
  if (state.currentIndex >= messages.length) {
    sendToClient(ws, {
      type: "finished",
      finalTime: maxTime,
    });
    state.isPlaying = false;
  }
}

/**
 * Handle play action
 */
function handlePlay(ws: WSClient, state: ClientState): void {
  if (state.isPlaying) return;

  state.isPlaying = true;
  state.realStartTime = Date.now();

  sendToClient(ws, {
    type: "status",
    isPlaying: true,
    simTime: state.simTime,
    speed: state.playbackSpeed,
  });

  startPlaybackLoop(ws, state);

  console.log(
    `▶️  Client playing at ${state.playbackSpeed}x from ${state.simTime}ms`,
  );
}

function sendToClient(ws: WSClient, data: unknown): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

const server = Bun.serve<ClientState>({
  port: Number(PORT),
  fetch(req, server) {
    const url = new URL(req.url);
    if (url.pathname === "/ws") {
      const upgraded = server.upgrade(req, {
        data: {
          isPlaying: false, // Whether playback is active
          playbackSpeed: 1, // Playback speed multiplier (0.1 - 10)
          currentIndex: 0, // Current position in messages array
          simTime: simStartTime, // Current simulation time in milliseconds
          realStartTime: Date.now(), //
        },
      });
      if (!upgraded) {
        return new Response("WebSocket upgrade failed", { status: 400 });
      }
      return undefined;
    }
    return new Response("Radar Stream Server is running.");
  },
  websocket: {
    perMessageDeflate: true, // Enable compression
    maxPayloadLength: 16 * 1024 * 1024, // 16MB
    open(ws: ServerWebSocket<ClientState>) {
      console.log("🔌 Client connected");
      ws.data = {
        isPlaying: false,
        playbackSpeed: 1,
        currentIndex: 0,
        simTime: simStartTime,
        realStartTime: Date.now(),
      };

      clients.add(ws);
      sendToClient(ws, {
        type: "init",
        ...ws.data,
        totalMessages: messages.length,
      });
      // Don't send messages yet - wait for play command
      console.log(`📊 Active clients: ${clients.size}`);
    },
    message(ws, message) {
      const state = ws.data;
      try {
        const data = JSON.parse(message.toString());
        switch (data.action) {
          case "play":
            handlePlay(ws, state);
            break;
        }
      } catch (error) {}
    },
    close(ws, code, reason) {
      console.log("Client disconnected");
    },
  },
});

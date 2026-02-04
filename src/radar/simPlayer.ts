import {
  parseSimLine,
  processMessage,
  getAircrafts,
  clearCache,
} from "./simDataParser";
import type { Aircraft } from "@/types/Aircraft";
import type { SimMessage } from "@/types/SimMessage";

export interface SimPlayer {
  messages: SimMessage[];
  currentIndex: number;
  simStartTime: number;
  realStartTime: number;
  isPlaying: boolean;
  playbackSpeed: number;
  aircrafts: Aircraft[];
}

export function createSimPlayer(jsonlContent: string): SimPlayer {
  clearCache();

  const lines = jsonlContent.split("\n");
  const messages: SimMessage[] = [];
  let simStartTime = 0;

  // Parse start_time if present
  const firstLine = lines[0]?.trim();
  if (firstLine?.startsWith("start_time:")) {
    simStartTime = parseInt(firstLine.split(":")[1]) || 0;
  }

  // Parse all messages
  for (const line of lines) {
    const msg = parseSimLine(line);
    if (msg) {
      messages.push(msg);
    }
  }

  // Sort by time
  messages.sort((a, b) => parseInt(a.msecTime) - parseInt(b.msecTime));

  return {
    messages,
    currentIndex: 0,
    simStartTime,
    realStartTime: 0,
    isPlaying: false,
    playbackSpeed: 1,
    aircrafts: [],
  };
}

export function resetPlayer(player: SimPlayer): void {
  clearCache();
  player.currentIndex = 0;
  player.isPlaying = false;
  player.aircrafts = [];
}

export function processMessagesUpToTime(
  player: SimPlayer,
  simTime: number,
): Aircraft[] {
  while (player.currentIndex < player.messages.length) {
    const msg = player.messages[player.currentIndex];
    const msgTime = parseInt(msg.msecTime);

    if (msgTime <= simTime) {
      processMessage(msg);
      player.currentIndex++;
    } else {
      break;
    }
  }

  player.aircrafts = getAircrafts();
  return player.aircrafts;
}

export function getCurrentSimTime(player: SimPlayer): number {
  if (!player.isPlaying) return player.simStartTime;

  const elapsed =
    (performance.now() - player.realStartTime) * player.playbackSpeed;
  return player.simStartTime + elapsed;
}

export function startPlayback(player: SimPlayer): void {
  player.isPlaying = true;
  player.realStartTime = performance.now();
}

export function pausePlayback(player: SimPlayer): void {
  // Save current position before pausing
  if (player.isPlaying) {
    player.simStartTime = getCurrentSimTime(player);
  }
  player.isPlaying = false;
}

export function setPlaybackSpeed(player: SimPlayer, speed: number): void {
  // Adjust to maintain current position when speed changes
  if (player.isPlaying) {
    player.simStartTime = getCurrentSimTime(player);
    player.realStartTime = performance.now();
  }
  player.playbackSpeed = speed;
}

export function seekTo(player: SimPlayer, simTime: number): void {
  clearCache();
  player.currentIndex = 0;
  player.simStartTime = simTime;
  player.realStartTime = performance.now();
  processMessagesUpToTime(player, simTime);
}

export function isFinished(player: SimPlayer): boolean {
  return player.currentIndex >= player.messages.length;
}

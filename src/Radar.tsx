import { useEffect, useRef, useState, useCallback } from "react";
import { initRadarGPU, type RadarRenderer } from "./radar/webgpu";
import {
  createRadarStreamClient,
  type RadarStreamClient,
  type StreamStatus,
} from "./radar/websocketClient";

export default function Radar() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<RadarRenderer | null>(null);
  const clientRef = useRef<RadarStreamClient | null>(null);

  const [size, setSize] = useState(680);
  const [status, setStatus] = useState<StreamStatus>({
    connected: false,
    isPlaying: false,
    speed: 1,
    progress: 0,
    totalMessages: 0,
  });
  const [aircraftCount, setAircraftCount] = useState(0);
  const [simTime, setSimTime] = useState(0);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  // Format milliseconds to HH:MM:SS
  const formatTime = useCallback((msec: number) => {
    const totalSeconds = Math.floor(msec / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }, []);

  // Handle resize
  useEffect(() => {
    function updateSize() {
      if (containerRef.current) {
        const parent = containerRef.current.parentElement;
        if (parent) {
          const availableWidth = parent.clientWidth;
          const availableHeight = parent.clientHeight;
          const maxSize = Math.min(availableWidth, availableHeight) - 100;
          const newSize = Math.max(280, Math.min(800, maxSize));
          setSize(newSize);
        }
      }
    }

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Initialize WebGPU and WebSocket connection
  useEffect(() => {
    let mounted = true;

    (async () => {
      if (!canvasRef.current) return;

      // Initialize renderer
      try {
        rendererRef.current = await initRadarGPU(canvasRef.current);
      } catch (err) {
        console.error("WebGPU init failed:", err);
        setConnectionError("WebGPU not supported in this browser");
        return;
      }

      // Initialize WebSocket client
      const client = createRadarStreamClient();
      clientRef.current = client;

      // Set up callbacks
      client.onAircraftsUpdate((aircrafts) => {
        if (!mounted) return;
        rendererRef.current?.updateAircrafts(aircrafts);
        setAircraftCount(aircrafts.length);
      });

      client.onStatusChange((newStatus) => {
        if (!mounted) return;
        setStatus(newStatus);
      });

      client.onTimeUpdate((time) => {
        if (!mounted) return;
        setSimTime(time);
      });

      // Connect to server
      try {
        await client.connect();
        setConnectionError(null);
        console.log("connected to WebSocket server");
      } catch (err) {
        console.error("WebSocket connection failed:", err);
        setConnectionError("Cannot connect to server. Run: bun run server");
      }
    })();

    return () => {
      mounted = false;
      clientRef.current?.disconnect();
      rendererRef.current?.destroy();
    };
  }, [size]);

  // Playback controls
  const handlePlayPause = useCallback(() => {
    if (!clientRef.current) return;

    if (status.isPlaying) {
      clientRef.current.pause();
    } else {
      clientRef.current.play();
    }
  }, [status.isPlaying]);

  const handleReset = useCallback(() => {
    clientRef.current?.reset();
  }, []);

  const handleSpeedChange = useCallback((newSpeed: number) => {
    clientRef.current?.setSpeed(newSpeed);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full p-4 bg-slate-900">
      {/* Connection Error Banner */}
      {connectionError && (
        <div className="mb-4 px-4 py-2 bg-red-600/80 text-white rounded-lg text-sm">
          {connectionError}
        </div>
      )}
      {!connectionError && status.connected && (
        <div className="mb-4 px-4 py-2 bg-green-600/80 text-white rounded-lg text-sm">
          Connected to server
        </div>
      )}

      {/* Radar Display */}
      <div
        ref={containerRef}
        className="relative rounded-full bg-black/60 border-2 border-emerald-500/40 shadow-[0_0_60px_rgba(16,185,129,0.3)]"
        style={{ width: size, height: size }}
      >
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          className="rounded-full"
        />

        {/* Radar Labels */}
        <div className="absolute top-3 left-4 text-xs font-mono text-emerald-400/80">
          KLAS RADAR
        </div>
        <div className="absolute top-3 right-4 text-xs font-mono text-emerald-400/80">
          {formatTime(simTime)}
        </div>
        <div className="absolute bottom-3 left-4 text-xs font-mono text-cyan-400/70">
          {aircraftCount} TARGETS
        </div>
        <div className="absolute bottom-3 right-4 text-xs font-mono text-emerald-400/60">
          60 NM
        </div>

        {/* Connection indicator */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2">
          <div
            className={`w-2 h-2 rounded-full ${status.connected ? "bg-green-500" : "bg-red-500"} animate-pulse`}
          />
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4 w-full max-w-md">
        <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-200"
            style={{ width: `${status.progress * 100}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="mt-4 flex items-center gap-4">
        <button
          onClick={handlePlayPause}
          disabled={!status.connected}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
        >
          {status.isPlaying ? "⏸ Pause" : "▶ Play"}
        </button>

        <button
          onClick={handleReset}
          disabled={!status.connected}
          className="px-4 py-2 bg-slate-600 hover:bg-slate-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
        >
          ⏮ Reset
        </button>

        <div className="flex items-center gap-2 ml-4">
          <span className="text-slate-400 text-sm">Speed:</span>
          {[0.5, 1, 2, 5, 10].map((s) => (
            <button
              key={s}
              onClick={() => handleSpeedChange(s)}
              disabled={!status.connected}
              className={`px-2 py-1 rounded text-sm font-mono transition-colors ${
                status.speed === s
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center gap-6 text-xs font-mono">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-cyan-400"></div>
          <span className="text-slate-400">Arrivals</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
          <span className="text-slate-400">Departures</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
          <span className="text-slate-400">Ground</span>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-2 text-xs text-slate-500 font-mono">
        {status.totalMessages > 0 && (
          <span>
            {Math.round(
              status.progress * status.totalMessages,
            ).toLocaleString()}{" "}
            / {status.totalMessages.toLocaleString()} messages
          </span>
        )}
      </div>
    </div>
  );
}

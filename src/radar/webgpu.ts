/// <reference types="@webgpu/types" />
import radarShader from "./shader.wgsl?raw";
import type { Aircraft } from "@/types/Aircraft";

export interface RadarRenderer {
  updateAircrafts: (aircrafts: Aircraft[]) => void;
  destroy: () => void;
}

export async function initRadarGPU(
  canvas: HTMLCanvasElement,
): Promise<RadarRenderer> {
  if (!navigator.gpu) {
    throw new Error("WebGPU not supported");
  }

  const adapter: GPUAdapter | null = await navigator.gpu.requestAdapter();
  if (!adapter) throw new Error("No GPU adapter found");

  const device: GPUDevice = await adapter.requestDevice();

  const context = canvas.getContext("webgpu") as GPUCanvasContext;
  const format = navigator.gpu.getPreferredCanvasFormat();

  context.configure({
    device,
    format,
    alphaMode: "premultiplied",
  });

  const width = canvas.width;
  const height = canvas.height;

  /* ---------------- Buffers ---------------- */

  const uniformBuffer = device.createBuffer({
    size: 32,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });

  const maxAircrafts = 128;
  const aircraftBuffer = device.createBuffer({
    size: maxAircrafts * 16,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  });

  /* ---------------- Pipeline ---------------- */

  const shaderModule = device.createShaderModule({
    code: radarShader,
  });

  const pipeline = device.createRenderPipeline({
    layout: "auto",
    vertex: {
      module: shaderModule,
      entryPoint: "vs",
    },
    fragment: {
      module: shaderModule,
      entryPoint: "fs",
      targets: [
        {
          format,
          blend: {
            color: {
              srcFactor: "src-alpha",
              dstFactor: "one-minus-src-alpha",
              operation: "add",
            },
            alpha: {
              srcFactor: "one",
              dstFactor: "one-minus-src-alpha",
              operation: "add",
            },
          },
        },
      ],
    },
    primitive: {
      topology: "triangle-list",
    },
  });

  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [
      { binding: 0, resource: { buffer: uniformBuffer } },
      { binding: 1, resource: { buffer: aircraftBuffer } },
    ],
  });

  /* ---------------- State ---------------- */

  let time = 0;
  let lastFrameTime = performance.now();
  let rafId = 0;
  let isDestroyed = false;
  let currentAircrafts: Aircraft[] = [];

  /* ---------------- Render Loop ---------------- */

  function render() {
    if (isDestroyed) return;

    const now = performance.now();
    const dt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;
    time += dt;

    // Upload uniforms
    device.queue.writeBuffer(
      uniformBuffer,
      0,
      new Float32Array([time, currentAircrafts.length, width, height]),
    );

    // Upload aircraft data: x, y, strength, heading
    const count = Math.min(currentAircrafts.length, maxAircrafts);
    const aircraftData = new Float32Array(count * 4);

    for (let i = 0; i < count; i++) {
      const a = currentAircrafts[i];
      aircraftData[i * 4 + 0] = a.x;
      aircraftData[i * 4 + 1] = a.y;
      aircraftData[i * 4 + 2] = a.strength;
      aircraftData[i * 4 + 3] = a.heading;
    }

    device.queue.writeBuffer(aircraftBuffer, 0, aircraftData);

    // Render pass
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [
        {
          view: context.getCurrentTexture().createView(),
          loadOp: "clear",
          storeOp: "store",
          clearValue: { r: 0.02, g: 0.03, b: 0.05, a: 1 },
        },
      ],
    });

    pass.setPipeline(pipeline);
    pass.setBindGroup(0, bindGroup);
    pass.draw(6);
    pass.end();

    device.queue.submit([encoder.finish()]);
    rafId = requestAnimationFrame(render);
  }

  rafId = requestAnimationFrame(render);

  /* ---------------- Public API ---------------- */

  return {
    updateAircrafts(aircrafts: Aircraft[]) {
      currentAircrafts = aircrafts;
    },
    destroy() {
      isDestroyed = true;
      cancelAnimationFrame(rafId);
      device.destroy();
    },
  };
}

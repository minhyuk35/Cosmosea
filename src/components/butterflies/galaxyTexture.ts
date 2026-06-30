import * as THREE from "three";

let cached: THREE.CanvasTexture | null = null;

export function createGalaxyTexture(): THREE.CanvasTexture {
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;

  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.52);
  core.addColorStop(0, "rgba(255,255,255,0.95)");
  core.addColorStop(0.18, "rgba(255,255,255,0.85)");
  core.addColorStop(0.45, "rgba(225,232,255,0.5)");
  core.addColorStop(0.75, "rgba(200,212,255,0.2)");
  core.addColorStop(1, "rgba(200,212,255,0)");
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 5; i++) {
    const bx = cx + (Math.random() - 0.5) * size * 0.7;
    const by = cy + (Math.random() - 0.5) * size * 0.7;
    const radius = size * (0.08 + Math.random() * 0.12);
    const blob = ctx.createRadialGradient(bx, by, 0, bx, by, radius);
    blob.addColorStop(0, "rgba(255,255,255,0.45)");
    blob.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = blob;
    ctx.beginPath();
    ctx.arc(bx, by, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const d = Math.hypot(x - cx, y - cy) / (size * 0.5);
    const alpha = Math.max(0, 1 - d) * (0.4 + Math.random() * 0.6);
    const r = Math.random() * 1.1 + 0.2;
    ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  cached = texture;
  return texture;
}

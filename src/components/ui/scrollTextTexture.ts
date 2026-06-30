import * as THREE from "three";

const PX_PER_UNIT = 80;
// Render the canvas at higher resolution than its world footprint so the
// poem stays crisp as the camera drifts close to it.
const SUPERSAMPLE = 2;

function fontFor(sizePx: number) {
  return `500 ${sizePx}px "Noto Serif KR", "Apple SD Gothic Neo", "Malgun Gothic", serif`;
}

export function createTextTexture(
  lines: string[],
  fontSizePx = 64
): { texture: THREE.CanvasTexture; width: number; height: number } {
  const lineHeight = fontSizePx * 1.5;
  const padding = fontSizePx * 0.9;

  const measureCtx = document.createElement("canvas").getContext("2d")!;
  measureCtx.font = fontFor(fontSizePx);
  let maxWidth = 0;
  for (const line of lines) {
    maxWidth = Math.max(maxWidth, measureCtx.measureText(line).width);
  }

  const logicalW = Math.ceil(maxWidth + padding * 2);
  const logicalH = Math.ceil(lineHeight * lines.length + padding * 1.2);

  const canvas = document.createElement("canvas");
  canvas.width = logicalW * SUPERSAMPLE;
  canvas.height = logicalH * SUPERSAMPLE;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(SUPERSAMPLE, SUPERSAMPLE);

  ctx.font = fontFor(fontSizePx);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // letterSpacing is widely supported on modern canvases; harmless if ignored.
  (ctx as unknown as { letterSpacing: string }).letterSpacing = `${fontSizePx * 0.03}px`;

  const gradient = ctx.createLinearGradient(0, 0, 0, logicalH);
  gradient.addColorStop(0, "rgba(255,255,255,0.98)");
  gradient.addColorStop(1, "rgba(207,224,255,0.92)");

  lines.forEach((line, i) => {
    const y = padding * 0.6 + lineHeight * (i + 0.5);
    ctx.shadowColor = "rgba(150,190,255,0.85)";
    ctx.shadowBlur = fontSizePx * 0.55;
    ctx.fillStyle = gradient;
    ctx.fillText(line, logicalW / 2, y);
    ctx.fillText(line, logicalW / 2, y);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  return { texture, width: logicalW / PX_PER_UNIT, height: logicalH / PX_PER_UNIT };
}

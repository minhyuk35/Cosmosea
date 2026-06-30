import * as THREE from "three";

const tmpA = new THREE.Vector3();
const tmpB = new THREE.Vector3();

/**
 * Traces a slow, continuous elliptical loop in XZ (same angular frequency on both
 * axes) so the planar velocity never collapses to zero — that degeneracy was what
 * caused the heading (and therefore the tail-wave) to snap during turns.
 */
export function whalePositionAt(
  t: number,
  out: THREE.Vector3,
  offsetX = 0,
  offsetY = 0,
  offsetZ = 0,
  phase = 0,
  pathScale = 1
): THREE.Vector3 {
  const tt = t + phase;
  out.set(
    Math.sin(tt * 0.035) * 20 * pathScale + offsetX,
    Math.sin(tt * 0.05 + 1.3) * 4 * pathScale - 1 + offsetY,
    Math.cos(tt * 0.035) * 16 * pathScale - 40 + offsetZ
  );
  return out;
}

export function whaleHeadingAt(
  t: number,
  out: THREE.Vector3,
  offsetX = 0,
  offsetY = 0,
  offsetZ = 0,
  phase = 0,
  pathScale = 1
): THREE.Vector3 {
  whalePositionAt(t, tmpA, offsetX, offsetY, offsetZ, phase, pathScale);
  whalePositionAt(t + 0.05, tmpB, offsetX, offsetY, offsetZ, phase, pathScale);
  out.copy(tmpB).sub(tmpA).normalize();
  return out;
}

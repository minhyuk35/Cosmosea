import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type WhaleGeometryResult = {
  geometry: THREE.BufferGeometry;
  length: number;
  height: number;
  width: number;
};

/**
 * Flattens every mesh in the loaded whale GLTF into one non-indexed BufferGeometry,
 * baking each submesh's flat color into a vertex color and a per-face centroid
 * (for the faceted "crystal" shimmer) and a head→tail attribute (for the swim wave).
 * The source model's local +Z is the head; -Z is the tail.
 */
export function buildWhaleGeometry(scene: THREE.Object3D): WhaleGeometryResult {
  const parts: THREE.BufferGeometry[] = [];

  scene.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;

    const geo = mesh.geometry.clone().toNonIndexed();
    const material = mesh.material as THREE.MeshStandardMaterial;
    const color = material?.color ?? new THREE.Color(1, 1, 1);

    const count = geo.attributes.position.count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    if (!geo.attributes.uv) {
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
    }

    for (const key of Object.keys(geo.attributes)) {
      if (!["position", "normal", "uv", "color"].includes(key)) geo.deleteAttribute(key);
    }

    parts.push(geo);
  });

  const merged = mergeGeometries(parts, false) ?? parts[0];
  merged.computeVertexNormals();
  merged.computeBoundingBox();
  const box = merged.boundingBox!.clone();

  const posAttr = merged.attributes.position;
  const count = posAttr.count;
  const lengthZ = Math.max(box.max.z - box.min.z, 0.0001);

  const along = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    along[i] = THREE.MathUtils.clamp((box.max.z - posAttr.getZ(i)) / lengthZ, 0, 1);
  }
  merged.setAttribute("aAlong", new THREE.BufferAttribute(along, 1));

  const center = new THREE.Vector3();
  box.getCenter(center);
  merged.translate(-center.x, -center.y, -center.z);

  const centers = new Float32Array(count * 3);
  const posArr = posAttr.array as Float32Array;
  for (let i = 0; i < count; i += 3) {
    for (let axis = 0; axis < 3; axis++) {
      const a = posArr[i * 3 + axis];
      const b = posArr[(i + 1) * 3 + axis];
      const c = posArr[(i + 2) * 3 + axis];
      const avg = (a + b + c) / 3;
      centers[i * 3 + axis] = avg;
      centers[(i + 1) * 3 + axis] = avg;
      centers[(i + 2) * 3 + axis] = avg;
    }
  }
  merged.setAttribute("aCenter", new THREE.BufferAttribute(centers, 3));

  return {
    geometry: merged,
    length: lengthZ,
    height: box.max.y - box.min.y,
    width: box.max.x - box.min.x,
  };
}

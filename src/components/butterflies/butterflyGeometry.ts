import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

function singleWing(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.15, 0.85, 1.05, 1.05, 1.25, 0.3);
  shape.bezierCurveTo(1.5, -0.25, 1.05, -0.5, 0.55, -0.3);
  shape.bezierCurveTo(0.7, -0.85, 0.15, -0.95, 0, -0.5);
  shape.closePath();

  const geometry = new THREE.ShapeGeometry(shape, 8);
  geometry.rotateX(Math.PI / 2);
  return geometry;
}

export function buildButterflyGeometry(): THREE.BufferGeometry {
  const left = singleWing();
  const right = left.clone();
  right.scale(1, 1, -1);

  const merged = mergeGeometries([left, right], false) ?? left;
  merged.computeVertexNormals();
  return merged;
}

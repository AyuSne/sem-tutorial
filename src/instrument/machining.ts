import * as T from 'three';
import type { GeometryHelpers } from '../visualization/renderer/geometry-helpers';
import type { AlloyName } from '../visualization/renderer/alloy-materials';

// Socket recesses share one pair of geometries per pitch circle. The +Y axis
// points out of the flange. For the section, omit fasteners in front of z=0.
export function socketRing(
  h: GeometryHelpers,
  parent: T.Group,
  y: number,
  radius: number,
  count: number,
  r: number,
  shell?: T.Object3D[],
) {
  const shape = new T.Shape();
  shape.absarc(0, 0, r, 0, Math.PI * 2, false);
  const socket = new T.Path();
  for (let i = 0; i <= 6; i++) {
    const a = (-i * Math.PI) / 3;
    const x = Math.cos(a) * r * 0.55,
      z = Math.sin(a) * r * 0.55;
    if (i) socket.lineTo(x, z);
    else socket.moveTo(x, z);
  }
  shape.holes.push(socket);
  const head = new T.ExtrudeGeometry(shape, {
    depth: r * 0.71,
    bevelSegments: 1,
    bevelSize: r * 0.065,
    bevelThickness: r * 0.06,
    curveSegments: 12,
  });
  head.rotateX(-Math.PI / 2);
  const washer = new T.CylinderGeometry(r * 1.27, r * 1.32, r * 0.22, 28);
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) * 2 * Math.PI) / count;
    const set = h.group(parent);
    set.position.set(radius * Math.cos(a), y, radius * Math.sin(a));
    if (set.position.z > 0) shell?.push(set);
    h.mesh(set, washer, 'edge').position.y = r * 0.11;
    h.mesh(set, head, 'steel').position.y = r * 0.25;
  }
}

export function collar(
  h: GeometryHelpers,
  parent: T.Group,
  r: number,
  y: number,
  length: number,
  finish: AlloyName,
) {
  const profile = new T.Shape();
  for (let i = 0; i < 128; i++) {
    const a = (i * Math.PI) / 64,
      radius = r * (i % 2 ? 0.935 : 1);
    const x = radius * Math.cos(a),
      z = radius * Math.sin(a);
    if (i === 0) profile.moveTo(x, z);
    else profile.lineTo(x, z);
  }
  profile.closePath();
  const body = new T.ExtrudeGeometry(profile, { depth: length, bevelEnabled: false });
  body.rotateX(-Math.PI / 2);
  h.mesh(parent, body, finish).position.y = y;
}

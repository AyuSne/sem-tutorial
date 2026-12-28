// 参考剖面的机械边界。尺寸采用整机展示坐标，不作为机型装配公差。
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { GeometryHelpers } from '../visualization/renderer/geometry-helpers';
import { mount } from '../physics/chamber';
import { chamberScale } from './chamber-transition';

export const etHeight = -6.43 + mount.gridHeight * chamberScale;

// 从剖切边缘开半圆缺口，内外弧在同一 (y,z) 上配对，形成有厚度的探头孔壁。
export function chamberWall(h: GeometryHelpers, parent: T.Group, shell: T.Object3D[], cut: T.Object3D[]) {
  const wall = h.group(parent);
  const bore = 0.89;
  const bottom = -10.32,
    top = -3.28;
  const edge = (r: number, y: number, z: number) => new T.Vector3(-Math.sqrt(r * r - z * z), y, z);
  const faces: Record<string, number[]> = { iron: [], section: [], edge: [] };
  function quad(key: string, a: T.Vector3, b: T.Vector3, c: T.Vector3, d: T.Vector3) {
    for (const v of [a, b, c, a, c, d]) faces[key].push(v.x, v.y, v.z);
  }
  const throat = (a: number) => {
    const y = etHeight + bore * Math.sin(a),
      z = -bore * Math.cos(a);
    return [edge(5.85, y, z), edge(6.55, y, z)];
  };
  for (let j = 0; j < 32; j++) {
    const a = (j * Math.PI) / 32 - Math.PI / 2,
      b = a + Math.PI / 32;
    const [i, o] = throat(a),
      [i2, o2] = throat(b);
    quad('edge', i, o, o2, i2);
  }
  for (const y of [bottom, top]) {
    const sign = y === bottom ? -1 : 1;
    const [i, o] = throat((sign * Math.PI) / 2);
    quad('section', i, o, edge(6.55, y, 0), edge(5.85, y, 0));
    for (const r of [5.85, 6.55]) {
      for (let j = 0; j < 16; j++) {
        const a = (j * Math.PI) / 32,
          b = a + Math.PI / 32;
        const p = throat(sign * a)[r === 5.85 ? 0 : 1],
          q = throat(sign * b)[r === 5.85 ? 0 : 1];
        quad('iron', p, q, edge(r, y, q.z), edge(r, y, p.z));
      }
    }
  }
  for (const r of [5.85, 6.55]) {
    const angle = Math.asin(bore / r);
    const surface = new T.CylinderGeometry(
      r,
      r,
      top - bottom,
      120,
      1,
      true,
      Math.PI / 2,
      Math.PI - angle,
    );
    h.mesh(wall, surface, 'iron').position.y = (top + bottom) / 2;
  }
  quad(
    'section',
    new T.Vector3(5.85, bottom, 0),
    new T.Vector3(6.55, bottom, 0),
    new T.Vector3(6.55, top, 0),
    new T.Vector3(5.85, top, 0),
  );
  for (const key of ['iron', 'edge', 'section'] as const) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(faces[key], 3));
    g.computeVertexNormals();
    if (key === 'section') cut.push(h.mesh(parent, g, key));
    else h.mesh(wall, g, key);
  }

  const front = wall.clone();
  front.scale.z = -1;
  parent.add(front);
  shell.push(front);
  // 侧装探头和法兰同轴，套管留空，保留孔内的光电读出。
  const socket = h.group(parent);
  socket.position.set(-6.5, etHeight, 0);
  socket.rotation.z = Math.PI / 2;
  h.barrel(socket, bore, 1.24, -0.06, 0.88, 'steel', 'section');
  h.barrel(socket, bore, 1.54, 0.76, 1.04, 'iron', 'section');
  h.barrel(socket, bore, 1.55, 1.04, 1.13, 'lip', 'lip');
  h.barrel(socket, 0.06, bore, 1.08, 1.26, 'edge', 'edge');
  // 密封端盖与基座的分层承台。
  h.barrel(parent, 5.78, 6.66, -3.58, -3.31, 'edge', 'section');
  h.barrel(parent, 5.82, 6.8, -10.34, -9.98, 'steel', 'section');
  h.barrel(parent, 5.84, 6.66, -9.98, -9.88, 'edge', 'edge');
  h.barrel(parent, 0.02, 7.08, -10.86, -10.32, 'iron', 'section');
  for (const [w, d, y, t, finish] of [
    [15.65, 14.9, -10.95, 0.24, 'steel'],
    [15.3, 14.62, -11.2, 0.28, 'edge'],
    [15.55, 14.82, -11.6, 0.57, 'shield'],
  ] as const)
    h.mesh(parent, new RoundedBoxGeometry(w, t, d, 3, 0.1), finish).position.set(0, y, 0);
  for (const x of [-5.8, 5.8])
    for (const z of [-5.5, 5.5]) {
      h.mesh(parent, new T.CylinderGeometry(0.79, 0.72, 0.28, 40), 'edge').position.set(x, -12, z);
      h.mesh(parent, new T.CylinderGeometry(0.69, 0.69, 0.14, 40), 'shadow').position.set(x, -12.2, z);
    }
}

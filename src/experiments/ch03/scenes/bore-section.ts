import * as THREE from 'three';
import type { SelectorOpticsResult } from '@/physics/deflector-selector';
import type { GeometryHelpers } from '@/visualization/renderer/geometry-helpers';

// Unit-radius entrance disk. Local +x points away from the disk centre.
// At fixed transverse z the far wall is x = sqrt(1-z²).
export function traceBore(x: number, z: number, travel: number) {
  const clearance = Math.sqrt(Math.max(0, 1 - z * z)) - x;
  const passed = travel <= clearance;
  const fraction = passed ? 1 : clearance / travel;
  return { passed, fraction, end: x + travel * fraction };
}

export function createBoreSection({ group, barrel, line, vec, basic, clear }: GeometryHelpers) {
  const section = group();
  const wall = group(section);
  const radius = 2;
  barrel(wall, radius, 4.5, -0.5, 0.5, 'moly', 'molyFace', 120);
  const bundle = group(section);
  const tracks: THREE.Vector3[][] = [];
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.058, 10, 8), basic(0xffae46), 64);
  dots.frustumCulled = false;
  section.add(dots);
  const matrix = new THREE.Matrix4();
  let previous: SelectorOpticsResult | undefined;
  let half = 0;

  function update(info: SelectorOpticsResult, thickness: number, t: number) {
    if (previous !== info) {
      previous = info;
      clear(bundle);
      tracks.length = 0;
      // Independent axial magnification. The two mouth planes remain symmetric.
      half = thickness * .029;
      wall.scale.y = 2 * half;
      const travel = 2 * info.overlap.delta / info.hole.um;
      const slope = radius * travel / (2 * half);
      const hits: THREE.Vector3[] = [];
      for (let i = 0; i < dots.count; i++) {
        const r = Math.sqrt((i + .5) / dots.count);
        const a = i * Math.PI * (3 - Math.sqrt(5));
        // Keep a witness ray inside even the last sliver of an open bore.
        // At cutoff the limiting tangent has zero area and is not transmitted.
        const witness = i === 0 && !info.blocked;
        const x = witness ? -travel / 2 : r * Math.cos(a);
        const z = witness ? 0 : r * Math.sin(a);
        const { passed, fraction, end } = traceBore(x, z, travel);
        const start = vec(radius*x, half, radius*z);
        const stop = vec(radius*end, half*(1-2*fraction), radius*z);
        const pts = [start.clone().add(vec(-slope, 1, 0).multiplyScalar(5.7-half)), start, stop];
        if (passed) pts.push(stop.clone().add(vec(slope, -1, 0).multiplyScalar(5.7-half)));
        else hits.push(stop);
        tracks.push(pts);
        line(bundle, pts, passed ? 0xff8e25 : 0xb76438, passed ? .78 : .38);
      }
      if (hits.length) {
        const marks = new THREE.InstancedMesh(new THREE.SphereGeometry(.075, 12, 8), basic(0xff5924), hits.length);
        hits.forEach((hit, i) => marks.setMatrixAt(i, matrix.makeTranslation(hit)));
        bundle.add(marks);
      }
    }
    tracks.forEach((pts, i) => {
      const u = (t + i * .618034) % 1;
      const pos = pts[0].clone().lerp(pts[pts.length - 1], u);
      dots.setMatrixAt(i, matrix.makeTranslation(pos));
    });
    dots.instanceMatrix.needsUpdate = true;
    return half;
  }
  return { section, update };
}

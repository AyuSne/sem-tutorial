// 程序化精密零件共享几何构造器：半剖旋转体、倒角圆筒与管状三维矢量箭头。
import * as THREE from 'three';
import type { AlloyLibrary, AlloyName } from './alloy-materials';

export interface TubularArrow {
  group: THREE.Group;
  shaft: THREE.Mesh;
  head: THREE.Mesh;
  headL: number;
  mat: THREE.MeshBasicMaterial;
}

export interface GeometryHelpers {
  vec: (x?: number, y?: number, z?: number) => THREE.Vector3;
  basic: (color: number, opacity?: number) => THREE.MeshBasicMaterial;
  group: (parent?: THREE.Object3D) => THREE.Group;
  mesh: (g: THREE.Object3D, geo: THREE.BufferGeometry, mat: AlloyName | THREE.Material) => THREE.Mesh;
  part: (
    g: THREE.Object3D,
    arr: [number, number][],
    mat: AlloyName,
    face?: AlloyName | null,
    segs?: number
  ) => void;
  barrel: (
    g: THREE.Object3D,
    lo: number,
    hi: number,
    b: number,
    t: number,
    mat: AlloyName,
    face?: AlloyName | null,
    segs?: number
  ) => void;
  line: (
    g: THREE.Object3D,
    pts: THREE.Vector3[],
    col: number,
    alpha?: number,
    order?: boolean
  ) => THREE.Line;
  clear: (g: THREE.Object3D) => void;
  makeArrow: (
    parent: THREE.Object3D,
    color: number,
    shaftR?: number,
    headR?: number,
    headL?: number
  ) => TubularArrow;
  setArrow: (arrow: TubularArrow, origin: THREE.Vector3, dir: THREE.Vector3, len: number) => void;
  syncNight: () => void;
}

const PI = Math.PI;

export function createGeometryHelpers(
  root: THREE.Group,
  mats: AlloyLibrary,
  shell: THREE.Object3D[],
  cut: THREE.Object3D[],
  sharpShoulders = false
): GeometryHelpers {
  const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const basic = (color: number, opacity = 1) =>
    new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity });

  function group(parent: THREE.Object3D = root): THREE.Group {
    const g = new THREE.Group();
    parent.add(g);
    return g;
  }

  function mesh(
    g: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: AlloyName | THREE.Material
  ): THREE.Mesh {
    const m = new THREE.Mesh(geo, typeof mat === 'string' ? mats[mat] : mat);
    g.add(m);
    return m;
  }

  function part(
    g: THREE.Object3D,
    arr: [number, number][],
    m: AlloyName,
    face: AlloyName | null = 'section',
    segs = 96
  ): void {
    const vs = arr.map(([x, y]) => new THREE.Vector2(x, y));
    const shape = new THREE.Shape(vs);
    for (const [i, start] of ([PI / 2, -PI / 2] as const).entries()) {
      // 车削肩两侧各用本段法线，避免孔内壁和水平端面被插值成鼓包。
      const profile = sharpShoulders
        ? vs.flatMap((v,j) => [v,vs[(j+1)%vs.length]])
        : vs.concat([vs[0]]);
      const lathe = new THREE.LatheGeometry(profile, segs, start, PI);
      if (sharpShoulders) {
        for (let j=0;j<profile.length;j+=2) {
          const tangent = profile[j+1].clone().sub(profile[j]).normalize();
          for (let k=0;k<=segs;k++) {
            const angle = start + PI*k/segs;
            const i0 = k*profile.length+j;
            for(let idx=i0;idx<=i0+1;idx++) lathe.attributes.normal.setXYZ(idx,
              tangent.y*Math.sin(angle), -tangent.x, tangent.y*Math.cos(angle));
          }
        }
      }
      const item = mesh(g,lathe,m);
      if (i === 1) shell.push(item);
    }
    if (face) {
      for (const s of [-1, 1]) {
        const end = mesh(g, new THREE.ShapeGeometry(shape), face);
        end.scale.x = s;
        end.position.z = 0.001;
        cut.push(end);
      }
    }
  }

  function barrel(
    g: THREE.Object3D,
    lo: number,
    hi: number,
    b: number,
    t: number,
    m: AlloyName,
    face: AlloyName | null = m,
    segs = 96
  ): void {
    const e = Math.min(0.067, (hi - lo) * 0.22, (t - b) * 0.22);
    part(
      g,
      [
        [lo, b + e],
        [lo + e, b],
        [hi - e, b],
        [hi, b + e],
        [hi, t - e],
        [hi - e, t],
        [lo + e, t],
        [lo, t - e],
      ],
      m,
      face,
      segs
    );
  }

  function line(
    g: THREE.Object3D,
    pts: THREE.Vector3[],
    col: number,
    alpha = 1,
    order = false
  ): THREE.Line {
    const ob = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({
        color: col,
        transparent: true,
        opacity: alpha,
        depthTest: !order,
        depthWrite: false,
      })
    );
    g.add(ob);
    if (order) ob.renderOrder = 3;
    return ob;
  }

  function clear(g: THREE.Object3D): void {
    for (const child of [...g.children]) {
      const disposable = child as unknown as {
        geometry?: { dispose: () => void };
        material?: { dispose: () => void } | { dispose: () => void }[];
        dispose?: () => void;
      };
      disposable.geometry?.dispose();
      if (Array.isArray(disposable.material)) {
        disposable.material.forEach((mm) => mm.dispose());
      } else {
        disposable.material?.dispose();
      }
      disposable.dispose?.();
      g.remove(child);
    }
  }

  function makeArrow(
    parent: THREE.Object3D,
    color: number,
    shaftR = 0.044,
    headR = 0.135,
    headL = 0.36
  ): TubularArrow {
    const g = group(parent);
    const mat = new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(shaftR, shaftR, 1, 12), mat);
    const head = new THREE.Mesh(new THREE.ConeGeometry(headR, headL, 16), mat);
    shaft.renderOrder = 12;
    head.renderOrder = 12;
    g.add(shaft, head);
    return { group: g, shaft, head, headL, mat };
  }

  const UP = vec(0, 1, 0);
  function setArrow(arrow: TubularArrow, origin: THREE.Vector3, dir: THREE.Vector3, len: number): void {
    const d = dir.clone().normalize();
    const body = Math.max(0.04, len - arrow.headL);
    arrow.group.position.copy(origin);
    arrow.group.quaternion.setFromUnitVectors(UP, d);
    arrow.shaft.scale.set(1, body, 1);
    arrow.shaft.position.y = body / 2;
    arrow.head.position.y = body + arrow.headL / 2;
  }

  function syncNight(): void {
    const isNight = typeof document !== 'undefined' && document.body.classList.contains('night') ? 1 : 0;
    for (const m of Object.values(mats)) {
      if (m.uniforms?.night) m.uniforms.night.value = isNight;
    }
  }

  return { vec, basic, group, mesh, part, barrel, line, clear, makeArrow, setArrow, syncNight };
}

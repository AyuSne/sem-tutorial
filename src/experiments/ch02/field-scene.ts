import * as T from 'three';
import { createStageSlot } from '../../visualization/renderer/stage-slot';
import { instrumentAlloys } from '../../visualization/renderer/instrument-studio';
import { createGeometryHelpers } from '../../visualization/renderer/geometry-helpers';
import { contours, type FieldMap, type Layer } from './field-map';

export function fieldScene(host: HTMLElement, refresh: () => void, fail: () => void) {
  const slot = createStageSlot(host, {
    ariaLabel: '电极与等势面的轴向剖切',
    onFailure: fail,
    onThemeChange: refresh,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 40);
  const mats = instrumentAlloys(),
    groups = new Map<Layer, T.Group>();
  const lattice = new T.Group(),
    solids = new T.Group();
  scene.add(lattice, solids);
  let map: FieldMap | undefined,
    lastNight = false;
  function release(g: T.Group) {
    g.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Line) {
        o.geometry.dispose();
        if (!o.material.isShaderMaterial) o.material.dispose();
      }
    });
    g.clear();
  }
  function build(m: FieldMap, night: boolean) {
    release(lattice);
    release(solids);
    groups.clear();
    const hidden: T.Object3D[] = [];
    const tools = createGeometryHelpers(solids, mats, hidden, [], true);
    for (const metal of m.metals) {
      const g = tools.group(solids);
      groups.set(metal.id, g);
      const a = -metal.end,
        b = -metal.start;
      if (!m.hot && metal.id === 'source') {
        tools.part(
          g,
          [
            [0.001, 0],
            [0.075, 0],
            [0.075, -0.5],
            [0.025, -0.75],
            [0.001, -0.75],
          ],
          'steel',
          'molyFace',
        );
      } else {
        tools.barrel(
          g,
          Math.max(0.001, metal.r),
          metal.outer,
          a,
          b,
          metal.id === 'source' ? 'wire' : 'steel',
          metal.id === 'source' ? 'copper' : 'section',
        );
      }
      if (m.hot && metal.id === 'guard') tools.barrel(g, 0.375, 1.5, 0, 0.042, 'steel', 'section');
    }
    hidden.forEach((o) => (o.visible = false));
    const levels = m.hot
      ? [
          -400, -200, -100, -40, -15, 0, 30, 100, 200, 400, 800, 1500, 2500, 4000, 5500, 7000, 8500, 9500,
          9900,
        ]
      : [
          -200, -100, 0, 250, 500, 1000, 1500, 2000, 2500, 3000, 3500, 4500, 6000, 9000, 12000, 15000,
          18000, 19500,
        ];
    for (const { level, lines } of contours(m, levels)) {
      if (!lines.length) continue;
      const colors = night ? [0xffad71, 0xf6efd6, 0x51d6c7] : [0xb24a1d, 0x4b5354, 0x057c7b];
      const color = colors[level < 0 ? 0 : level === 0 ? 1 : 2];
      // Revolve the computed contour about the axis, leaving the front half open.
      const vertices: number[] = [],
        border: number[] = [],
        meridians: number[] = [];
      for (const [r, z, s, w] of lines) {
        for (const k of [-1, 1]) border.push(r * k, -z, 0.001, s * k, -w, 0.001);
        for (let j = 0; j < 24; j++) {
          const t = (j * Math.PI) / 24,
            u = ((j + 1) * Math.PI) / 24;
          const x = Math.cos(t),
            y = -Math.sin(t),
            X = Math.cos(u),
            Y = -Math.sin(u);
          vertices.push(
            r * x,
            -z,
            r * y,
            s * x,
            -w,
            s * y,
            s * X,
            -w,
            s * Y,
            r * x,
            -z,
            r * y,
            s * X,
            -w,
            s * Y,
            r * X,
            -z,
            r * Y,
          );
          if (j % 4 === 0 && j) meridians.push(r * x, -z, r * y, s * x, -w, s * y);
          if (r < 1.49999 && s < 1.49999) continue;
          const R = Math.max(r, s),
            Z = r > s ? z : w;
          meridians.push(R * x, -Z, R * y, R * X, -Z, R * Y);
        }
      }
      function geo(arr: number[]) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(arr, 3));
        return g;
      }
      const film = new T.Mesh(
        geo(vertices),
        new T.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.095,
          side: T.DoubleSide,
          depthWrite: false,
        }),
      );
      film.material.forceSinglePass = true;
      lattice.add(film);
      for (const [arr, opacity] of [
        [border, 0.87],
        [meridians, 0.25],
      ] as const) {
        const line = new T.LineSegments(
          geo(arr),
          new T.LineBasicMaterial({ color, opacity, transparent: true, depthWrite: false }),
        );
        line.renderOrder = 2;
        lattice.add(line);
      }
    }
    const axis = new T.Line(
      new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(0, -3.5, 0)]),
      new T.LineDashedMaterial({ color: night ? 0xaababa : 0x77807c, dashSize: 0.04, gapSize: 0.04 }),
    );
    axis.computeLineDistances();
    lattice.add(axis);
  }
  function draw(m: FieldMap, z: number, zoom: number, pitch: number, part: Layer | undefined) {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    const night = slot.isNight();
    if (map !== m || night !== lastNight) {
      map = m;
      lastNight = night;
      build(m, night);
    }
    const angle = (pitch * Math.PI) / 180;
    const full = Math.max(2.02, (1.65 * h) / w);
    const half = full * ((m.hot ? 0.51 : 0.86) / full) ** zoom;
    const middle = 1.61 * (1 - zoom) + (m.hot ? 0.27 : 1) * zoom;
    camera.top = half;
    camera.bottom = -half;
    camera.right = (half * w) / h;
    camera.left = -camera.right;
    camera.position.set(0, -middle + 12 * Math.sin(angle), 12 * Math.cos(angle));
    camera.lookAt(0, -middle, 0);
    camera.updateProjectionMatrix();
    for (const mat of Object.values(mats)) mat.uniforms.night.value = night ? 1 : 0;
    for (const [id, g] of groups)
      g.traverse((o) => {
        if (o instanceof T.Mesh)
          o.onBeforeRender = () => {
            o.material.uniforms.selectPart.value = id === part ? 0.52 : 0;
            o.material.uniformsNeedUpdate = true;
          };
      });
    slot.render(scene, camera, 0xf3f4ed, 0x162328);
    const unit = h / (2 * half);
    const at = (depth: number) => h / 2 + (depth - middle) * unit * Math.cos(angle);
    return {
      unit,
      mid: w / 2,
      probe: at(z),
      h,
      w,
      labels: m.metals
        .map((t) => ({
          ...t,
          y: at(t.id === 'source' ? t.end : (t.start + t.end) / 2),
          x:
            w / 2 +
            (t.id === 'source' ? 0 : t.r * unit * (t.id === 'anode' || t.id === 'guard' ? -1 : 1)),
        }))
        .filter((t) => t.y > 0 && t.y < h),
    };
  }
  return {
    draw,
    destroy() {
      release(lattice);
      release(solids);
      Object.values(mats).forEach((m) => m.dispose());
      slot.destroy();
    },
  };
}

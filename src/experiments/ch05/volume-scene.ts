import * as T from 'three';
import { createStageSlot } from '@/visualization/renderer/stage-slot';
import { createAlloyLibrary } from '@/visualization/renderer/alloy-materials';
import { createGeometryHelpers } from '@/visualization/renderer/geometry-helpers';
import { side, layersZ, exits, plane } from '@/physics/electron-transport/volume';
import type { Accumulator } from '@/physics/electron-transport/statistics';
import type { Point } from '@/physics/electron-transport/transport';
import { nm } from './shared';

export type Pin = { label: string; x: number; y: number; right: boolean };
type View = {
  stats: Accumulator;
  yaw: number;
  pitch: number;
  tilt: number;
  fixed: boolean;
  cut: number;
  show: boolean;
  clip: boolean;
};

// Render simulated bins only, with a soft footprint for the volume and a common
// transfer function on each family of horizontal slices.
export function mapPixels(values: Float32Array, peak: number, transparent = false) {
  const data = new Uint8Array(values.length * 4);
  for (let i = 0; i < values.length; i++) {
    const u = peak ? Math.pow(values[i] / peak, 0.18) : 0;
    const hot = Math.max(0, (u - 0.53) / 0.47);
    data[4 * i] = 14 + 34 * u + 200 * hot;
    data[4 * i + 1] = 32 + 218 * u - 50 * hot;
    data[4 * i + 2] = 38 + 192 * u - 158 * hot;
    data[4 * i + 3] = transparent ? Math.min(242, 510 * u) : 255;
  }
  return data;
}
export function createVolumeScene(
  host: HTMLElement,
  failure: () => void,
  update: (pins: Pin[], width: number) => void,
) {
  const scene = new T.Scene(),
    root = new T.Group();
  scene.add(root);
  const camera = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 140);
  const { group, mesh, vec, line, basic, syncNight } = createGeometryHelpers(
    root,
    createAlloyLibrary(),
    [],
    [],
  );
  const pi = Math.PI;
  const windowGroup = group();
  // The transparent block is a viewport into a half-space, not a finite sample.
  const glass = basic(0x668888, 0.065);
  glass.depthWrite = false;
  const box = new T.BoxGeometry(12.2, 7.8, 12.2);
  const slab = mesh(windowGroup, box, glass);
  slab.position.y = -3.9;
  const edges = new T.LineSegments(
    new T.EdgesGeometry(box),
    new T.LineBasicMaterial({ color: 0x688887, transparent: true, opacity: 0.36 }),
  );
  edges.position.y = -3.9;
  windowGroup.add(edges);
  for (let i = -5; i <= 5; i++) {
    line(windowGroup, [vec(i, 0, -6.1), vec(i, 0, 6.1)], 0x668d89, i ? 0.19 : 0.43);
    line(windowGroup, [vec(-6.1, 0, i), vec(6.1, 0, i)], 0x668d89, i ? 0.19 : 0.43);
  }
  for (const k of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const lip = mesh(windowGroup, new T.BoxGeometry(12.24, 0.043, 0.042), 'steel');
      lip.rotation.y = (i * pi) / 2;
      lip.position.set(6.1 * Math.sin((i * pi) / 2), k === 1 ? 0 : -7.8, 6.1 * Math.cos((i * pi) / 2));
    }
  }
  const beam = group();
  mesh(beam, new T.CylinderGeometry(0.038, 0.038, 3.3, 14), basic(0xe97529)).position.y = 1.65;
  mesh(beam, new T.CylinderGeometry(0.145, 0.065, 3.3, 16), basic(0xffb646, 0.27)).position.y = 1.65;
  mesh(beam, new T.ConeGeometry(0.135, 0.4, 14), basic(0xe97529)).rotation.z = pi;
  beam.children[2].position.y = 0.63;
  mesh(root, new T.TorusGeometry(0.235, 0.033, 8, 48), basic(0xd16529)).rotation.x = pi / 2;
  const sheet = group();
  const plate = basic(0x17b8ab, 0.1);
  plate.depthWrite = false;
  plate.side = T.DoubleSide;
  mesh(sheet, new T.PlaneGeometry(12.2, 12.2), plate).rotation.x = -pi / 2;
  line(
    sheet,
    [vec(-6.1, 0, -6.1), vec(6.1, 0, -6.1), vec(6.1, 0, 6.1), vec(-6.1, 0, 6.1), vec(-6.1, 0, -6.1)],
    0x14958d,
    0.95,
  );
  const data = new Uint8Array(side * side * 4);
  const texture = new T.DataTexture(data, side, side, T.RGBAFormat);
  texture.colorSpace = T.SRGBColorSpace;
  texture.flipY = true;
  const slice = mesh(
    sheet,
    new T.PlaneGeometry(20, 20),
    new T.MeshBasicMaterial({ map: texture, transparent: true, side: T.DoubleSide, depthWrite: false }),
  );
  slice.rotation.x = -pi / 2;
  slice.renderOrder = 3;
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { pixels: { value: 1 }, limit: { value: 0 }, ink: { value: new T.Color() } },
    vertexShader: `attribute float weight; varying float w; uniform float pixels,limit;
    void main(){w=position.y>limit?0.:weight;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=max(1.0,pixels);}`,
    fragmentShader: `varying float w; uniform vec3 ink;
    void main(){float r=length(gl_PointCoord-.5)*2.; if(r>=1.||w==0.)discard;
    gl_FragColor=vec4(ink,w*(1.-r*r)*.24);
    #include <colorspace_fragment>
    }`,
  });
  const cloud = new T.Points(new T.BufferGeometry(), mat);
  root.add(cloud);
  const tracks = group();
  const position = (p: Point) => vec(p[0], -p[2], p[1]);
  let prev: View | undefined,
    peak = 0,
    planeY = 0,
    step = 0;
  function rebuild(stats: Accumulator) {
    const coords: number[] = [],
      weights: number[] = [];
    const values = stats.volume!.energy;
    peak = 0;
    for (const w of values) peak = Math.max(peak, w);
    for (let i = 0; i < values.length; i++) {
      if (!values[i]) continue;
      coords.push(
        (((i % side) + 0.5 - layersZ) * 10) / layersZ,
        (-(Math.floor(i / side / side) + 0.5) * 10) / layersZ,
        (((Math.floor(i / side) % side) + 0.5 - layersZ) * 10) / layersZ,
      );
      weights.push((values[i] / peak) ** 0.38);
    }
    cloud.geometry.dispose();
    cloud.geometry = new T.BufferGeometry();
    cloud.geometry.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
    cloud.geometry.setAttribute('weight', new T.Float32BufferAttribute(weights, 1));
    for (const o of [...tracks.children] as T.Line<T.BufferGeometry, T.LineBasicMaterial>[]) {
      o.geometry.dispose();
      o.material.dispose();
      tracks.remove(o);
    }
    for (const t of stats.traces) line(tracks, t.map(position), exits(t) ? 0x387dde : 0xad642e, 0.32);
  }
  function draw(v: View) {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    syncNight();
    const { stats: s, cut } = v;
    const changed = prev?.stats !== s;
    if (changed) rebuild(s);
    const span = v.fixed ? 7000 : s.span,
      scale = 10 / span;
    const ratio = s.span / span;
    const az = (v.yaw * pi) / 180,
      elev = (v.pitch * pi) / 180;
    const size = Math.max(18.2, (18 * h) / w);
    Object.assign(camera, {
      left: (-size * w) / h / 2,
      right: (size * w) / h / 2,
      top: size / 2,
      bottom: -size / 2,
    });
    camera.position.set(
      55 * Math.sin(az) * Math.cos(elev),
      -3.9 + 55 * Math.sin(elev),
      55 * Math.cos(az) * Math.cos(elev),
    );
    camera.lookAt(0, -3.9, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const pins: Pin[] = [];
    function pin(p: T.Vector3, label: string, right: boolean) {
      const pos = p.clone().project(camera);
      pins.push({ x: ((1 + pos.x) * w) / 2, y: ((1 - pos.y) * h) / 2, label, right });
    }
    beam.rotation.z = (v.tilt * pi) / 180;
    beam.visible = v.pitch < 68;
    cloud.scale.setScalar(ratio);
    mat.uniforms.pixels.value =
      ((((1.85 * h) / size) * 10) / layersZ) * ratio * Math.min(devicePixelRatio || 1, 2);
    mat.uniforms.ink.value.set(slot.isNight() ? 0x57e3d3 : 0x006c6a);
    mat.uniforms.limit.value = v.clip ? (-cut * 10) / layersZ : 1;
    sheet.position.y = ((-(cut + 0.5) * 10) / layersZ) * ratio;
    slice.scale.setScalar(ratio);
    if (changed || prev?.cut !== cut) {
      data.set(mapPixels(plane(s.volume!, cut), peak, true));
      texture.needsUpdate = true;
    }
    planeY = h * (0.5 - ((3.9 + sheet.position.y) * Math.cos(elev)) / size);
    step = (size * layersZ) / (h * 10 * ratio * Math.cos(elev));
    tracks.visible = v.show;
    tracks.scale.setScalar(scale);
    if (v.pitch < 57) pin(vec(), '入射点', false);
    const edge = 6.1 / Math.max(Math.abs(Math.cos(az)), Math.abs(Math.sin(az)));
    pin(
      vec(edge * Math.cos(az), sheet.position.y, -edge * Math.sin(az)),
      nm(-sheet.position.y / scale),
      true,
    );
    update(pins, (span * size) / (10 * h));
    prev = v;
    slot.render(scene, camera, 0xfaf9f5, 0x161d20);
  }
  const refresh = () => {
    if (prev) draw(prev);
  };
  const slot = createStageSlot(host, {
    ariaLabel: '三维输运，拖动或按方向键旋转',
    onFailure: failure,
    onThemeChange: refresh,
  });
  const observer = new ResizeObserver(refresh);
  observer.observe(host);
  return {
    draw,
    drag: (y: number) => (prev && prev.pitch < 58 && Math.abs(y - planeY) < 16 ? step : 0),
    destroy() {
      observer.disconnect();
      texture.dispose();
      scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Points) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      slot.destroy();
    },
  };
}

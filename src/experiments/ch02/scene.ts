import * as THREE from 'three';
import { createStageSlot } from '../../visualization/renderer/stage-slot';
import { instrumentAlloys, contactPass } from '../../visualization/renderer/instrument-studio';
import { createGeometryHelpers } from '../../visualization/renderer/geometry-helpers';
import { cartridge, gunHousing } from '../../instrument/gun-assembly';
import type { GunId } from '../../physics/aberration/optical-model';
export type Label = { name: string; left: number; top: number; edge: number; line: number };
import type { flightView } from './gun-flight';
import type { GunState, Part } from './gun-view';
export function scene(host: HTMLElement, inset: HTMLElement, failure: () => void, refresh: () => void) {
  const studio = contactPass();
  const slot = createStageSlot(host, {
    draw: studio.render,
    ariaLabel: '电子枪轴向半剖，使用下方控件改变视角',
    onFailure: failure,
    onThemeChange: refresh,
  });
  const detail = createStageSlot(inset, { ariaLabel: '同一枪芯的正向纵剖', onFailure: failure });
  detail.canvas.tabIndex = -1;
  const view = new THREE.Scene(),
    camera = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 100);
  const metals = instrumentAlloys();
  let root = new THREE.Group(),
    shell: THREE.Object3D[] = [],
    cut: THREE.Object3D[] = [];
  const highlight = instrumentAlloys();
  for (const material of Object.values(highlight)) material.uniforms.selectPart.value = 1.2;
  const finishes = new Map(
    (Object.keys(metals) as (keyof typeof metals)[]).map((key) => [metals[key], highlight[key]]),
  );
  let active: Part | undefined;
  const originals = new WeakMap<THREE.Mesh, THREE.ShaderMaterial>();
  function emphasize(next?: Part) {
    if (active === next) return;
    if (active)
      parts[active].traverse((o) => {
        if (o instanceof THREE.Mesh && originals.has(o)) o.material = originals.get(o)!;
      });
    active = next;
    if (next)
      parts[next].traverse((o) => {
        if (
          o instanceof THREE.Mesh &&
          o.material !== metals.ceramic &&
          (next !== 'base' ||
            (o.position.y < 0.85 && (o.geometry.type === 'TubeGeometry' || o.position.y > 0)))
        ) {
          originals.set(o, o.material);
          o.material = finishes.get(o.material)!;
        }
      });
  }
  let previousFrame = '';
  let lastInset = '';
  let built: GunId | undefined, parts: ReturnType<typeof cartridge>;
  function clear() {
    root.traverse((object) => {
      if (object instanceof THREE.Mesh) object.geometry.dispose();
    });
    view.remove(root);
  }
  function draw(state: GunState, part?: Part, tracking?: ReturnType<typeof flightView>) {
    if (!host.clientWidth || !host.clientHeight) return [];
    const frameKey = tracking
      ? [
          state.gun,
          tracking.half,
          tracking.middle,
          host.clientHeight,
          host.clientWidth,
          slot.isNight(),
          window.devicePixelRatio,
        ].join('|')
      : '';
    if (frameKey && frameKey === previousFrame) return [];
    previousFrame = frameKey;
    if (built !== state.gun) {
      clear();
      root = new THREE.Group();
      view.add(root);
      shell = [];
      cut = [];
      const tools = createGeometryHelpers(root, metals, shell, cut, true);
      parts = cartridge(root, tools, state.gun);
      gunHousing(root, tools, shell);
      active = undefined;
      built = state.gun;
    }
    emphasize(part);
    for (const material of [...Object.values(metals), ...Object.values(highlight)])
      material.uniforms.night.value = slot.isNight() ? 1 : 0;
    shell.forEach((item) => (item.visible = !state.section));
    cut.forEach((item) => (item.visible = state.section));
    const offset = state.expand * 0.01;
    parts.base.position.y = 1.52 * offset;
    parts.guard.position.y = 0.36 * offset;
    parts.extractor.position.y = -0.56 * offset;
    parts.anode.position.y = -1.45 * offset;
    const yaw = (state.yaw * Math.PI) / 180,
      pitch = (state.pitch * Math.PI) / 180;
    const width = host.clientWidth,
      height = host.clientHeight;
    // 沿轴时对准阳极中心孔。先转向，再放大，避免相机掠过外壳时丢失地标。
    const axial = THREE.MathUtils.smoothstep(-state.pitch, 58, 90);
    const normal = Math.max(3.18 + offset * 1.4, (3.76 * height) / width);
    const close = normal / 3;
    const half = tracking
      ? tracking.half
      : THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(normal, close, (state.zoom - 1) / 2),
          0.61 * Math.max(1, height / width),
          axial,
        );
    camera.top = half;
    camera.bottom = -half;
    camera.right = (half * width) / height;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    const center = tracking
      ? tracking.middle
      : THREE.MathUtils.lerp(0.36 + offset * 0.35, 0.04 + offset * 1.52, (state.zoom - 1) / 2);
    camera.position.set(
      14 * Math.sin(yaw) * Math.cos(pitch),
      center + 14 * Math.sin(pitch),
      14 * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(0, center, 0);
    slot.render(view, camera, 0xf5f4ed, 0x1b2225);
    const result: Label[] = [];
    if (tracking) return result;
    if (state.section && Math.abs(state.yaw) < 55 && Math.abs(state.pitch) < 42) {
      for (const [parent, name, radial, depth] of parts.labels) {
        const screen = parent.localToWorld(new THREE.Vector3(radial, depth, 0)).project(camera);
        const left = ((screen.x + 1) * width) / 2,
          top = ((1 - screen.y) * height) / 2;
        const edge = radial < 0 ? 10 : width - 10;
        if (top > 20 && top < height - 12 && left > 5 && left < width - 5 && Math.abs(left - edge) > 54) {
          const line = THREE.MathUtils.clamp(top + (top < height / 2 ? -18 : 20), 23, height - 8);
          result.push({ left, top, name, edge, line });
        }
      }
    }
    if (axial > 0.999) {
      const r = height / (2 * half);
      const control = state.gun === 'lab6' || state.gun === 'tungsten';
      result.push({
        name: '阳极孔',
        left: width / 2 + 0.36 * r * 0.8,
        top: height / 2 - 0.36 * r * 0.6,
        edge: width - 10,
        line: height * 0.16,
      });
      result.push({
        name: control ? '杯孔' : '引出极孔',
        left: width / 2 - (control ? 0.32 : 0.21) * r * 0.8,
        top: height / 2 + (control ? 0.32 : 0.21) * r * 0.6,
        edge: 10,
        line: height * 0.82,
      });
      result.push({
        name: '发射端',
        left: width / 2,
        top: height / 2,
        edge: width - 10,
        line: height * 0.64,
      });
    }
    // 放大窗来自同一套模型。主图散开时，右侧保持合装，便于辨认各自的座孔。
    const ratio = inset.clientWidth / Math.max(1, inset.clientHeight);
    const context = part === 'anode' || state.zoom > 1.5 || state.pitch < -42;
    const key = [
      state.gun,
      part,
      context,
      slot.isNight(),
      inset.clientWidth,
      inset.clientHeight,
      window.devicePixelRatio,
    ].join(':');
    if (ratio > 0 && lastInset !== key) {
      lastInset = key;
      const v = context ? Math.max(3.72, 3.64 / ratio) : Math.max(1.04, 0.84 / ratio);
      const y = context ? 0.36 : 0.075;
      camera.left = -v * ratio;
      camera.right = v * ratio;
      camera.top = v;
      camera.bottom = -v;
      camera.position.set(0, y, 14);
      camera.lookAt(0, y, 0);
      camera.updateProjectionMatrix();
      shell.forEach((m) => (m.visible = false));
      cut.forEach((m) => (m.visible = true));
      for (const g of [parts.base, parts.guard, parts.extractor, parts.anode]) g.position.y = 0;
      detail.render(view, camera, 0xf5f4ed, 0x1b2225);
    }
    return result;
  }
  return {
    draw,
    destroy() {
      clear();
      Object.values(metals).forEach((material) => material.dispose());
      detail.destroy();
      Object.values(highlight).forEach((material) => material.dispose());
      studio.dispose();
      slot.destroy();
    },
  };
}

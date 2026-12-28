import * as THREE from 'three';
import { createStageSlot } from '../../visualization/renderer/stage-slot';
import { createAlloyLibrary } from '../../visualization/renderer/alloy-materials';
import { createGeometryHelpers } from '../../visualization/renderer/geometry-helpers';
import { cartridge } from '../../instrument/gun-assembly';
import type { GunId } from '../../physics/aberration/optical-model';
export type Label = { name: string; left: number; top: number; edge: number; line: number };
export function scene(host: HTMLElement, failure: () => void, refresh: () => void) {
  const slot = createStageSlot(host, {
    ariaLabel: '电子枪轴向半剖，使用下方控件改变视角',
    onFailure: failure,
    onThemeChange: refresh,
  });
  const view = new THREE.Scene(),
    camera = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 100);
  const metals = createAlloyLibrary();
  let root = new THREE.Group(),
    shell: THREE.Object3D[] = [],
    cut: THREE.Object3D[] = [];
  let built: GunId | undefined, parts: ReturnType<typeof cartridge>;
  function clear() {
    root.traverse((object) => {
      if (object instanceof THREE.Mesh) object.geometry.dispose();
    });
    view.remove(root);
  }
  function draw(state: {
    gun: GunId;
    yaw: number;
    pitch: number;
    expand: number;
    section: boolean;
    zoom: number;
  }) {
    if (built !== state.gun) {
      clear();
      root = new THREE.Group();
      view.add(root);
      shell = [];
      cut = [];
      const tools = createGeometryHelpers(root, metals, shell, cut);
      parts = cartridge(root, tools, state.gun);
      tools.barrel(root, 2.12, 2.33, -1.88, 2.28, 'iron', 'section');
      for (const height of [-1.96, 2.21])
        tools.barrel(root, 2.07, 2.55, height, height + 0.17, 'steel', 'lip');
      for (let index = 0; index < 4; index++)
        tools.barrel(root, 1.28, 1.7, 2.15 + index * 0.12, 2.24 + index * 0.12, 'ceramic');
      tools.barrel(root, 0.86, 1.36, 2.1, 2.75, 'ceramic');
      tools.barrel(root, 1.38, 2.12, 1.74, 2.06, 'shield');
      built = state.gun;
    }
    for (const material of Object.values(metals))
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
    const half = Math.max(3.25 + offset * 1.4, (4.55 * height) / width) / state.zoom;
    camera.top = half;
    camera.bottom = -half;
    camera.right = (half * width) / height;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    const center = (state.zoom === 1 ? 0.36 : 0.04) + offset * (state.zoom === 1 ? 0.35 : 1.52);
    camera.position.set(
      14 * Math.sin(yaw) * Math.cos(pitch),
      center + 14 * Math.sin(pitch),
      14 * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(0, center, 0);
    slot.render(view, camera);
    const result: Label[] = [];
    if (state.section && Math.abs(state.yaw) < 55 && Math.abs(state.pitch) < 42) {
      for (const [parent, name, radial, depth] of parts.labels) {
        const screen = parent.localToWorld(new THREE.Vector3(radial, depth, 0)).project(camera);
        const left = ((screen.x + 1) * width) / 2,
          top = ((1 - screen.y) * height) / 2;
        const edge = radial < 0 ? 10 : width - 10;
        if (
          top > 20 &&
          top < height - 12 &&
          left > 5 &&
          left < width - 5 &&
          Math.abs(left - edge) > 54
        ) {
          result.push({ left, top, name, edge, line: top + (top < height / 2 ? -20 : 22) });
        }
      }
    }
    return result;
  }
  return {
    draw,
    destroy() {
      clear();
      Object.values(metals).forEach((material) => material.dispose());
      slot.destroy();
    },
  };
}

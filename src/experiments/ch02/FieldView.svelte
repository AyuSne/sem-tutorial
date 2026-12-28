<script lang="ts">
  import { onMount } from 'svelte';
  import * as THREE from 'three';
  import type { solve, shoot } from '../../physics/gun';
  import { createStageSlot } from '../../visualization/renderer/stage-slot';
  import { createAlloyLibrary } from '../../visualization/renderer/alloy-materials';
  import { createGeometryHelpers } from '../../visualization/renderer/geometry-helpers';
  export let field: ReturnType<typeof solve>;
  export let shot: ReturnType<typeof shoot>;
  export let plane: number;
  export let fallback: () => void;
  let host: HTMLDivElement,
    angle = 18,
    top = false;
  let unavailable = false;
  let update:
    | ((
        result: typeof shot,
        geometry: typeof field,
        depth: number,
        pitch: number,
        axial: boolean,
      ) => void)
    | undefined;
  $: update?.(shot, field, plane, angle, top);
  onMount(() => {
    try {
      const slot = createStageSlot(host, {
        ariaLabel: '同一组电子轨迹在轴周的旋转与截面',
        onFailure: () => (unavailable = true),
        onThemeChange: () => draw(),
      });
      const scene = new THREE.Scene(),
        root = new THREE.Group(),
        camera = new THREE.OrthographicCamera(-2, 2, 2, -2, 0.01, 30);
      scene.add(root);
      const shell: THREE.Object3D[] = [],
        cut: THREE.Object3D[] = [],
        materials = createAlloyLibrary();
      const tools = createGeometryHelpers(root, materials, shell, cut);
      const plate = tools.group(),
        tracks = tools.group();
      const slice = tools.mesh(
        root,
        new THREE.RingGeometry(0, 0.75, 80),
        new THREE.MeshBasicMaterial({
          color: 0x008777,
          opacity: 0.23,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      slice.rotation.x = Math.PI / 2;
      const hitGroup = tools.group();
      let last: typeof shot | undefined;
      function draw() {
        const half = top ? 0.62 : 2.16;
        const ratio = host.clientWidth / Math.max(host.clientHeight, 1);
        camera.left = -half * Math.max(1, ratio);
        camera.right = -camera.left;
        camera.top = half / Math.min(ratio, 1);
        camera.bottom = -camera.top;
        camera.updateProjectionMatrix();
        const radians = (angle * Math.PI) / 180;
        camera.position.set(
          0,
          top ? 8 : 8 * Math.sin(radians) - 1.75,
          top ? 0.001 : 8 * Math.cos(radians),
        );
        camera.lookAt(0, top ? 0 : -1.75, 0);
        plate.visible = tracks.visible = !top;
        tools.syncNight();
        slot.render(scene, camera);
      }
      function release(group: THREE.Group) {
        group.traverse((item) => {
          if (item instanceof THREE.Mesh || item instanceof THREE.Line) {
            item.geometry.dispose();
            if (
              item.material instanceof THREE.MeshBasicMaterial ||
              item.material instanceof THREE.LineBasicMaterial
            )
              item.material.dispose();
          }
        });
        group.clear();
      }
      update = (result, geometry, depth) => {
        if (last !== result) {
          last = result;
          release(plate);
          release(tracks);
          shell.length = cut.length = 0;
          const { gap, radius, depth: thickness, anode } = geometry.geom;
          tools.barrel(plate, radius, 1.45, -gap - thickness, -gap, 'steel', 'section');
          tools.barrel(plate, 0.5, 1.45, -anode - 0.1, -anode, 'moly', 'molyFace');
          tools.barrel(plate, 0.001, 0.15, 0, 0.055, 'wire');
          shell.forEach((object) => (object.visible = false));
          for (const [index, ray] of result.rays.entries())
            if (index % 4 === 0) {
              for (let ring = 0; ring < 12; ring++) {
                const phase = (ring * Math.PI) / 6;
                tools.line(
                  tracks,
                  ray.points.map(([radial, distance]) =>
                    tools.vec(radial * Math.cos(phase), -distance, radial * Math.sin(phase)),
                  ),
                  0xd06628,
                  0.56,
                );
              }
            }
        }
        slice.position.y = -depth;
        release(hitGroup);
        for (const ray of result.rays) {
          const next = ray.points.findIndex((point, index) => index > 0 && point[1] >= depth);
          if (next < 1) continue;
          const [start, from] = ray.points[next - 1],
            [end, to] = ray.points[next];
          const radius = Math.abs(start + ((end - start) * (depth - from)) / (to - from));
          if (radius > 0.001)
            tools.mesh(
              hitGroup,
              new THREE.TorusGeometry(radius, 0.002, 5, 48),
              tools.basic(0xc24911, 0.7),
            ).rotation.x = Math.PI / 2;
        }
        hitGroup.position.y = -depth;
        draw();
      };
      const observer = new ResizeObserver(draw);
      observer.observe(host);
      return () => {
        observer.disconnect();
        release(root);
        Object.values(materials).forEach((material) => material.dispose());
        slot.destroy();
      };
    } catch {
      unavailable = true;
    }
  });
</script>

{#if unavailable}<button on:click={fallback}>三维不可用，返回等势截面</button>{/if}
<div>
  <div class="machine" bind:this={host}></div>
  <div class="row">
    <button aria-pressed={top} on:click={() => (top = !top)}>只看截面</button>
    {#if !top}<label>俯仰<input type="range" min="-55" max="55" bind:value={angle} /></label>{/if}
  </div>
  <small>旋转复制轴对称轨迹，橙环为首次向下穿面的位置，空环区无相应射线。截面单看时放大。</small>
</div>

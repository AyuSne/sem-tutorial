// 基于单一 StageHub WebGL2 上下文的多站共享渲染槽：
// 避免同一页面多个三维实验站争抢单个 WebGL 画布或展开对话框时黑屏，并统一处理主题色与降级。
import * as THREE from 'three';
import { getStageHub } from './stage-hub';

export interface StageSlot {
  readonly canvas: HTMLCanvasElement;
  readonly isNight: () => boolean;
  render: (scene: THREE.Scene, camera: THREE.Camera, lightClearHex?: number, darkClearHex?: number) => void;
  destroy: () => void;
}

const failureListeners = new Set<() => void>();
let contextHooked = false;
let lastW = 0;
let lastH = 0;
let lastDpr = 0;

function hookContextLoss(hubCanvas: HTMLCanvasElement) {
  if (contextHooked) return;
  contextHooked = true;
  hubCanvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    for (const fn of failureListeners) fn();
  });
}

export function createStageSlot(
  host: HTMLElement,
  options: { ariaLabel: string; onFailure: () => void; onThemeChange?: () => void; draw?: (r:THREE.WebGLRenderer,s:THREE.Scene,c:THREE.Camera)=>void },
): StageSlot {
  const hub = getStageHub();
  const renderer = hub.renderer;
  if (!renderer) {
    throw new Error('WebGL 2 不可用');
  }
  hookContextLoss(hub.canvas);
  failureListeners.add(options.onFailure);

  const canvas = document.createElement('canvas');
  canvas.className = 'stage-slot-canvas';
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', options.ariaLabel);
  host.append(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    failureListeners.delete(options.onFailure);
    throw new Error('2D 快照画布不可用');
  }

  const isNight = () => typeof document !== 'undefined' && document.body.classList.contains('night');

  const onTheme = () => options.onThemeChange?.();
  if (typeof document !== 'undefined') {
    document.addEventListener('atlas-themechange', onTheme);
  }

  function render(
    scene: THREE.Scene,
    camera: THREE.Camera,
    lightClearHex = 0xf0f0ea,
    darkClearHex = 0x171b1e,
  ) {
    const cw = Math.round(host.clientWidth);
    const ch = Math.round(host.clientHeight);
    if (cw < 4 || ch < 4 || !hub.renderer) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2600000 / (cw * ch)));
    const pw = Math.max(1, Math.round(cw * dpr));
    const ph = Math.max(1, Math.round(ch * dpr));

    if (cw !== lastW || ch !== lastH || Math.abs(dpr - lastDpr) > 0.01) {
      lastW = cw;
      lastH = ch;
      lastDpr = dpr;
      hub.renderer.setPixelRatio(dpr);
      hub.renderer.setSize(cw, ch, false);
    }

    hub.renderer.setClearColor(isNight() ? darkClearHex : lightClearHex, 1);
    if (options.draw) options.draw(hub.renderer,scene,camera);
    else hub.renderer.render(scene, camera);

    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ctx!.clearRect(0, 0, pw, ph);
    ctx!.drawImage(hub.canvas, 0, 0, pw, ph);
  }

  function destroy() {
    failureListeners.delete(options.onFailure);
    if (typeof document !== 'undefined') {
      document.removeEventListener('atlas-themechange', onTheme);
    }
    canvas.remove();
  }

  return { canvas, isNight, render, destroy };
}

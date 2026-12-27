// 全页共享单一 WebGL 2 渲染器单例，避免多交互站上下文溢出与同帧画布抢占。
import * as THREE from 'three';

export interface StageHubInstance {
  readonly canvas: HTMLCanvasElement;
  readonly renderer: THREE.WebGLRenderer | null;
  readonly hasWebGL: boolean;
  ensureSize: () => [number, number];
}

let singleton: StageHubInstance | null = null;

export function getStageHub(): StageHubInstance {
  if (singleton) return singleton;

  const canvas = document.createElement('canvas');
  canvas.className = 'lens';
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', '拖动旋转，方向键调整视角，加减号缩放，双击恢复视角');

  let renderer: THREE.WebGLRenderer | null = null;
  try {
    if (
      canvas.getContext('webgl2', {
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      })
    ) {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
    }
  } catch (error) {
    console.warn('当前设备未启用 WebGL 2，将展示静态实验图', error);
  }

  let curW = 0;
  let curH = 0;

  function ensureSize(): [number, number] {
    if (!renderer) return [0, 0];
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (!cw || !ch) return [curW, curH];
    if (cw !== curW || ch !== curH) {
      curW = cw;
      curH = ch;
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2800000 / (curW * curH)))
      );
      renderer.setSize(curW, curH, false);
    }
    return [curW, curH];
  }

  singleton = {
    canvas,
    renderer,
    hasWebGL: renderer !== null,
    ensureSize,
  };
  return singleton;
}

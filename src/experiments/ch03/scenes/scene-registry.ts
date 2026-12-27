// 按需缓存第三篇的 4 个 Three.js 场景控制器，并共享单一异步加载的离线磁场表。
import { type LensFieldDataset, loadLensField } from '@/physics/lens-field';
import { getStageHub } from '@/visualization/renderer/stage-hub';
import { type ApertureSceneController, createApertureScene } from './aperture-scene';
import { type CondenserSceneController, createCondenserScene } from './condenser-scene';
import { type LensSceneController, createLensScene } from './lens-scene';
import { type SelectorSceneController, createSelectorScene } from './selector-scene';

let lensScenePromise: Promise<LensSceneController | null> | null = null;
let condenserScene: CondenserSceneController | null = null;
let apertureScene: ApertureSceneController | null = null;
let selectorScene: SelectorSceneController | null = null;
let cachedField: LensFieldDataset | null = null;

export function getFieldDataUrl(): string {
  const base = import.meta.env.BASE_URL || '/';
  const norm = base.endsWith('/') ? base : `${base}/`;
  return `${norm}data/lens-field.json`;
}

export async function ensureFieldDataset(): Promise<LensFieldDataset> {
  if (cachedField) return cachedField;
  cachedField = await loadLensField(getFieldDataUrl());
  return cachedField;
}

export async function getLensScene(): Promise<LensSceneController | null> {
  if (!getStageHub().hasWebGL) return null;
  if (!lensScenePromise) {
    lensScenePromise = ensureFieldDataset().then((dataset) => createLensScene(dataset));
  }
  return lensScenePromise;
}

export function getCondenserScene(): CondenserSceneController | null {
  if (!getStageHub().hasWebGL) return null;
  if (!condenserScene) condenserScene = createCondenserScene();
  return condenserScene;
}

export function getApertureScene(): ApertureSceneController | null {
  if (!getStageHub().hasWebGL) return null;
  if (!apertureScene) apertureScene = createApertureScene();
  return apertureScene;
}

export function getSelectorScene(): SelectorSceneController | null {
  if (!getStageHub().hasWebGL) return null;
  if (!selectorScene) selectorScene = createSelectorScene();
  return selectorScene;
}

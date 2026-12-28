<script lang="ts">
  import { onDestroy, tick } from 'svelte';
  import { CHAPTER_CATALOG, getChapterPath, withBase } from '../../data/catalog';
  import { COLUMN_REGION_CAMERA, type ColumnRegionId } from '../../instrument/reference-column';
  import type { SemColumnController } from '../../instrument/sem-column-scene';
  let canvas: HTMLCanvasElement,
    ctrl: SemColumnController | null = null;
  let active = 0,
    open = false,
    available = false,
    revision = 0;
  const places = [
    '全束路',
    '电子枪',
    '镜筒与偏转',
    '物镜焦区',
    '样品与探测器',
    '扫描视场',
    '真空室',
    '透镜数学',
  ];
  function draw(index: number) {
    const activeRegion = CHAPTER_CATALOG[index].columnRegionId as ColumnRegionId;
    ctrl?.render({ activeRegion, ...COLUMN_REGION_CAMERA[activeRegion], t: 0 });
  }
  const resize = new ResizeObserver(() => draw(active));
  function release() {
    revision++;
    resize.disconnect();
    ctrl?.dispose();
    ctrl = null;
    available = false;
  }
  async function toggle() {
    release();
    if (!open) return;
    const token = revision;
    await tick();
    try {
      const { createSemColumnScene } = await import('../../instrument/sem-column-scene');
      if (revision !== token || !open) return;
      ctrl = createSemColumnScene(canvas);
      available = !!ctrl;
      resize.observe(canvas);
      draw(active);
    } catch {
      release();
    }
  }
  onDestroy(release);
</script>

<details bind:open on:toggle={toggle}>
  <summary>回到整机，沿电子束找一找</summary>
  <div class="pair">
    <div class="machine">
      <canvas bind:this={canvas} aria-label="首页同源半剖教学参考构型"></canvas>
      {#if !available}<img
          src={withBase('images/home/sem-column-still.png', import.meta.env.BASE_URL)}
          alt="参考整机概念剖面"
        />{/if}
    </div>
    <div>
      {#each CHAPTER_CATALOG as chapter, index}
        <button
          aria-pressed={active === index}
          on:click={() => {
            active = index;
            draw(index);
          }}
        >
          {chapter.zhNum}　{places[index]}
        </button>
      {/each}
    </div>
  </div>
  {CHAPTER_CATALOG[active].columnHint}
  {#if active > 0}<a
      class="l5-transfer"
      data-cross-chapter-link
      data-origin-anchor="ch01-birth-lab"
      href={getChapterPath(CHAPTER_CATALOG[active].slug, import.meta.env.BASE_URL)+(active===1?'#ch02-assembly-lab':'')}
    >
      读第{CHAPTER_CATALOG[active].zhNum}篇 ↗
    </a>{/if}
  <small>教学参考构型，部件按空间关系定位。{available ? '' : '静态概念图。'}</small>
</details>

<style>
  .machine {
    position: relative;
    height: clamp(260px, 48cqw, 420px);
  }
  .machine canvas,
  .machine img {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  button {
    display: block;
    text-align: left;
  }
</style>

<script lang="ts">
  import { onMount } from 'svelte';
  import { getChapterPath } from '@/data/catalog';

  const baseUrl = import.meta.env.BASE_URL || '/';
  const ch08WobbleHref = `${getChapterPath('08-lens-mathematics', baseUrl)}#ch08-wobble-derivation`;

  let offset = $state(20);
  let drive = $state(4);
  let playing = $state(false);
  let sectionEl = $state<HTMLElement | null>(null);
  let canvasEl = $state<HTMLCanvasElement | null>(null);

  let srcCanvas: HTMLCanvasElement | null = null;
  let rafId = 0;
  let lastT = 0;
  let phase = 0;

  let optics = $derived.by(() => {
    const k = (1 + drive / 100) ** 2;
    const dx = offset * (1 - k);
    const focusY = 90 + 146 / k;
    const rays = [-2, -1, 0, 1, 2].map((i) => {
      const px = 164 + (offset + i * 8) * 2;
      const end = 164 + (px - 164) * (1 - (200 * k) / 146);
      return { px, end, primary: i === 0 };
    });
    return { k, dx, focusY, rays };
  });

  function paintMicro() {
    if (!canvasEl || !srcCanvas) return;
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;
    ctx.filter = `blur(${Math.abs(1 - optics.k) * 43}px)`;
    ctx.drawImage(srcCanvas, -90 - optics.dx * 18, -64);
  }

  $effect(() => {
    void optics.k;
    void optics.dx;
    paintMicro();
  });

  function stopPlay() {
    playing = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function advance(t: number) {
    if (!playing) return;
    if (t - lastT >= 32) {
      phase += Math.min(t - lastT, 60) * 0.002;
      drive = +(5 * Math.sin(phase)).toFixed(2);
      lastT = t;
    }
    rafId = requestAnimationFrame(advance);
  }

  function togglePlay() {
    if (playing) {
      stopPlay();
      return;
    }
    phase = Math.asin(Math.max(-1, Math.min(1, drive / 5)));
    playing = true;
    lastT = performance.now();
    rafId = requestAnimationFrame(advance);
  }

  onMount(() => {
    // 确定性伪随机合成教学颗粒图
    const src = document.createElement('canvas');
    src.width = 660;
    src.height = 520;
    const g = src.getContext('2d');
    if (g) {
      const imageData = g.createImageData(660, 520);
      let seed = 32;
      const rng = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      const spots: [number, number, number][] = [[330, 260, 55]];
      for (let i = 0; i < 760; i++) {
        const x = rng() * 660;
        const y = rng() * 520;
        const r = 4 + Math.pow(rng(), 2) * 53;
        if (spots.every(([a, b, R]) => Math.hypot(x - a, y - b) > r + R + 1)) {
          spots.push([x, y, r]);
        }
      }
      for (let i = 0; i < 660 * 520; i++) {
        const v = 22 + rng() * 17;
        imageData.data.set([v, v, v, 255], i * 4);
      }
      g.putImageData(imageData, 0, 0);
      for (const [x, y, r] of spots) {
        const w = 2 * Math.ceil(r) + 2;
        const sx = Math.floor(x - r);
        const sy = Math.floor(y - r);
        const tex = g.getImageData(sx, sy, w, w);
        for (let j = 0; j < tex.height; j++) {
          for (let i = 0; i < tex.width; i++) {
            const u = (sx + i - x) / r;
            const v = (sy + j - y) / r;
            const r2 = u * u + v * v;
            if (r2 > 1) continue;
            const shade = 132 - 52 * u - 53 * v + 76 * Math.pow(r2, 7) + rng() * 24 + 10 * Math.sin(40 * r2);
            tex.data.set([shade, shade, shade, 255], 4 * (i + j * tex.width));
          }
        }
        g.putImageData(tex, sx, sy);
      }
    }
    srcCanvas = src;
    paintMicro();

    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stopPlay();
    });
    if (sectionEl) io.observe(sectionEl);

    return () => {
      stopPlay();
      io.disconnect();
    };
  });
</script>

<section id="wobble" class="figure" data-atlas-added="figure" data-pagefind-ignore="all" aria-label="Wobble 焦点摆动与对中示意" bind:this={sectionEl}>
  <div class="wgrid">
    <div class="pathview">
      <svg class="illustration" viewBox="0 0 330 316" role="img" aria-label="物镜单轴偏心薄透镜光路示意">
        <path d="M164 8V300" stroke="var(--muted)" stroke-width="1" stroke-dasharray="4 4" fill="none" />
        <text x="32" y="75" fill="currentColor" text-anchor="start">物镜</text>
        <path d="M28 90H300" stroke="var(--muted)" stroke-width="6" fill="none" />
        {#each optics.rays as ray}
          <path
            d={`M${ray.px} 11V90L${ray.end} 290`}
            stroke={ray.primary ? 'var(--accent)' : 'var(--muted)'}
            stroke-width={ray.primary ? 2.2 : 1}
            fill="none"
            stroke-linejoin="round"
          />
        {/each}
        <path d="M30 236H300" stroke="var(--teal)" stroke-width="2" fill="none" />
        <text x="28" y="260" fill="var(--teal)" text-anchor="start">样品面</text>
        <circle cx="164" cy={optics.focusY} r="3.8" fill="var(--accent)" />
        <text x="285" y="48" fill="currentColor" text-anchor="end">光轴</text>
        <path d="M239 44H167" stroke="var(--muted)" stroke-width="1" fill="none" />
      </svg>
    </div>
    <div class="micro">
      <canvas width="480" height="392" aria-label="模拟颗粒图像" bind:this={canvasEl}></canvas>
      <i></i>
      <span>模拟样品</span>
    </div>
  </div>
  <div class="dials">
    <button type="button" onclick={togglePlay}>{playing ? '暂停摆动' : '播放摆动'}</button>
    <label>
      束轴偏心
      <input type="range" min="-30" max="30" step="1" bind:value={offset} aria-label="束轴偏心" />
      <output>{offset} μm</output>
    </label>
    <label>
      电流变化
      <input
        type="range"
        min="-5"
        max="5"
        step="0.1"
        bind:value={drive}
        oninput={stopPlay}
        aria-label="电流变化"
      />
      <output>{drive.toFixed(1)}%</output>
    </label>
    <button type="button" onclick={() => (offset = offset ? 0 : 20)}>
      {offset ? '对中' : '恢复偏心'}
    </button>
  </div>
  <div class="answer">
    主射线落点偏移 {Math.abs(optics.dx) < 0.005 ? '0.00' : optics.dx.toFixed(2)} μm
  </div>
  <small>
    单轴薄透镜示意，偏移量横向放大。图像由教学颗粒和随离焦变化的高斯模糊合成，白色十字固定在屏幕中心。
    <a
      class="derivation-link"
      href={ch08WobbleHref}
      data-cross-chapter-link
      data-origin-anchor="wobble"
      data-origin-snippet="Wobble 对中"
    >
      查看第八篇 2.4 Wobble 几何推导 →
    </a>
  </small>
</section>

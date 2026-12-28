<script lang="ts">
  export let data: Float64Array;
  export let label: string;
  export let span = 16;
  export let marker = -1;
  export let factor = 1;
  export let zoom = 1;
  export let pick: ((x: number, y: number) => void) | undefined = undefined;
  let canvas: HTMLCanvasElement;
  function paint(node: HTMLCanvasElement, values: Float64Array, scale: number) {
    const n = Math.sqrt(values.length);
    node.width = node.height = n;
    const c = node.getContext('2d')!,
      im = c.createImageData(n, n);
    values.forEach((v, i) => {
      const gray = 255 * v * scale;
      im.data[4 * i] = im.data[4 * i + 1] = im.data[4 * i + 2] = gray;
      im.data[4 * i + 3] = 255;
    });
    c.putImageData(im, 0, 0);
  }
  $: if (canvas) paint(canvas, data, factor);
  function pointer(e: PointerEvent) {
    if (!pick) return;
    const el = e.currentTarget as HTMLElement;
    if (e.type === 'pointerdown') el.setPointerCapture(e.pointerId);
    if (!el.hasPointerCapture(e.pointerId)) return;
    const r = el.getBoundingClientRect();
    pick(
      Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
    );
  }
  $: bar = span / zoom / 4;
</script>

<div>
  <div class="caption">{label}</div>
  <div
    class="view"
    class:slider={!!pick}
    role="img"
    aria-label={label}
    on:pointerdown={pointer}
    on:pointermove={pointer}
  >
    <canvas bind:this={canvas} style:transform={'scale(' + zoom + ')'}></canvas>
    {#if marker >= 0}<svg viewBox="0 0 128 128">
        <path d={'M0 ' + marker + 'H128'} stroke="#f6a96a" stroke-width=".65" />
      </svg>{/if}
    <slot />
    {#if span > 0}<span class="bar-length" style="width:25%">
        {bar >= 1000 ? +(bar / 1000).toPrecision(3) + ' μm' : +bar.toPrecision(3) + ' nm'}
      </span>{/if}
  </div>
</div>

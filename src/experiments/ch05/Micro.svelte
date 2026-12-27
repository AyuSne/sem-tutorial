<script lang="ts">
  import { width, height } from '../../data/teaching-samples/atlas01';
  export let image: Uint8ClampedArray;
  export let probe: number;
  export let label: string;
  let canvas: HTMLCanvasElement;
  function paint(node: HTMLCanvasElement, gray: Uint8ClampedArray) {
    const c = node.getContext('2d')!,
      im = c.createImageData(width, height);
    for (let i = 0; i < gray.length; i++) {
      const j = i * 4;
      im.data[j] = im.data[j + 1] = im.data[j + 2] = gray[i];
      im.data[j + 3] = 255;
    }
    c.putImageData(im, 0, 0);
  }
  $: if (canvas) paint(canvas, image);
  function key(e: KeyboardEvent) {
    const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft');
    const dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp');
    if (!dx && !dy) return;
    e.preventDefault();
    probe =
      Math.min(height - 1, Math.max(0, Math.floor(probe / width) + dy)) * width +
      Math.min(width - 1, Math.max(0, (probe % width) + dx));
  }
</script>

<div>
  <small>{label}</small>
  <button
    class="micro"
    aria-label={label + '，点击选点或方向键微调'}
    on:keydown={key}
    on:click={(e) => {
      if (!e.detail) return;
      const r = canvas.getBoundingClientRect();
      const x = Math.floor((width * (e.clientX - r.left)) / r.width),
        y = Math.floor((height * (e.clientY - r.top)) / r.height);
      if (x >= 0 && y >= 0 && x < width && y < height) probe = y * width + x;
    }}
  >
    <canvas {width} {height} bind:this={canvas}></canvas>
    <span
      style:left={(((probe % width) + 0.5) / width) * 100 + '%'}
      style:top={((Math.floor(probe / width) + 0.5) / height) * 100 + '%'}
    ></span><em>2 μm</em>
  </button>
</div>

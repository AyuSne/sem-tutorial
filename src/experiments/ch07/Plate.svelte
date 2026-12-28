<script lang="ts">
  import type { ImagePlane } from '../../physics/imaging/fourier';
  export let data: ImagePlane;
  export let title: string;
  export let pitch = 0.5;
  export let gain = 1;
  export let box = 0;
  export let row = -1;
  let canvas: HTMLCanvasElement;
  function paint(target: HTMLCanvasElement, values: ImagePlane, contrast: number) {
    const context = target.getContext('2d')!;
    const image = context.createImageData(128, 128);
    values.forEach((value, index) => {
      image.data.fill(value * 255 * contrast, index * 4, index * 4 + 3);
      image.data[index * 4 + 3] = 255;
    });
    context.putImageData(image, 0, 0);
  }
  $: if (canvas) paint(canvas, data, gain);
  $: scale = pitch * 20;
</script>

<div class="plate">
  <strong>{title}</strong>
  <div class="plotbox">
    <canvas bind:this={canvas} width="128" height="128" aria-label={title}></canvas>
    <svg class="marker" viewBox="0 0 128 128" aria-hidden="true">
      {#if box}<rect
          x={box * 2 - 24}
          y="40"
          width="48"
          height="48"
          stroke="#f9ba53"
          fill="none"
          stroke-width=".7"
          stroke-dasharray="3 1"
        />{/if}
      {#if row >= 0}<path d={'M0 ' + row + 'h128'} stroke="#ffb841" stroke-width=".7" />{/if}
    </svg>
    <span
      class="measure"
      style="width:15.625%;box-sizing:content-box;padding-inline:0;white-space:nowrap"
    >
      <span style="position:absolute;right:0;bottom:2px;background:#151a1dbb;padding:2px">
        {scale >= 1000 ? scale / 1000 + ' µm' : scale + ' nm'}
      </span>
    </span>
  </div>
</div>

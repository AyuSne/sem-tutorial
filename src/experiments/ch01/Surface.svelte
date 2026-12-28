<script lang="ts">
  import { plate, project } from './surface';
  export let probe: number;
  export let tilt = 3;
  export let beam = false;
  export let cross = false;
  export let fly = false;
  export let mirror = false;
  export let combined = false;
  export let second = -1;
  let canvas: HTMLCanvasElement;
  $: if (canvas) plate(canvas, tilt);
  $: target = project(probe, tilt);
  $: partner = project(second < 0 ? probe : second, tilt);
</script>

<div class="plate paper" class:crop={!beam}>
  <canvas width="960" height="720" bind:this={canvas}></canvas>
  <svg viewBox="0 0 320 240" aria-label="样品 01 斜视图与名义落点">
    <defs>
      <linearGradient id={beam ? 'lens' : 'sensor'}>
        <stop stop-color="#535e60" /><stop offset=".16" stop-color="#aab2b3" /><stop
          offset=".4"
          stop-color="#eef0eb"
        /><stop offset=".76" stop-color="#879497" /><stop offset="1" stop-color="#414f54" />
      </linearGradient>
    </defs>
    {#if beam}
      <g stroke="#515e61" stroke-width=".7" fill="url(#lens)">
        <path d="M115 0V23L129 33V45L150 61H170L191 45V33L205 23V0" />
        <path d="M110 11H210V22H110ZM127 32H193V39H127Z" />
        <ellipse cx="160" cy="60" rx="11" ry="3" fill="#3f4746" /><ellipse
          cx="160"
          cy="60"
          rx="5"
          ry="1.5"
          fill="#151f21"
        />
      </g>
      <path d="M195 29H230" stroke="var(--dim)" stroke-width=".6" /><text
        x="235"
        y="33"
        fill="currentColor"
        font-size="11"
      >
        物镜
      </text>
      {#if !fly}<path
          d={'M160 60L' + target.x + ' ' + target.y}
          fill="none"
          stroke="#ce641b"
          stroke-width="1.5"
        />{/if}
    {:else}
      <text x="160" y="90" text-anchor="middle" font-size="11" fill="currentColor">
        样品 01　斜视
      </text>
    {/if}
    {#if !combined}
      <g transform={mirror ? 'translate(320 0) scale(-1 1)' : ''}>
        <g transform="translate(47 87) rotate(-52)" stroke="#465659" stroke-width=".7">
          <rect
            x="-15"
            y="-31"
            width="30"
            height="31"
            fill={beam ? 'url(#lens)' : 'url(#sensor)'}
          />
          <ellipse rx="15" ry="5" fill="#226b67" /><ellipse rx="11" ry="3" fill="#94bcb4" />
        </g>
      </g>
      <text x={mirror ? 275 : 46} y="54" text-anchor="middle" font-size="11" fill="currentColor">
        探测器
      </text>
    {/if}
    {#if !fly}
      {#if !combined}
        {#each [-1, 0, 1] as offset}
          <path
            d={'M' +
              target.x +
              ' ' +
              target.y +
              ' Q' +
              (target.x + offset * 26) +
              ' ' +
              (target.y - 60 + offset * 13) +
              ' ' +
              ((mirror ? 273 : 47) + offset * (cross ? -6 : 6)) +
              ' 87'}
            stroke={beam ? 'var(--teal)' : '#225f62'}
            stroke-width=".95"
            stroke-dasharray={offset ? '3 2' : 'none'}
            fill="none"
          />
        {/each}
      {/if}
      <circle cx={target.x} cy={target.y} r="4" fill="#c35a1d" stroke="#fff" stroke-width="1.35" />
      {#if second >= 0}
        <circle
          cx={partner.x}
          cy={partner.y}
          r="4"
          fill="#1f5e60"
          stroke="#fff"
          stroke-width="1.35"
        />
        {#if cross}<path
            d={'M' + partner.x + ' ' + partner.y + ' Q' + (partner.x - 80) + ' 15 52 88'}
            fill="none"
            stroke="var(--accent)"
            stroke-dasharray="2 3"
          />{/if}
        {#each [target, partner] as pos, index}<text
            x={pos.x}
            y={pos.y + 17}
            font-size="11"
            text-anchor="middle"
            fill="white"
            stroke="#39332b"
            stroke-width="2"
            paint-order="stroke"
          >
            {index ? 'B' : 'A'}
          </text>{/each}
      {/if}
    {/if}
  </svg>
</div>

<style>
  .plate {
    aspect-ratio: 4/3;
    overflow: hidden;
  }
  .plate.crop {
    aspect-ratio: 1.5;
  }
  .plate svg,
  .plate canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: auto;
  }
  .crop svg,
  .crop canvas {
    top: auto;
    bottom: 0;
  }
</style>

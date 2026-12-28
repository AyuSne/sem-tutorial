<script lang="ts">
  import { mount } from '../../physics/chamber';
  import type { Flight } from '../../physics/collection';
  export let flight: Flight;
  export let lens: boolean;
  export let phase: number;
  $: end = flight.path.at(-1)!;
  $: hit = flight.result === '击中闪烁体';
  $: progress = hit ? Math.max(0, Math.min(1, (phase - 0.72) / 0.28)) : 0;
  $: elapsed = Math.min(1, Math.max(0, (phase - 0.18) / 0.54)) * flight.times.at(-1)!;
</script>

{#if lens}
  <div class="projection">
    <svg viewBox="-56 -56 112 112" width="108" height="108" role="img" aria-label="沿束放大中心孔及终点">
      <circle r="53" fill="#087a70" opacity=".16"/>
      <circle r={mount.lensBore * 50} fill="var(--bg)" stroke="var(--teal)"/>
      <path d="M-53 0H53 M0 -53V53" stroke="currentColor" opacity=".24"/>
      {#if flight.result !== '样品平面阻挡'}
        <circle cx={50 * end[0]} cy={50 * end[2]} r="3.3" fill="var(--accent)"/>
      {/if}
    </svg>
    <div>沿束看孔口 · 只画第一条轨迹的终点<br/>
      <small>中心孔半径 0.11 mm，外圈截取至 1.06 mm。<br/>保持原例 WD，比较 20 和 21 mT。</small></div>
  </div>
{:else}
  <svg class="conversion" viewBox="0 0 430 73" role="img" aria-label="从右向左看 ET 读出。命中闪烁体后，光经光导到光阴极，再由倍增极放大">
    <g fill="none" stroke="currentColor" stroke-width="1" opacity=".5">
      <path d="M80 9H346V40H80Z M179 9V40 M325 9V40 M396 6V43" stroke-dasharray="3 2"/>
      <path d="M7 35H72M200 9V40M100 9V40"/>
    </g>
    <rect x="203" y="13" width="119" height="23" fill="#097a71" opacity=".12"/>
    <rect x="323" y="9" width="9" height="31" fill={progress > 0 ? '#d58d28' : '#64847c'}/>
    <rect x="194" y="9" width="5" height="31" fill="var(--teal)"/>
    <path d="M187 23L173 35L159 13L145 35L131 13L117 35L103 13L92 25" pathLength="1"
      fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="1" stroke-dashoffset={1 - Math.max(0,Math.min(1,(progress-.35)/.4))}/>
    {#each [0,1,2,3,4,5] as index}
      <path d={index % 2 ? 'M-6 3L6 -3' : 'M-6 -3L6 3'} transform={'translate(' + (173-14*index) + ' ' + (index%2 ? 13:35) + ')'} stroke="#b58031" stroke-width="3"/>
    {/each}
    {#if progress > 0 && progress < .36}
      {#each [-1,0,1] as offset}
        <circle cx={323-progress*345} cy={24+offset*7} r="3" fill="#d58d28"/>
      {/each}
    {/if}
    <path d={progress >= .75 ? 'M7 35H21Q25 34 28 10Q31 35 53 35H72' : 'M7 35H72'} fill="none" stroke="var(--teal)" stroke-width="2"/>
    <g text-anchor="middle" fill="currentColor" font-size="14">
      <text x="39" y="63">输出</text><text x="131" y="63">倍增极</text>
      <text x="196" y="63">光阴极</text><text x="263" y="63">光导</text>
      <text x="328" y="63">闪烁体</text><text x="396" y="63">收集栅</text>
    </g>
  </svg>
  <div class="result">{flight.energy === 4 ? 'SE' : 'BSE'} · {flight.result}　{elapsed.toFixed(3)} / {flight.times.at(-1)!.toFixed(3)} ns
    <small>{hit ? '命中后从右向左读出' : '此轨迹无闪烁脉冲'}</small>
  </div>
{/if}

<style>
  .projection,.result {display:flex;gap:6px 18px;align-items:center;flex-wrap:wrap;font-size:14px}
  .projection div {flex:1;min-width:135px}
  .conversion {display:block;width:min(100%,540px);margin:0 auto 6px}
  .result {color:var(--teal);justify-content:center}
</style>

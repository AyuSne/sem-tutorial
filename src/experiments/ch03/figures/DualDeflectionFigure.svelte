<script lang="ts">
  import { scanFrame, cols, rows, grayAt, type ScanState } from '@/physics/scan-optics';
  let { state:s }: {state:ScanState} = $props();
  const frame = $derived(scanFrame(s));
  const p = $derived(frame.path);
  const c = $derived(frame.cursor);
  const cells = Array.from({length:cols*rows},(_,i)=>grayAt(i%cols,Math.floor(i/cols)));
  const value = (n:number) => (n>=.5?'+':'') + Math.round(n);
</script>

{#if s.mode===0}
  <b>沿电子入射方向俯视</b>
  <div class="primary">{s.offset===0?'无偏转':s.axis + ' 向偏转'}</div>
  <div class="outer">电子向纸内飞行 ⊗</div>
  <svg viewBox="-100 -100 200 200" class="mini" role="img" aria-label="俯视横向磁场与电子受力方向">
    <circle r="76" fill="none" stroke="var(--rule)"/>
    <path d="M-86 0H86M0-86V86" fill="none" stroke="var(--stroke)" stroke-dasharray="3 4"/>
    <g fill="var(--dim)" font-size="13"><text x="78" y="-6">+X</text><text x="6" y="91">+Y</text></g>
    {#if s.offset!==0}
      <g transform={`rotate(${(s.axis==='X'?0:90)+(s.offset<0?180:0)})`}>
        {#each [0,90] as rotation}
          <g transform={`rotate(${rotation})`} stroke={rotation?'var(--teal)':'#5087e2'} stroke-width="3.4" fill="none">
            <path d="M0 0H64M55 -6L64 0L55 6"/>
          </g>
        {/each}
      </g>
    {/if}
    <circle r="8" fill="var(--bg)" stroke="var(--accent)" stroke-width="2"/>
    <path d="M-4-4L4 4M-4 4L4-4" stroke="var(--accent)" stroke-width="2"/>
  </svg>
  <div class="components"><div style="color:var(--teal)">磁场 B</div><div style="color:#5087e2">电子受力 F</div></div>
  <p>线圈按偏转方向命名。让电流反向，横向磁场和电子受力会一起反向。图中只看上一级。</p>
{:else if s.mode===1}
  {@const dx = p.x*p.atHole}
  {@const low = p.x*p.atLower}
  <b>主射线纵剖</b>
  <div class="primary">{p.blocked?'射线被孔板截断':dx?'过孔但偏轴':'穿过光阑中心'}</div>
  <div class="outer">孔面偏移　{(dx/16).toFixed(2)} 倍孔半径</div>
  <svg viewBox="0 0 310 315" class="mini" role="img" aria-label="主射线在两处偏转面和孔面的交点">
    <path d="M155 5V296" stroke="var(--muted)" stroke-dasharray="5 4"/>
    <path d="M17 38H60M250 38H293" stroke="var(--muted)" stroke-width="12"/>
    {#if s.dual}
      <path d="M17 111H60M250 111H293" stroke="var(--muted)" stroke-width="12"/>
      {#if s.fan}
        {#each [-100,-50,0,50,100] as x}
          <path d={`M155 38L${155+x*p.atLower} 111L155 183L${155+x} 289`} fill="none" stroke="var(--teal)" stroke-width="2" opacity=".6"/>
        {/each}
      {/if}
    {/if}
    <path d="M17 183H139M171 183H293" stroke="var(--ink)" stroke-width="7"/>
    <path d="M17 289H293" stroke="var(--teal)" stroke-width="3"/>
    <path d={`M155 5V38L${155+low} 111L${155+dx} 183`} stroke="var(--accent)" stroke-width="4" fill="none"/>
    <path d={`M${155+dx} 183L${155+p.x} 289`} stroke={p.blocked?'var(--dim)':'var(--accent)'} stroke-width="4" stroke-dasharray={p.blocked?'6 6':undefined}/>
    <circle cx={155+dx} cy="183" r="6" fill="var(--accent)"/>
    {#if !p.blocked}<circle cx={155+p.x} cy="289" r="6" fill="var(--accent)"/>{/if}
  </svg>
  <div class="components"><div>上级　{value(p.a*p.x*106)}%</div><div>下级　{value(p.b*p.x*106)}%</div></div>
  <p>{p.blocked?'虚线只表示几何延长，样品上没有落点。':s.dual?(s.fan?'青线保留其他扫点的束路。改变目标，检查它们在哪里相交。':'下级反向偏转，让主射线回到孔心。'):'向边缘移动，观察射线何时撞到孔板。'} 偏转量以双级满幅出射斜率为 100%。</p>
{:else}
  <b>同步写入 · 24 × 16</b>
  <div class="primary">{c.returning?'行回扫 · 不写入':`第 ${c.row+1} 行 · 第 ${c.col+1} 列`}</div>
  <div class="outer">已写 {c.completed} / 384　灰度 {c.gray??'—'}</div>
  <svg class="mini" viewBox="0 0 248 214" role="img" aria-label="逐点写入的灰度图与 X Y 偏转驱动">
    <rect x="4" y="4" width="240" height="160" fill="var(--rule)"/>
    {#each cells.slice(0,c.completed) as gray,i}
      <rect x={4+i%cols*10} y={4+Math.floor(i/cols)*10} width="10" height="10" fill={`rgb(${gray},${gray},${gray})`}/>
    {/each}
    {#if !c.returning}
      <rect x={4+10*c.col} y={4+10*c.row} width="10" height="10" fill="none" stroke="#ff9933" stroke-width="2"/>
    {/if}
    {#each ['X','Y'] as axis,i}
      <g transform={`translate(0 ${183+i*22})`}>
        <text x="4" y="4" font-size="13" fill="currentColor">{axis}</text>
        <path d="M26 0H242M134 -5V5" stroke="var(--stroke)"/>
        <circle cx={134+108*(i?c.y/7.5:c.x/11.5)} r="4" fill={i?'var(--teal)':'var(--accent)'}/>
      </g>
    {/each}
  </svg>
  <p>每扫一行，X 从左到右，Y 保持不变。回扫时消隐，换行后再写入。此处放慢了回扫。</p>
{/if}

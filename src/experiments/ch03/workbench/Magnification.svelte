<script lang="ts">
  import { imageAt, magnification, screenSize } from '@/physics/scan-magnification';
  import { scanFrame, cols, rows, type ScanState } from '@/physics/scan-optics';

  let { state:s }: {state:ScanState} = $props();
  const m = $derived(magnification(s.drive));
  const result = $derived(imageAt(s.drive,s.spotNm));
  const full = imageAt(100,2);
  const cursor = $derived(scanFrame(s).cursor);
  const fx = $derived(.5+cursor.x/cols);
  const fy = $derived(.5+cursor.y/rows);
  const width = $derived(screenSize*m.fraction);
  const bar = $derived([20,10,5,2,1,.5,.2,.1,.05].find(x=>x<=s.drive*.3) ?? .05);
  const fine = $derived(s.drive<=1);
  const footprint = $derived(s.spotNm/m.pixelNm);
  const merged = $derived(result.valley===result.peak);
  const format = (n:number) => Math.round(n).toLocaleString('en-US');
  const length = (um:number) => um>=1 ? um+' μm' : +(um*1000).toFixed(2)+' nm';
  let sample:HTMLCanvasElement;
  let screen:HTMLCanvasElement;
  function draw(canvas:HTMLCanvasElement, gray:Uint8ClampedArray) {
    const ctx = canvas.getContext('2d')!;
    const buffer = ctx.createImageData(screenSize,screenSize);
    for (let i=0;i<gray.length;i++) {
      buffer.data[4*i] = buffer.data[4*i+1] = buffer.data[4*i+2] = gray[i];
      buffer.data[4*i+3] = 255;
    }
    ctx.putImageData(buffer,0,0);
  }
  $effect(()=>draw(sample,full.gray));
  $effect(()=>draw(screen,result.gray));
</script>

<div class="specimen">
  <b>样品俯视 · 固定 100 μm</b>
  <div class="image">
    <canvas width={screenSize} height={screenSize} bind:this={sample} aria-label="标样全景与实际扫描区域"></canvas>
    <svg viewBox="0 0 256 256" aria-hidden="true">
      <path d={`M0 0H256V256H0Z M${128-width/2} ${128-width/2}h${width}v${width}h-${width}Z`} fill="#081213" fill-opacity=".34" fill-rule="evenodd"/>
      <rect x={128-width/2} y={128-width/2} width={width} height={width} stroke="#58e7d5" stroke-width="2.5" fill="none"/>
      {#if !cursor.returning}
        <path d={`M${128-width/2} ${128+width*(fy-.5)}h${width*fx}`} stroke="#ffa44b" stroke-width="2"/>
      {/if}
      {#if width<10}<path d="M105 128h14m18 0h14M128 105v14m0 18v14" stroke="#58e7d5" stroke-width="1.8"/>{/if}
    </svg>
  </div>
  <strong>扫宽 {length(m.widthUm)}</strong>
  <svg class="drive" viewBox="0 0 220 64" role="img" aria-label="固定纵轴的 X 扫描锯齿波">
    <path d="M1 4H219M1 32H219M1 60H219" stroke="var(--rule)" stroke-dasharray="3 3"/>
    {#each [0,1,2] as i}
      <path d={`M${2+i*72} ${32+28*m.fraction}l67 ${-56*m.fraction}l5 ${56*m.fraction}`} stroke="var(--accent)" stroke-width="2" fill="none"/>
    {/each}
  </svg>
  <small>X 扫描电流 · 固定纵轴</small>
</div>
<div class="monitor">
  <b>屏幕画幅 · 固定 10 cm</b>
  <div class="image">
    <canvas width={screenSize} height={screenSize} bind:this={screen} aria-label="固定画幅的模拟扫描图像"></canvas>
    <div class="bar" style:width={100*bar/s.drive+'%'}>{length(bar)}</div>
    {#if s.play && !cursor.returning}<div class="row-mark" style:top={fy*100+'%'}></div>{/if}
    {#if fine}
      <div class="footprint" aria-label="束斑半高全宽对应的采样格数">
        <span style:width={100*footprint/screenSize+'%'}></span>
        束斑约 {+footprint.toFixed(2)} 格
      </div>
    {/if}
    <i></i>
  </div>
  <strong>{format(m.magnification)}×</strong>
  <svg class="profile" viewBox="0 0 256 60" role="img" aria-label="屏幕中央横线的灰度剖面，纵轴零到二百五十五">
    <path d="M0 58H256M128 0V58" stroke="var(--rule)" />
    <polyline points={Array.from(result.profile,(v,i)=>`${i+.5},${58-56*v/255}`).join(' ')} stroke="var(--teal)" stroke-width="1.7" fill="none"/>
  </svg>
  <small>中央剖面 · {+m.pixelNm.toPrecision(3)} nm/格</small>
</div>
<p class="finding">
  {#if fine}
    <b>{merged?'空放大 · 仍是单峰':'双峰间出现低谷'}</b>
    两点相距 36 nm。{merged ? (s.drive===1 ? '再试 0.2 μm 扫宽。' : '保持倍率，换 2 nm 束斑。') : '换回 50 nm 束斑对照。'}
  {:else}
    <b>100,000 μm ÷ {m.widthUm} μm {Number.isInteger(m.magnification) ? '=' : '≈'} {format(m.magnification)}×</b>
    缩到 1 μm，再看中央的一对亮点。
  {/if}
</p>

<style>
  .specimen,.monitor { align-self:center; min-width:0; text-align:center; }
  b { font-size:14px; font-weight:500; }
  .image { position:relative; margin:10px auto; overflow:hidden; }
  canvas { display:block; width:100%; aspect-ratio:1; }
  .image svg { position:absolute; inset:0; width:100%; height:100%; }
  .specimen .image { outline:1px solid var(--teal); }
  strong { display:block; color:var(--accent); font-size:clamp(16px,1.6vw,23px); font-weight:500; }
  .specimen strong { color:var(--teal); }
  .drive,.profile { display:block; width:100%; height:auto; aspect-ratio:256/60; margin-top:5px; }
  small { color:var(--dim); font-size:12px; }
  .bar { position:absolute; bottom:6%; left:6%; font:12px/1.8 var(--sans); color:white; white-space:nowrap; border-bottom:3px solid white; text-shadow:0 1px 3px black; text-align:left; }
  .footprint { position:absolute; top:6%; left:6%; width:100%; display:flex; align-items:center; gap:7px; color:#ffca92; font-size:12px; text-shadow:0 1px 3px #000; }
  .footprint span { height:7px; background:linear-gradient(currentColor,currentColor) center/100% 1px no-repeat; box-shadow:inset 1px 0,inset -1px 0; }
  .monitor i,.row-mark { position:absolute; top:50%; left:0; right:0; border-inline:7px solid #58e7d5; height:2px; }
  .row-mark { border-color:#ffa44b; }
  .finding { min-height:3.2em; margin:0; grid-column:2/-1; text-align:center; font-size:13px; color:var(--dim); }
  .finding b { margin-right:8px; color:var(--ink); }
  @media (max-width:735px) {
    b,.finding,small { font-size:12px; }
    .finding { grid-column:1/-1; }
    .drive,.profile { height:32px; }
    small { font-size:11px; }
    .image { margin:6px auto; }
    .bar,.footprint { font-size:10px; }
    .finding { text-wrap:balance; }
  }
</style>

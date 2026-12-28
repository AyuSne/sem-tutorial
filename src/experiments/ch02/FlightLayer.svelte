<script lang="ts">
  import { flightView, type flight } from './gun-flight';
  export let framing:ReturnType<typeof flightView>;
  export let model: ReturnType<typeof flight>;
  export let index: number;
  export let tip: string;
  export let compare:boolean;
  let width = 0, height = 0;
  $: unit = height / (2 * framing.half);
  $: frame = model.frames[index];
  $: paths = model.frames[0].rays.map((_,j) => {
    // Stagger symmetric pairs; the lead follows the energy cursor.
    const pair=model.hot ? Math.floor(j/2) : Math.ceil(j/2);
    const at=Math.max(0,index-(model.blocked ? 0 : pair*5));
    return model.frames.slice(0,at+1).map(f=>{
      const { x,y }=f.rays[j];
      return [width/2 + x * unit, height/2 + (framing.middle-y)*unit];
    });
  });
  $: cx=width/2;
  $: marks = model.hot ? [[tip,0],[compare?'杯孔 −500 V':'杯孔 −200 V',.15],['阳极 +10 kV',1.42]] as const :
    [[tip,0],['引出极 +4 kV',.595],[compare?'阳极 +1 kV':'阳极 +20 kV',1.43]] as const;
</script>
<div class="layer" bind:clientWidth={width} bind:clientHeight={height}>
  <svg width="100%" height="100%" role="img" aria-label={model.blocked ? '阴极近旁折返，未到杯孔' : '纵剖面电子运动，琥珀点为当前进度'}>
    {#each marks as mark,i}
      {@const y=height/2 + (framing.middle+mark[1])*unit}
      {@const x=cx+(i===0?0:i===2?.36:model.hot?.32:.21)*unit*(i===1?-1:1)}
      {@const edge=i===1?12:width-12}
      {@const line=i===0?height*.103:i===1?height*.425:height*.69}
      {#if y>0 && y<height-10 && x>12 && x<width-12 && !(model.blocked && i>0)}
      <path d={'M'+x+','+y+'L'+(x+edge)/2+','+line+'H'+edge} stroke="#f8f6ec" opacity=".55" fill="none" stroke-width="2"/>
      <path d={'M'+x+','+y+'L'+(x+edge)/2+','+line+'H'+edge} stroke="#626967" fill="none" stroke-width=".9"/>
      <text x={edge} y={line-5} text-anchor={i===1?'start':'end'}>{mark[0]}</text>
      {#if i}<circle cx={x} cy={y} r="2.5" fill="#973d15"/>{/if}
      {/if}
    {/each}
    {#if model.blocked}
      {@const y=paths[0][0][1]}
      <circle cx={cx} cy={y} r="12" fill="none" stroke="#b14a1b" stroke-dasharray="3 2"/>
      <path d={'M'+(cx+10)+' '+(y+10)+'L'+(cx+42)+' '+(height*.49)} fill="none" stroke="#bd5721"/>
      <rect x={cx-76} y={height*.49} width="152" height={height*.387} rx="3" fill="#faf9f2" stroke="#8b8272"/>
      <text x={cx} y={height*.49+18} text-anchor="middle">发射面局部放大</text>
      <path d={'M'+(cx-60)+' '+(height*.49+27)+'h120'} stroke="#4a5457" stroke-width="4"/>
      <line x1={cx} x2={cx} y1={height*.49+29} y2={height*.80} stroke="#a94717" stroke-dasharray="2 3"/>
      <circle cx={cx} cy={height*.49+29+frame.phase*(height*.31-29)} r="5.2" fill="#cd571d" stroke="white"/>
      <text x={cx} y={height*.85} text-anchor="middle">{index<model.peak?'离开发射面':index===model.peak?'转向':index===model.frames.length-1?'回到阴极':'返回阴极'}</text>
    {:else}
      {#each paths as path,j}
        {@const position=path[path.length-1]}
        <polyline points={path.join(' ')} fill="none" stroke="#ffb050" opacity=".90" stroke-width="1.5"/>
        <polyline points={path.join(' ')} fill="none" stroke="#99350c" opacity=".86" stroke-width=".75"/>
        <circle cx={position[0]} cy={position[1]} r={j===0?4.7:2.45} fill="#fb9618" stroke="#702907" stroke-width=".85"/>
      {/each}
      {@const lead=paths[0][index]}
      <circle cx={lead[0]} cy={lead[1]} r="9" fill="none" stroke="#743609" opacity=".84" stroke-width=".9"/>
      <circle cx={lead[0]} cy={lead[1]} r="6.8" fill="none" stroke="white" stroke-width="1.5"/>
      <circle cx={lead[0]} cy={lead[1]} r="4.2" fill="#b44008" stroke="#ffdb80" stroke-width="1.6"/>
    {/if}
  </svg>
</div>
<style>
  .layer{position:absolute;inset:0;z-index:2;pointer-events:none}
  text{font:12px var(--sans);stroke:#f6f4ed;fill:#262824;paint-order:stroke;stroke-width:3.5px;stroke-linejoin:round}
  rect~text{stroke:#faf9f2;fill:#53260d}
</style>

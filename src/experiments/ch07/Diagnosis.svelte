<script lang="ts">
  import { onMount } from 'svelte';
  import { caseFile, cases, explanations, type Cause } from './cases';
  import { listen } from '../ch05/shared';
  import Plate from './Plate.svelte';
  export let lab: HTMLElement;
  let cause: Cause = cases[Math.floor(Math.random() * cases.length)];
  let study = caseFile(cause);
  let initial = study.observation(),
    latest = initial;
  let logs: string[] = [];
  let guess = '',
    prediction = '',
    verdict = '';
  let test = '增益归一';
  const actions = [
    '增益归一',
    '驻留减半',
    '驻留加倍',
    '束流减半',
    '向前穿焦',
    '回到原焦面',
    '原条件重拍',
  ];
  function begin() {
    cause =
      cases[(cases.indexOf(cause) + 1 + Math.floor(Math.random() * (cases.length - 1))) % cases.length];
    study = caseFile(cause);
    initial = study.observation();
    latest = initial;
    logs = [];
    guess = '';
    prediction = '';
    verdict = '';
    test = actions[0];
  }
  function run() {
    latest = study.apply(test);
    logs = [
      ...logs,
      (guess || '待判断') +
        ' · ' +
        test +
        ' · ' +
        (prediction ? '预期' + prediction + '，' : '') +
        latest.dwell +
        ' µs，' +
        latest.current +
        ' pA，过白 ' +
        latest.white.toFixed(1) +
        '%',
    ];
    prediction = '';
  }
  function finish(stop: boolean) {
    verdict = stop
      ? '已停止照射，保留判断。'
      : guess === cause
        ? '猜想与设定相符。'
        : '还存在另一种解释。';
  }
  onMount(() => {
    lab.classList.add('ready');
    return listen(lab, begin);
  });
</script>

<div class="plates still">
  <div>
    <Plate title="初次观察" data={initial.image} gain={initial.gain} />
    <div class="readout">过白 {initial.white.toFixed(1)}%</div>
  </div>
  <div>
    <Plate title={logs.length ? '最近一次结果' : '等待验证'} data={latest.image} gain={latest.gain} />
    <div class="readout">过白 {latest.white.toFixed(1)}%</div>
  </div>
  <div class="study" aria-live="polite">
    <b>{verdict ? '复盘' : '下一项验证'}</b>
    {#if verdict}<output>{verdict}</output>模拟条件为{cause}。{explanations[cause]}
    {:else}
      <select aria-label="提出猜想" bind:value={guess}>
        <option value="">先保留判断</option>{#each cases as item}<option>{item}</option>{/each}
      </select>
      <select aria-label="验证动作" bind:value={test}>
        {#each actions as action}<option>{action}</option>{/each}
      </select>
      <select aria-label="预测结果" bind:value={prediction}>
        <option value="">
          预测会发生什么
        </option>{#each ['边缘更直', '过白减少', '暗区加深', '颗粒收缩', '变化不明显'] as value}<option>
            {value}
          </option>{/each}
      </select>
      <button class="primary" disabled={logs.length >= 6} on:click={run}>
        {test === '增益归一' ? '重看保留计数' : test === '原条件重拍' ? '原条件重拍' : '改变条件并重拍'}
      </button>
      {#if logs.length >= 6}<output>六次验证已用完，请判断或停止。</output>{/if}
    {/if}
    <output>采集 {latest.attempts} 次 · 相对曝光 {latest.exposure.toFixed(2)}</output>
    {latest.dwell} µs　{latest.current} pA　增益 ×{latest.gain}　焦移 {latest.focus} nm
  </div>
</div>
<div class="controls">
  {#if !verdict}
    <button disabled={!guess || !logs.length} on:click={() => finish(false)}>提交判断</button>
    <button on:click={() => finish(true)}>证据不足，停止照射</button>
  {:else}<button class="primary" on:click={begin}>下一例</button>{/if}
</div>
{#if logs.length}<ol class="history">
    {#each logs as record}<li>{record}</li>{/each}
  </ol>{/if}
<div class="hint">
  先看边缘位置和明暗变化。增益归一只重映射保留的计数，重拍会增加曝光，易污染和束敏感表面会继续改变。过白按映射前超出显示上限的像素统计。
</div>

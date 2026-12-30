<script lang="ts">
  let state={tip:50};
</script>
  <div class="split">
    <svg class="diagram" viewBox="0 0 410 168">
      <path class="guide" d="M100 84H300" /><circle
        cx="100"
        cy="84"
        r="62"
        class="electric"
      /><circle cx="300" cy="84" r={(62 * state.tip) / 500} class="beam" />
      <text x="100" y="89" text-anchor="middle">500 nm</text><text
        x="300"
        y="27"
        text-anchor="middle"
      >
        {state.tip} nm
      </text>
      <text x="300" y="145" text-anchor="middle">场强 ×{(500 / state.tip).toFixed(1)}</text>
    </svg>
    <div class="stack">
      <label>
        小球半径 <output>{state.tip} nm</output><input
          aria-label="小球半径" type="range"
          min="20"
          max="300"
          step="10"
          bind:value={state.tip}
        />
      </label>
      <small>远隔导体球等势，Q ∝ r，表面场强 ∝ 1/r。球间距缩绘，此比例不能换算真实枪尖电场。</small>
    </div>
  </div>

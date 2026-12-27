import { measures, type Accumulator } from '../../physics/electron-transport/statistics';
import { nm } from './shared';
export function plot(
  canvas: HTMLCanvasElement,
  s: Accumulator,
  layer: number,
  mode: number,
  step: number,
  az: number,
  fixed: boolean,
  surface: boolean,
  tilt: number,
) {
  const compact = canvas.clientWidth < 590;
  canvas.width = compact ? 750 : 1000;
  canvas.height = compact ? 590 : 430;
  const ctx = canvas.getContext('2d')!,
    l = s.layers[layer],
    n = s.grid;
  const span = surface ? 50 : fixed ? 7000 : s.span * 0.78;
  const scale = 300 / span,
    X = 350,
    Y = 58;
  ctx.fillStyle = '#f4f3ee';
  ctx.fillRect(0, 0, 1000, 430);
  ctx.save();
  ctx.beginPath();
  ctx.rect(18, Y, 664, 305);
  ctx.clip();
  ctx.fillStyle = '#e6e7df';
  ctx.fillRect(18, Y, 664, 305);
  if (mode !== 2) {
    const map = surface ? l.surface : l.map;
    const peak = Math.max(...map);
    if (peak > 0) {
      const w = scale * (surface ? 50 : s.span);
      const heat = document.createElement('canvas');
      heat.width = heat.height = n;
      const c = heat.getContext('2d')!,
        im = c.createImageData(n, n);
      for (let i = 0; i < map.length; i++) {
        im.data.set([3, 106, 100, 255 * Math.pow(map[i] / peak, 0.43)], i * 4);
      }
      c.putImageData(im, 0, 0);
      ctx.drawImage(heat, X - w, Y, w * 2, w);
    }
  }
  const cos = Math.cos((az * Math.PI) / 180),
    sin = Math.sin((az * Math.PI) / 180);
  const lines = mode === 1 ? s.traces.slice(0, 1) : s.traces;
  lines.forEach((t, k) => {
    if (mode !== 1 && layer === 3 && t.at(-1)![2] !== 0) return;
    if (mode !== 1 && layer === 2 && t.at(-1)![2] !== 0) return;
    ctx.beginPath();
    const last = mode === 1 ? Math.min(step, t.length - 1) : t.length - 1;
    for (let j = 0; j <= last; j++) {
      const [x, y, z] = t[j];
      ctx.lineTo(X + (mode === 2 ? x * cos - y * sin : x) * scale, Y + z * scale);
    }
    ctx.lineWidth = mode === 1 ? 2.2 : 1.15;
    ctx.strokeStyle = mode === 1 ? '#ac420e' : k % 3 === 0 ? '#883309b5' : '#b9592870';
    ctx.stroke();
    if (mode === 1) {
      const [x, , z] = t[last];
      ctx.fillStyle = '#a34219';
      ctx.beginPath();
      ctx.arc(X + x * scale, Y + z * scale, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  if (mode === 0 && layer === 0 && !surface) {
    const { D, R } = measures(s);
    ctx.strokeStyle = '#375551';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(20, Y + D * scale);
    ctx.lineTo(680, Y + D * scale);
    ctx.stroke();
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#375551';
    ctx.fillText('D90', 618, Y + D * scale - 7);
    if (!tilt) {
      ctx.beginPath();
      for (const sign of [-1, 1]) {
        ctx.moveTo(X + sign * R * scale, Y);
        ctx.lineTo(X + sign * R * scale, Y + 300);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.font = compact ? '24px sans-serif' : '17px sans-serif';
  ctx.fillStyle = '#374842';
  ctx.strokeStyle = '#536361';
  ctx.beginPath();
  ctx.moveTo(18, Y);
  ctx.lineTo(682, Y);
  ctx.stroke();
  const theta = (tilt * Math.PI) / 180;
  ctx.strokeStyle = '#b54515';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(X - 48 * Math.sin(theta), Y - 48 * Math.cos(theta));
  ctx.lineTo(X, Y);
  ctx.stroke();
  ctx.fillStyle = '#a34219';
  ctx.beginPath();
  ctx.arc(X, Y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText('落点', X + 15, 39);
  ctx.fillStyle = '#38443e';
  ctx.fillText(mode === 2 ? '绕法线投影 ' + az + '°' : '侧投影 · 深度向下', 20, 34);
  ctx.fillText('0', 686, Y + 5);
  ctx.fillText(nm(span), compact ? 560 : 686, compact ? 405 : 366);
  ctx.fillRect(20, 387, 100, 3);
  ctx.fillText(nm(span / 3), 20, 415);
  ctx.fillText(
    surface
      ? compact
        ? '表层局部'
        : '表层放大 · 超出画面部分裁切'
      : fixed
        ? '固定深度 · 7 μm'
        : '随射程缩放',
    270,
    407,
  );
  const hist = [l.source, l.emitted];
  if (compact) ctx.translate(-770, 412);
  ctx.fillText(
    layer === 3 ? '最深处 / 末散射' : layer === 0 ? '沉积深度分布' : '来源 / 逃逸贡献',
    788,
    34,
  );
  for (let k = 0; k < 2; k++) {
    const bins = new Float64Array(100);
    // 将深度平方分箱按区间重叠比例投影到等宽显示格。
    hist[k].forEach((v, j) => {
      if (!v) return;
      const left = (((j / hist[k].length) ** 2 * s.span) / span) * 100,
        right = ((((j + 1) / hist[k].length) ** 2 * s.span) / span) * 100;
      for (let i = Math.floor(left); i < Math.min(100, right); i++)
        bins[i] += (v * (Math.min(i + 1, right) - Math.max(i, left))) / (right - left);
    });
    const peak = Math.max(...bins);
    ctx.fillStyle = k ? '#057568' : '#a34219';
    ctx.fillText(
      layer === 0
        ? k
          ? '相对频度'
          : ''
        : layer === 3
          ? k
            ? '末散射'
            : '最深处'
          : k
            ? '逃逸'
            : '来源',
      compact ? 790 : 785 + 100 * k,
      compact ? 82 + k * 38 : 404,
    );
    if (!peak) continue;
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = k ? 2 : 1.6;
    ctx.setLineDash(k ? [] : [5, 3]);
    ctx.beginPath();
    bins.forEach((v, i) =>
      compact
        ? ctx.lineTo(1030 + i * 4.5, 130 - (105 * v) / peak)
        : ctx.lineTo(790 + (185 * v) / peak, Y + 3 * i + 1.5),
    );
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (compact) {
    ctx.fillStyle = '#38443e';
    ctx.fillText('0', 1020, 163);
    ctx.fillText('深度 → ' + nm(span), 1260, 163);
    ctx.resetTransform();
  }
  if (!l.source.some((v) => v > 0)) {
    ctx.fillStyle = '#753b23';
    ctx.fillText('无有效贡献', compact ? 325 : 795, compact ? 510 : 210);
  }
}

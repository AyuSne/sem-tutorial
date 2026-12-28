import { expect, it } from 'vitest';
import { point, sampleAt, visible } from '../data/teaching-samples/atlas01';
import { annulus, activeAngle, clearance, quadrants, solidAngle } from './chamber';
import { collect, gray, observe, readout, sectorIntegrator, setup, type Four } from './segmented-bse';
import { atlas } from './imaging/sampling';

const ridge = point(51882);
const reference = sectorIntegrator(10);
it('掠射共面不被浮点舍入遮挡', () => {
  for (const column of [42, 56, 57]) {
    const sample = point(162 * 320 + column);
    expect(visible(sample.x, sample.y, sample.h, 1)).toBe(true);
  }
});
it('十字缝、四瓣编号、全遮及倾转空间', () => {
  for (const sector of quadrants) {
    const centre = (sector.start + 0.5) * Math.PI / 2;
    expect(Math.sign(Math.sin(centre))).toBe(sector.horizontal);
    expect(Math.sign(Math.cos(centre))).toBe(sector.depth);
  }
  expect(activeAngle(10, 0)).toBeCloseTo(solidAngle(10) * (1 - 0.096 / (2 * Math.PI)), 10);
  expect(activeAngle(10, 1)).toBeCloseTo(activeAngle(10, 0) * 0.75, 10);
  expect(activeAngle(10, 15)).toBe(0);
  expect(clearance(5, 70, true)).toBeLessThan(0);
  expect(clearance(5, 70, false)).toBeGreaterThan(0);
});
it('独立面积中点积分验证铜坡四瓣与平面通量', () => {
  for (const wd of [5, 8.5, 10, 12]) {
    const integrate = sectorIntegrator(wd);
    const distance = wd - annulus.offset;
    const flat = integrate(point(25800));
    expect(new Set(flat).size).toBe(1);
    const channels = integrate(ridge, false, false);
    for (const [index, sector] of quadrants.entries()) {
      let total = 0;
      const radialStep = (5 - 1.35) / 160;
      const angleStep = (Math.PI / 2 - annulus.gap) / 160;
      for (let radial = 0; radial < 160; radial++) {
        const radius = 1.35 + (radial + 0.5) * radialStep;
        for (let azimuth = 0; azimuth < 160; azimuth++) {
          const angle = annulus.gap / 2 + (azimuth + 0.5) * angleStep;
          const normal = ridge.nx * radius * Math.cos(angle) * sector.horizontal + ridge.nz * distance;
          total += 0.32 * radialStep * angleStep * radius * distance * normal /
            (Math.PI * (distance ** 2 + radius ** 2) ** 2);
        }
      }
      expect(Math.abs(channels[index] / total - 1)).toBeLessThan(0.001);
    }
  }
});
it('顺时针转台交换正交方向，反接只改变左右读出', () => {
  const base = reference(ridge);
  const normal = readout(base, setup);
  const turned = readout(collect(base, { ...setup, turn: 1 }), setup);
  expect(normal.dx).toBeGreaterThan(0);
  expect(normal.dy).toBeCloseTo(0, 12);
  expect(turned.dy).toBeCloseTo(normal.dx, 12);
  expect(turned.dx).toBeCloseTo(0, 12);
  expect(readout(base, { ...setup, swap: true }).dx).toBe(-normal.dx);
  expect(readout(base, { ...setup, angle: 90 }).projected).toBeCloseTo(normal.dy);
  expect(readout(reference(sampleAt(3, 6.5)), setup).dy).toBeGreaterThan(0);
  expect(readout(reference(sampleAt(3, 9.5)), setup).dy).toBeLessThan(0);
});
it('单瓣遮挡、零和、增益与独立原始计数', () => {
  const base = reference(ridge);
  const blocked = collect(base, { ...setup, mask: 1 });
  expect(blocked).toEqual([0, ...base.slice(1)]);
  const zero = readout(collect(base, { ...setup, mask: 15 }), setup);
  expect(zero.horizontal).toBeNull();
  expect(zero.vertical).toBeNull();
  const counts = observe(base, 51882, 32, 501);
  expect(observe(blocked, 51882, 32, 501)).toEqual([0, ...counts.slice(1)]);
  expect(readout(counts, { ...setup, gains: [1.5, 1, 1, 1] }).sum)
    .toBeCloseTo(readout(counts, setup).sum + counts[0] / 2);
});
it('有限几何保留坡度残差，屏蔽与积分收敛分别检验', () => {
  const level = point(25800);
  expect(readout(reference(level, true), setup).sum).toBeCloseTo(readout(reference(ridge, true), setup).sum, 12);
  expect(readout(reference(level), setup).sum).toBeGreaterThan(readout(reference(ridge), setup).sum);
  const wall = sampleAt(6.32, 8);
  expect(reference(wall)[2]).toBeLessThan(reference(wall, false, false)[2]);
  for (const sample of [ridge, level, sampleAt(13.6, 8.8)]) {
    const fine = sectorIntegrator(10, 32, 0.01)(sample);
    reference(sample).forEach((value, index) => expect(Math.abs(value / fine[index] - 1)).toBeLessThan(0.005));
  }
});
it('第六篇按同一物理位置与全部通道复算', () => {
  const detector = { ...setup, wd: 10, turn: 1, swap: true, mask: 4, gains: [1.2, 1, 1, 0.7] as Four, angle: 35 };
  for (let channel = 1; channel <= 14; channel++) {
    const at = atlas(51882, channel, false, false, detector);
    expect(at(0, 0)).toBeCloseTo(gray(reference(ridge), channel, detector), 12);
  }
});

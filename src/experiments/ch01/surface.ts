import { point, width, height } from '../../data/teaching-samples/atlas01.ts';
export function project(index: number, tilt: number) {
  const spot = point(index);
  return {
    x: 160 + (spot.x - 8) * 16 + (spot.y - 6) * tilt,
    y: 166 + (spot.y - 6) * 8 - spot.h * 14,
  };
}
const metals = { C: [77, 81, 83], Si: [161, 168, 168], Cu: [180, 117, 79], Au: [225, 184, 89] };
export function plate(canvas: HTMLCanvasElement, tilt: number) {
  const context = canvas.getContext('2d')!;
  context.setTransform(3, 0, 0, 3, 0, 0);
  context.clearRect(0, 0, 320, 240);
  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      const index = row * width + column;
      const spot = point(index);
      const { x, y } = project(index, tilt);
      const shade =
        0.91 - 0.45 * spot.nx - 0.22 * spot.ny + 0.035 * Math.sin(spot.x * 14 + spot.y * 9);
      const channels = metals[spot.material].map((level) => Math.round(level * shade));
      const next = row < height - 1 ? project(index + width, tilt).y : y + 7;
      context.fillStyle = 'rgb(' + channels.join(',') + ')';
      context.fillRect(x - 0.45, y - 0.35, 1.18, Math.max(1, next - y + 0.7));
      if (row === height - 1 || (tilt > 0 ? column === 0 : column === width - 1)) {
        context.fillStyle = '#634534';
        context.fillRect(x - 0.45, y + 0.6, 1.18, 7);
      }
    }
  }
}

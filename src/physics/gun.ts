export type Geometry = {
  gap: number;
  radius: number;
  depth: number;
  anode: number;
  extent: number;
};
export const triode: Geometry = { gap: 0.15, radius: 0.375, depth: 0.1, anode: 3, extent: 1.5 };
export function solve(geom: Geometry, step = 0.025) {
  const { gap, radius, depth, anode, extent } = geom;
  const cols = Math.round(extent / step) + 1,
    rows = Math.round((anode + 0.5) / step) + 1;
  const size = cols * rows;
  const cup = new Float64Array(size),
    plate = new Float64Array(size);
  const solid = new Uint8Array(size);
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < cols; col++) {
      const key = row * cols + col,
        distance = row * step,
        radial = col * step;
      if (
        (distance >= gap - 1e-8 && distance <= gap + depth + 1e-8 && radial >= radius - 1e-8) ||
        (row === 0 && radial >= radius - 1e-8)
      ) {
        solid[key] = 2;
        cup[key] = 1;
      } else if (row === 0) solid[key] = 1;
      else if (
        (distance >= anode - 1e-8 && distance <= anode + 0.1 + 1e-8 && radial >= 0.5 - 1e-8) ||
        row === rows - 1
      ) {
        solid[key] = 3;
        plate[key] = 1;
      } else plate[key] = Math.max(0, (distance - gap - depth) / (anode - gap - depth));
    }
  const omega = 2 / (1 + Math.sin(Math.PI / Math.max(cols, rows)));
  let residual = 1,
    iteration = 0;
  while (residual > 1e-9 && iteration++ < 4000) {
    residual = 0;
    for (let row = 1; row < rows - 1; row++)
      for (let col = 0; col < cols; col++) {
        const key = row * cols + col;
        if (solid[key]) continue;
        const right = col === cols - 1 ? key - 1 : key + 1;
        const fraction = col ? 0.5 / col : 0;
        const left = col ? key - 1 : key + 1;
        const lo = col ? 1 - fraction : 2,
          hi = col ? 1 + fraction : 2,
          den = col ? 4 : 6;
        const deltaCup =
          (cup[key - cols] + cup[key + cols] + lo * cup[left] + hi * cup[right]) / den - cup[key];
        const deltaPlate =
          (plate[key - cols] + plate[key + cols] + lo * plate[left] + hi * plate[right]) / den -
          plate[key];
        cup[key] += omega * deltaCup;
        plate[key] += omega * deltaPlate;
        residual = Math.max(residual, Math.abs(deltaCup), Math.abs(deltaPlate));
      }
  }
  if (residual > 1e-9) throw Error('静电求解未收敛');
  return {
    step,
    cols,
    rows,
    solid,
    cup,
    plate,
    residual,
    iteration,
    geom,
    cutoff: plate[cols] / cup[cols],
  };
}
export function shoot(field: ReturnType<typeof solve>, bias: number, volts: number, substeps = 5, sampleEvery = substeps) {
  const { step, rows, cols, geom, plate, cup } = field;
  const potential = plate.map((value, index) => value * volts + cup[index] * bias);
  function read(radial: number, distance: number) {
    const rr = Math.min(cols - 1, Math.abs(radial) / step),
      zz = Math.min(rows - 1, Math.max(0, distance / step));
    const col = Math.min(cols - 2, Math.floor(rr)),
      row = Math.min(rows - 2, Math.floor(zz));
    const key = row * cols + col;
    return (
      ((1 - rr + col) * potential[key] + (rr - col) * potential[key + 1]) * (1 - zz + row) +
      ((1 - rr + col) * potential[key + cols] + (rr - col) * potential[key + cols + 1]) * (zz - row)
    );
  }
  const rays = Array.from({ length: 21 }, (_, index) => {
    let radial = (0.15 * (index + 0.5)) / 21,
      distance = 0,
      vr = 0,
      vz = Math.sqrt(0.4);
    const points: number[][] = [[radial, distance]];
    let stop = '越界';
    const half = step * 0.5;
    for (let tick = 0; tick < 5000; tick++) {
      const dt = step / substeps / Math.max(5, Math.hypot(vr, vz));
      const midR = radial + (vr * dt) / 2,
        midZ = distance + (vz * dt) / 2;
      vr += (dt * (read(midR + half, midZ) - read(midR - half, midZ))) / step;
      vz += (dt * (read(midR, midZ + half) - read(midR, midZ - half))) / step;
      radial = midR + (vr * dt) / 2;
      distance = midZ + (vz * dt) / 2;
      if (tick % sampleEvery === 0) points.push([radial, distance]);
      if (distance < 0) {
        stop = '返回';
        break;
      }
      if (Math.abs(radial) > geom.extent) break;
      if (
        distance >= geom.gap &&
        distance <= geom.gap + geom.depth &&
        Math.abs(radial) >= geom.radius
      ) {
        stop = '杯';
        break;
      }
      if (distance >= geom.anode && distance <= geom.anode + 0.1 && Math.abs(radial) >= 0.5) {
        stop = '阳极';
        break;
      }
      if (distance >= geom.anode + 0.5) {
        stop = '通过';
        break;
      }
    }
    points.push([radial, distance]);
    return {
      points,
      stop,
      weight: (2 * index + 1) / 441,
      error: Math.abs((vr ** 2 + vz ** 2) / 2 - 0.2 - read(radial, distance)),
    };
  });
  const share = (name: string) =>
    rays.filter((ray) => ray.stop === name).reduce((sum, ray) => sum + ray.weight, 0);
  return { rays, read, share, potential };
}

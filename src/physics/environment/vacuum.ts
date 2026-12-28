const thermalEnergy = 1.380649e-23 * 300;
const waterCrossSection = 1.89e-21;

export function transmission(pressurePa: number, lengthMm: number) {
  const density = pressurePa / thermalEnergy;
  const freePath = 1 / (density * waterCrossSection);
  return { density, freePath, fraction: Math.exp(-lengthMm / 1000 / freePath) };
}

export function pumping(chamber: number, conductance: number, speed: number) {
  const gunLoad = 2e-7;
  const columnLoad = 1e-4;
  const columnSpeed = 120;
  const coupling = conductance / (conductance + speed);
  const column =
    (columnLoad + conductance * chamber + coupling * gunLoad) /
    (columnSpeed + conductance + speed * coupling);
  const gun = (gunLoad + conductance * column) / (speed + conductance);
  return {
    column,
    gun,
    toColumn: conductance * (chamber - column),
    toGun: conductance * (column - gun),
  };
}

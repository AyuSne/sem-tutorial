export const boltzmann = 8.617333262145e-5;
export const imageConstant = 0.35999113696;
export function occupancy(energy: number, temperature: number) {
  return 1 / (1 + Math.exp(energy / (boltzmann * temperature)));
}
export function richardson(temperature: number, phi: number, constant = 6e5) {
  return constant * temperature ** 2 * Math.exp(-phi / (boltzmann * temperature));
}
export function barrier(phi: number, field: number, mirror: boolean, normal = 0) {
  const image = mirror ? imageConstant : 0;
  const height = phi - normal;
  const lowering = 2 * Math.sqrt(image * field);
  const peak = phi - lowering;
  const potential = (distance: number) => phi - field * distance - (image ? image / distance : 0);
  const root = Math.sqrt(Math.max(0, height ** 2 - 4 * field * image));
  const left = height > lowering ? (2 * image) / (height + root) : 0;
  const right = height > lowering ? (height + root) / (2 * field) : 0;
  const width = right - left;
  const action = (fraction = 1) => {
    if (!width) return 0;
    const step = (width * fraction) / 128;
    let sum = 0;
    for (let index = 0; index < 128; index++)
      sum += Math.sqrt(Math.max(0, potential(left + (index + 0.5) * step) - normal));
    return 10.246334 * step * sum;
  };
  return {
    peak,
    lowering,
    potential,
    left,
    right,
    width,
    action,
    transmission: Math.exp(-action()),
  };
}
export function coldCurrent(phi: number, field: number, mirror: boolean) {
  const scaled = (4 * imageConstant * field) / phi ** 2;
  if (!(scaled > 0 && scaled < 1)) return null;
  const factor = mirror ? 1 - scaled + (scaled * Math.log(scaled)) / 6 : 1;
  const prefactor = mirror ? 1 + scaled / 9 - (scaled * Math.log(scaled)) / 18 : 1;
  return (
    ((1.541434e12 * field ** 2) / (phi * prefactor ** 2)) *
    Math.exp((-6.83089 * phi ** 1.5 * factor) / field)
  );
}
export function fluxSpectrum(
  temperature: number,
  phi: number,
  field: number,
  mirror: boolean,
  bins = 240,
) {
  const thermalEnergy = boltzmann * temperature;
  const top = phi - (mirror ? 2 * Math.sqrt(imageConstant * field) : 0);
  const low = -3,
    high = phi + 2;
  const peak = Math.max(low, top);
  function range(start: number, end: number, above: boolean) {
    const width = (end - start) / bins;
    const samples = Array.from({ length: bins }, (_, index) => {
      const energy = start + (index + 0.5) * width;
      const supply = thermalEnergy * Math.log1p(Math.exp(-energy / thermalEnergy));
      const transmission = above
        ? 1
        : field > 0
          ? barrier(phi, field, mirror, energy).transmission
          : 0;
      return { energy, weight: supply * transmission };
    });
    return { samples, total: samples.reduce((sum, sample) => sum + sample.weight, 0) * width };
  }
  const under = range(low, peak, false),
    over = range(peak, high, true);
  const samples = under.samples.concat(over.samples);
  return {
    samples,
    peak: Math.max(...samples.map((sample) => sample.weight)),
    under: under.total / (under.total + over.total),
  };
}
export function planarLimit(volts: number, gapMm: number) {
  return (
    (((4 * 8.8541878128e-12) / 9) *
      Math.sqrt((2 * 1.602176634e-19) / 9.1093837e-31) *
      volts ** 1.5) /
    (gapMm * 1e-3) ** 2
  );
}
export function anode(exitKv: number, extractKv: number, position: number) {
  const fraction = Math.min(1, Math.max(0, position));
  const energy =
    fraction < 0.4
      ? (extractKv * fraction) / 0.4
      : extractKv + ((exitKv - extractKv) * (fraction - 0.4)) / 0.6;
  return {
    energy,
    potential: energy - exitKv,
    speed: Math.sqrt(1 - (1 + energy / 510.99895) ** -2),
  };
}

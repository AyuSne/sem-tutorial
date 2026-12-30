import { barrier, richardson, boltzmann, occupancy } from '@/physics/emission';

export function preset(action: string) {
  const cold = ['cold', 'image', 'triangle'].includes(action);
  const schottky = action === 'schottky';
  const mode = cold ? 3 : schottky ? 2 : action === 'work' ? 0 : 1;
  return {
    mode,
    temperature:
      cold || !mode ? 300 : schottky || action === 'lab6' ? 1800 : action === 'hotter' ? 3000 : 2800,
    phi: schottky || action === 'lab6' ? 2.7 : 4.5,
    field: cold ? 3 : schottky ? 0.1 : 0,
    mirror: schottky || action === 'image',
    energy: cold ? 0 : schottky ? 2.5 : mode === 0 ? 1 : 4.75,
  };
}
export function study(v: ReturnType<typeof preset>) {
  const { mode, phi, temperature, field, mirror } = v;
  const cold = mode === 3;
  const wall = barrier(phi, field, mirror);
  const energy = cold ? 0 : v.energy;
  const span = cold ? 6 : mode === 2 ? 10 : 4;
  const potential = (nm: number) => Math.max(-0.35, wall.potential(Math.max(0.00001, nm)));
  const curve = Array.from({ length: 301 }, (_, i) => potential((span * i) / 300));
  const wave =
    cold && field > 0 ? Array.from({ length: 121 }, (_, i) => Math.exp(-wall.action(i / 120) / 2)) : [];
  const ratio = (t: number, p: number) => richardson(temperature, wall.peak) / richardson(t, p);
  const same = ratio(2800, phi),
    lowered = ratio(temperature, phi);
  const hot = mode === 1;
  const relative = hot ? ratio(2800, 4.5) : lowered;
  // Illustrative logarithmic density, not a particle count.
  const count = hot || mode === 2 ? Math.min(28, Math.max(0, Math.round(5 + 3 * Math.log10(relative)))) : 0;
  return {
    wall,
    energy,
    cold,
    span,
    curve,
    wave,
    same,
    lowered,
    count,
    relative,
    kt: temperature * boltzmann,
    tail: occupancy(wall.peak, temperature),
    pass: energy > wall.peak,
    transmit: cold && field > 0 && wall.action() > 3,
  };
}

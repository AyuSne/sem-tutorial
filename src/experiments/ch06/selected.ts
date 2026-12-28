export let selected: { image: Float64Array; pitch: number; label: string } | undefined;
export function keep(image: Float64Array, pitch: number, label: string) {
  selected = { image, pitch, label };
}

export let physicalSignal: Float64Array | undefined;
export function keepSignal(image: Float64Array) {
  physicalSignal = image.slice();
}

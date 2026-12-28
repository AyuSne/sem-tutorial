export let selected: { image: Float64Array; pitch: number; label: string; index?:number } | undefined;
export function keep(image: Float64Array, pitch: number, label: string, index?:number) {
  selected = { image, pitch, label, index };
}

export let physicalSignal: Float64Array | undefined;
export function keepSignal(image: Float64Array) {
  physicalSignal = image.slice();
}

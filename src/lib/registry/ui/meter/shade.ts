// One hue stepping down: the order carries the meaning, so parts can share a colour. From the last
// step on they look alike.
const SHADES = [1, 0.72, 0.52, 0.38, 0.28, 0.2, 0.14];

/** Opacity of a part, by its place in the bar, from 0. */
export const shadeOf = (step: number) => SHADES[Math.min(Math.max(0, step), SHADES.length - 1)];

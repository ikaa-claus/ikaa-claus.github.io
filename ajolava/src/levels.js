// Puntos y niveles. Cada nivel cuesta 75 puntos más que el anterior.
export const cost = level => 150 + 75 * (level - 1);
export function levelOf(xp) { let level = 1, left = Math.max(0, Math.floor(xp) || 0); while (left >= cost(level) && level < 999) { left -= cost(level); level++; } return { level, have: left, need: cost(level) }; }
export const SURVIVE = 50; // premio por aguantar toda la ronda
// Solo cuenta estar arriba: pies a 1.5 m o más de la lava, o en la cima (al final la lava llega casi hasta ahí)
export const HIGH = 1.5;
export const isUp = (feet, lava, top) => feet > lava && (feet >= lava + HIGH || feet >= top - .4);
// Por segundo: 1 punto si estás arriba y otro extra si eres quien está más alto
export const rate = (up, highest) => up ? (highest ? 2 : 1) : 0;

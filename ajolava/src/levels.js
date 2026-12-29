// Puntos y niveles. Cada nivel cuesta 75 puntos más que el anterior.
export const cost = level => 150 + 75 * (level - 1);
export function levelOf(xp) { let level = 1, left = Math.max(0, Math.floor(xp) || 0); while (left >= cost(level) && level < 999) { left -= cost(level); level++; } return { level, have: left, need: cost(level) }; }
export const SURVIVE = 50; // premio por aguantar toda la ronda
// Por segundo: 1 punto fuera de la lava y otro extra si eres quien está más alto
export const rate = (safe, highest) => safe ? (highest ? 2 : 1) : 0;

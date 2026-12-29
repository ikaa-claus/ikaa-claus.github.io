// Puntos y niveles. Cada nivel cuesta 75 puntos más que el anterior.
export const cost = level => 150 + 75 * (level - 1);
export function levelOf(xp) { let level = 1, left = Math.max(0, Math.floor(xp) || 0); while (left >= cost(level) && level < 999) { left -= cost(level); level++; } return { level, have: left, need: cost(level) }; }
export const SURVIVE = 50; // premio por terminar la ronda en la cima
export const RATE = 2; // puntos por segundo en la cima
// Solo dan puntos hasta arriba: con los pies en la cima del mapa y fuera de la lava
export const isUp = (feet, lava, top) => feet > lava && feet >= top - .4;

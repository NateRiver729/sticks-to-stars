// v0.90: river ice. Still or slow water freezes once the air stays below 0 °C; the ice then thickens with the
// square root of the cold it has felt, Stefan's law: h = α·√FDD, where FDD is the sum of degrees below zero
// over the days (freezing degree-days) and α is about 1.7–2.7 cm per √(°C·day) for river ice under some snow
// (Michel, Ice Mechanics, 1978; USACE EM 1110-2-1612, Ice Engineering, 2002). It melts from warm days at
// roughly 0.5 cm per °C·day. Water wheels stop well before the river is solid: frazil and anchor ice clog
// the race and the wheel freezes to its trough. Ice about 10 cm thick carries a person on foot, 20 cm a
// horse and sledge, 30 cm a loaded cart (Gold, Canadian Journal of Civil Engineering 1971; the winter roads
// of the Russian north and Canada).
export const ICE = {
  /** Stefan coefficient, cm per √(°C·day) */
  alpha: 2.2,
  /** melt, cm per °C·day above zero */
  melt: 0.5,
  /** wheels stop at this much ice, cm */
  wheelStop: 4,
  /** safe on foot, with a sledge, with a cart, cm */
  foot: 10, sledge: 20, cart: 30,
};
/** Step the river ice by one stretch of time: thickens with the frost, thins with the thaw. Returns cm. */
export function stepIce(cm: number, meanC: number, days: number) {
  if (meanC < 0) {
    const fdd = (cm / ICE.alpha) ** 2 + -meanC * days;
    return ICE.alpha * Math.sqrt(fdd);
  }
  return Math.max(0, cm - ICE.melt * meanC * days);
}
/** what the ice will carry */
export function iceBears(cm: number) {
  return cm >= ICE.cart ? "a loaded cart" : cm >= ICE.sledge ? "a horse and sledge" : cm >= ICE.foot ? "a person on foot" : cm > 0.5 ? "nothing: too thin to walk on" : "";
}

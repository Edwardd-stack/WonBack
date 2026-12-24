/** Rounds to a whole won. `toFixed` removes floating point noise first, so 0.5 always rounds up. */
export const toWon = (amount: number): number => Math.round(Number(amount.toFixed(4)));

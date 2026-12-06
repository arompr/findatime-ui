/** The API accepts 4 to 8 digits; the UI only offers 4 for now. */
export const PIN_LENGTH = 4;

export function isValidPin(pin: string): boolean {
  return new RegExp(`^[0-9]{${PIN_LENGTH}}$`).test(pin);
}

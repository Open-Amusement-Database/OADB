export function isNoDerivatives(identifier: string) {
  return /(?:^|[^A-Z])ND(?:[^A-Z]|$)|NODERIV/i.test(identifier);
}

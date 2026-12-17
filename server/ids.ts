import { randomInt } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function newCertificateId(year = new Date().getUTCFullYear()): string {
  let suffix = "";
  for (let index = 0; index < 5; index += 1) suffix += ALPHABET[randomInt(ALPHABET.length)];
  return `AIB-${year}-${suffix}`;
}

export function isCertificateId(id: string): boolean {
  return /^AIB-\d{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/.test(id);
}

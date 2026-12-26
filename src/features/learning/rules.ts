/** A video counts as watched once this share of it has played. */
export const WATCHED_RATIO = 0.9;
export const DEFAULT_PASS_SCORE = 70;

export const isWatched = (positionSec: number, durationSec: number) =>
  durationSec > 0 && positionSec >= durationSec * WATCHED_RATIO;

export const percent = (done: number, total: number) => (total === 0 ? 0 : Math.floor((done / total) * 100));

/** Score from 0 to 100. A missing or unknown answer counts as wrong. */
export const scoreQuiz = (correct: number[], answers: (number | null)[]) =>
  percent(correct.filter((right, i) => answers[i] === right).length, correct.length);

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O or 1/I
export const CODE_LENGTH = 10;

export function certificateCode(random: (max: number) => number) {
  return Array.from({ length: CODE_LENGTH }, () => ALPHABET[random(ALPHABET.length)]).join("");
}

/** Accepts a code typed in lower case or with spaces and dashes. */
export function readCertificateCode(input: string) {
  const code = input.toUpperCase().replace(/[\s-]/g, "");
  return code.length === CODE_LENGTH && [...code].every((c) => ALPHABET.includes(c)) ? code : null;
}

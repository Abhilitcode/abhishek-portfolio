/** Spacing of the KYC gates, shared by the 3D scene and the text beside it. */
export const KYC_GAP = 5.4;
const START = -3.6;
export const kycEnd = (count: number) => (count - 1) * KYC_GAP + 4.2;
export const kycCard = (t: number, count: number) => START + (kycEnd(count) - START) * t;
/** Index of the gate the card is in, or count once it has cleared them all. */
export function kycStep(t: number, count: number) {
  const x = kycCard(t, count);
  if (x > (count - 1) * KYC_GAP + 2.4) return count;
  return Math.max(0, Math.min(count - 1, Math.round(x / KYC_GAP)));
}

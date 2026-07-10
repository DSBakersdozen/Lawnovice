export const PLATFORM_FEE_RATE = 0.2;

export function splitPlatformFee(amountPaise: number) {
  const platformFeePaise = Math.round(amountPaise * PLATFORM_FEE_RATE);

  return {
    platformFeePaise,
    lawyerNetAmountPaise: amountPaise - platformFeePaise
  };
}

/** Fallback quando o câmbio do dia ainda não carregou. */
export const USD_BRL_RATE = 5.15

export function usdToBrl(usd: number, rate = USD_BRL_RATE): number {
  return Math.round(usd * rate * 100) / 100
}

export function brlToUsd(brl: number, rate = USD_BRL_RATE): number {
  if (rate <= 0) return 0
  return Math.round((brl / rate) * 100) / 100
}

/** Prefere PTAX comercial; cai para Wise; senão taxa fixa. */
export function resolveUsdBrlRate(
  rates: { comercial?: { rate: number } | null; wise?: { rate: number } | null } | null,
): number {
  const comercial = rates?.comercial?.rate
  if (typeof comercial === 'number' && comercial > 0) return comercial
  const wise = rates?.wise?.rate
  if (typeof wise === 'number' && wise > 0) return wise
  return USD_BRL_RATE
}

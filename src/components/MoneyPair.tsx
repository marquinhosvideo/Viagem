import { formatMoney } from '../lib/format'
import { brlToUsd } from '../lib/currency'

type Props = {
  /** Valor canônico em BRL */
  amountBrl: number
  /** Empilha BRL + USD (totais) ou coloca lado a lado (listas) */
  layout?: 'stack' | 'inline'
  className?: string
  /** Taxa USD→BRL do dia; senão usa a taxa fixa de fallback. */
  usdBrlRate?: number
}

export function MoneyPair({
  amountBrl,
  layout = 'inline',
  className = '',
  usdBrlRate,
}: Props) {
  return (
    <span className={`money-pair money-pair--${layout} ${className}`.trim()}>
      <span className="money-pair__brl">{formatMoney(amountBrl, 'BRL')}</span>
      <span className="money-pair__usd">
        {formatMoney(brlToUsd(amountBrl, usdBrlRate), 'USD')}
      </span>
    </span>
  )
}

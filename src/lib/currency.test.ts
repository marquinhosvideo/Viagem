import assert from 'node:assert/strict'
import { brlToUsd, resolveUsdBrlRate, usdToBrl } from './currency.ts'

{
  assert.equal(usdToBrl(1600, 5.15), 8240)
  assert.equal(brlToUsd(8240, 5.15), 1600)
}

{
  assert.equal(
    resolveUsdBrlRate({
      comercial: { rate: 5.42 },
      wise: { rate: 5.3 },
    }),
    5.42,
  )
  assert.equal(
    resolveUsdBrlRate({
      comercial: null,
      wise: { rate: 5.3 },
    }),
    5.3,
  )
  assert.equal(resolveUsdBrlRate(null), 5.15)
}

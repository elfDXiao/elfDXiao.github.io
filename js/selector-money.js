// Shared by browser quotes and Node catalog tests. Keep the rate decimal and round only once.
// The amount is in whole yen. Each catalog supplies its own percentage and CNY precision.
function selectorCny(yen, rate, percent = 100, digits = 0) {
  const value = Number(rate)
  if (!Number.isSafeInteger(yen) || yen < 0 || !(value > 0) || !Number.isFinite(value) ||
      !Number.isSafeInteger(percent) || percent <= 0 || (digits !== 0 && digits !== 2)) return null

  const [mantissa, exponent = '0'] = String(value).split('e')
  const [whole, fraction = ''] = mantissa.split('.')
  const places = fraction.length - Number(exponent) + 2 - digits
  const amount = BigInt(yen) * BigInt(percent) * BigInt(whole + fraction)
  const divisor = 10n ** BigInt(Math.max(places, 0))
  const rounded = (amount * 10n ** BigInt(Math.max(-places, 0)) + divisor / 2n) / divisor
  return Number.isSafeInteger(Number(rounded)) ? Number(rounded) / 10 ** digits : null
}

if (typeof module !== 'undefined') module.exports = selectorCny

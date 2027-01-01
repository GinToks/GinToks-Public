/* Preview pricing model. For a live store, call this logic from a trusted
 * server with its own current product/discount configuration, not from a
 * client-provided amount. This file does not create invoices or grant access. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GinToksBuilderPricing = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const MODULE_IDS = Object.freeze(['projects', 'knowledge', 'learning', 'focus', 'freelance', 'creator']);
  const RUBLE_PER_MODULE = 190;
  const USD_CENTS_PER_MODULE = 300;
  const MIN_USD_CENTS = 500;
  function validateSelection(input) {
    if (!Array.isArray(input) || input.length > MODULE_IDS.length) throw new TypeError('Invalid module selection');
    const seen = new Set();
    for (const id of input) {
      if (typeof id !== 'string' || !MODULE_IDS.includes(id) || seen.has(id)) throw new TypeError('Invalid or duplicate module');
      seen.add(id);
    }
    return MODULE_IDS.filter(id => seen.has(id));
  }
  function quote(input) {
    const modules = validateSelection(input);
    const count = modules.length;
    const discountPercent = count >= 5 ? 15 : count >= 3 ? 10 : 0;
    const reduce = amount => Math.floor((amount * (100 - discountPercent) + 50) / 100);
    const rubSubtotal = count * RUBLE_PER_MODULE;
    const rubTotal = reduce(rubSubtotal);
    const usdSubtotalCents = count * USD_CENTS_PER_MODULE;
    const usdDiscountedCents = reduce(usdSubtotalCents);
    const usdTotalCents = count ? Math.max(MIN_USD_CENTS, usdDiscountedCents) : 0;
    return {
      modules, count, discountPercent,
      rub: { subtotal: rubSubtotal, total: rubTotal, savings: rubSubtotal - rubTotal },
      usd: { subtotalCents: usdSubtotalCents, discountedCents: usdDiscountedCents, floorAdjustmentCents: usdTotalCents - usdDiscountedCents, totalCents: usdTotalCents, savingsCents: Math.max(0, usdSubtotalCents - usdTotalCents) }
    };
  }
  return Object.freeze({ MODULE_IDS, RUBLE_PER_MODULE, USD_CENTS_PER_MODULE, MIN_USD_CENTS, validateSelection, quote });
});

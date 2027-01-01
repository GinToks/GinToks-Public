'use strict';
/* Financial cabinet intentionally has no financial reader: all ledger, vault, and
   reminder data stays inside the actual Flow workspace, not a local ID projection. */
window.GTCabinet?.register(({tr,E,A,lang,host})=>{
 host.replaceChildren(E('p',tr('Здесь намеренно нет баланса, суммы операций, названий кошельков, количества записей или статистики расходов. Финансовые записи можно просматривать только в самом Flow.','This cabinet intentionally shows no balances, transaction amounts, wallet names, transaction counts or spending statistics. Financial records can only be viewed inside Flow.'),'cab-private'));
});

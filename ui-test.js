/* =============================================================================
   현황판 화면 점검 — app.js 의 순수 함수를 브라우저 없이 검증한다.
   실행) python3 run-ui-test.py   (node 가 있으면 node ui-test.js 도 가능)
   ============================================================================= */
(function (root) {
  var K = (typeof module !== 'undefined' && module.exports) ? module.exports
        : (root && root.KISDash) ? root.KISDash : null;
  var okCount = 0, failCount = 0, fails = [];

  function eq(actual, expected, label) {
    if (actual === expected) { okCount++; return; }
    failCount++;
    fails.push(label + ' → 기대 ' + JSON.stringify(expected) + ', 실제 ' + JSON.stringify(actual));
  }
  function has(text, needle, label) {
    if (String(text).indexOf(needle) !== -1) { okCount++; return; }
    failCount++;
    fails.push(label + ' → "' + needle + '" 가 없음');
  }
  function notHas(text, needle, label) {
    if (String(text).indexOf(needle) === -1) { okCount++; return; }
    failCount++;
    fails.push(label + ' → "' + needle + '" 가 있으면 안 됨');
  }

  if (!K) {
    print('KISDash 를 찾지 못했습니다. app.js 를 먼저 불러와야 합니다.');
    if (typeof __failed !== 'undefined') { __failed = 1; }
    return;
  }

  // ── 표시 형식 ───────────────────────────────────────────────
  eq(K.fmtWon(1234567), '1,234,567원', 'fmtWon 천단위');
  eq(K.fmtWon(null), '-', 'fmtWon 값 없음');
  eq(K.fmtSignedWon(-1200), '-1,200원', 'fmtSignedWon 음수');
  eq(K.fmtSignedWon(0), '0원', 'fmtSignedWon 0');
  eq(K.fmtSignedPct(0.6432), '+0.64%', 'fmtSignedPct 양수');
  eq(K.fmtSignedPct(-0.6), '-0.60%', 'fmtSignedPct 음수');
  eq(K.fmtPct(64.56), '64.6%', 'fmtPct 소수1');
  eq(K.fmtWonShort(7000000), '700만', 'fmtWonShort');
  eq(K.fmtEokWon(10064300), '1,006만원', 'fmtEokWon');
  eq(K.toneOf(10), 'pos', 'toneOf 양수');
  eq(K.toneOf(-10), 'neg', 'toneOf 음수');
  eq(K.toneOf(0), 'flat', 'toneOf 0');
  eq(K.escapeHtml('<b>"x"</b>'), '&lt;b&gt;&quot;x&quot;&lt;/b&gt;', 'escapeHtml');
  eq(K.shortDate('2026-11-30'), '11/30', 'shortDate');

  // ── 4호 포켓 요약 ───────────────────────────────────────────
  var trend = {
    initial_capital: 10000000,
    total_eval: 10064300,
    cash_krw: 6500000,
    cash_pct: 64.6,
    profit_krw: 64300,
    return_pct: 0.64,
    positions: [
      { pocket: 'us', market: 'US', code: 'VRSN', name: 'VRSN', qty: 4, entry_date: '2026-11-30',
        entry_px: 320.2, entry_px_krw: 427000, price: 336.5, price_krw: 448800, eval_krw: 1795200,
        cost_krw: 1710800, profit_krw: 84400, profit_pct: 4.93, trail_stop_krw: 404000, peak_px: 336.5 },
      { pocket: 'kr', market: 'KR', code: '008930.KS', name: '한미사이언스', qty: 25, entry_date: '2026-11-30',
        entry_px: 58200, entry_px_krw: 58200, price: 57900, price_krw: 57900, eval_krw: 1447500,
        cost_krw: 1456200, profit_krw: -8700, profit_pct: -0.6, trail_stop_krw: 52380, peak_px: 58200 }
    ],
    pending: [{ market: 'KR', code: '005930.KS', name: '삼성전자', side: 'buy', fill_session: '2026-12-01', amount_krw: 1500000 }],
    signals: { US: { as_of: '2026-11-28', checked: 503, passed_count: 1 }, KR: { as_of: '2026-11-28', checked: 100, passed_count: 1 } },
    log: [{ at: '2026-11-28 09:10', kind: 'buy', text: '[매수 예약] VRSN' }]
  };
  var ts = K.summarizeTrend(trend);
  eq(ts.base, 10000000, 'summarizeTrend 원금');
  eq(ts.total, 10064300, 'summarizeTrend 총평가');
  eq(ts.profit, 64300, 'summarizeTrend 손익');
  eq(ts.pct, 0.64, 'summarizeTrend 수익률');
  eq(ts.cashPct, 64.6, 'summarizeTrend 현금비중');
  eq(ts.positions.length, 2, 'summarizeTrend 보유 수');
  has(ts.line, '2종목 보유', 'summarizeTrend 요약문');
  has(ts.line, '예약 1건', 'summarizeTrend 예약 표시');

  var empty = K.summarizeTrend({});
  eq(empty.base, 10000000, '빈 값 기본 원금');
  eq(empty.total, 0, '빈 값 총평가');
  eq(empty.cashPct, 100, '빈 값 현금 100%');
  has(empty.line, '전액 현금', '빈 값 안내문');

  // 화면 조각
  var usHtml = K.trendPositionHtml(trend.positions[0]);
  has(usHtml, '진입가', '보유 종목 진입가 라벨');
  has(usHtml, '추적 손절가', '보유 종목 추적손절 라벨');
  has(usHtml, '427,000원', '진입가 표시');
  has(usHtml, '448,800원', '현재가 표시');
  has(usHtml, '404,000원', '추적손절가 표시');
  has(usHtml, '$336.50', '달러 원가 표시');
  has(usHtml, '미국', '시장 배지');
  has(usHtml, 'pos', '수익 색상');
  var krHtml = K.trendPositionHtml(trend.positions[1]);
  has(krHtml, '한미사이언스', '종목 이름');
  has(krHtml, '한국', '시장 배지(한국)');
  has(krHtml, 'neg', '손실 색상');
  notHas(krHtml, '$', '한국 종목엔 달러 표시 없음');
  eq(K.marketName('US'), '미국', 'marketName US');
  eq(K.marketName('KR'), '한국', 'marketName KR');

  // ── 기존 화면 함수가 그대로 동작하는지 ──────────────────────
  eq(K.pocketLabel('1호 장기 (정적 리밸런싱)').title, '1호 장기', 'pocketLabel 제목');
  eq(K.pocketLabel('1호 장기 (정적 리밸런싱)').sub, '정적 리밸런싱', 'pocketLabel 부제');
  var hp = K.holdingProfit({ qty: 2, price_krw: 10000, avg_price_krw: 9000, eval_krw: 20000, profit_krw: 2000, profit_pct: 11.1 });
  eq(hp.profit, 2000, 'holdingProfit 손익');
  eq(hp.pct, 11.1, 'holdingProfit 수익률');
  var etf = K.summarizeEtf({ account: { total_eval_krw: 9988030, cash_krw: 1127718, principal_krw: 10000000 }, holdings: [{ qty: 3 }], orders: [] });
  eq(etf.total, 9988030, 'summarizeEtf 총평가');
  eq(etf.profit, -11970, 'summarizeEtf 손익');
  has(etf.line, '1종목 보유', 'summarizeEtf 보유 수');
  var paper = K.summarizePaper({ initial_capital: 10000000, total_eval: 10000000, cash: 10000000, held_coins: [] });
  eq(paper.profit, 0, 'summarizePaper 손익');
  has(paper.line, '전액 현금', 'summarizePaper 안내문');
  var band = K.summarizeBand({ initial_capital: 10000000, total_eval: 10015000, coin_pct: 50.02, target_coin_pct: 50, band_pct: 5, rebalance_count: 1, in_band: true, held_coins: ['BTC'] });
  eq(band.profit, 15000, 'summarizeBand 손익');
  eq(band.low, 45, 'summarizeBand 밴드 아래');
  eq(band.high, 55, 'summarizeBand 밴드 위');
  has(band.line, '밴드(45~55%) 안', 'summarizeBand 밴드 안내');
  has(band.line, '리밸런싱 1회', 'summarizeBand 리밸런싱 횟수');
  var bandOut = K.summarizeBand({ initial_capital: 10000000, total_eval: 10000000, coin_pct: 60, in_band: false, held_coins: [] });
  has(bandOut.line, '밴드 이탈', 'summarizeBand 이탈 표시');
  has(bandOut.line, '현금 대기', 'summarizeBand 현금 대기');
  eq(K.marketShort('US'), '미', 'marketShort US');
  eq(K.marketShort('KR'), '한', 'marketShort KR');
  var sb = K.summarizeBithumb({ total_eval: 9000000, krw: 1000, coins: [{ qty: 10, avg: 100, price: 120, eval: 1200 }] });
  eq(sb.profit, 200, 'summarizeBithumb 손익');
  eq(K.killSwitchValue({ KIS_KILL_SWITCH: 'true' }, true), 'true', 'killSwitchValue');
  eq(K.killSwitchValue({}, false), null, 'killSwitchValue 읽기 불가');

  // ── 결과 ───────────────────────────────────────────────────
  var total = okCount + failCount;
  if (failCount === 0) {
    print('ui-test: ' + okCount + '/' + total + ' 통과');
  } else {
    print('ui-test: ' + okCount + '/' + total + ' 통과, ' + failCount + ' 실패');
    for (var i = 0; i < fails.length; i++) print('  ✗ ' + fails[i]);
  }
  if (typeof __failed !== 'undefined') { __failed = failCount > 0 ? 1 : 0; }
})(typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this));

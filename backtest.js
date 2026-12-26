// Technical Chart (Weekly K-Line + MA + RSI) & Mechanical Backtest Engine
// Uses real 2020-2026 weekly OHLCV + dividends from data/history.json

let HISTORY_DATA = null;
let btStockCode = "2501";
let btRangeYears = 0; // 0 = all (2020-2026), 3 = last 3y, 2 = last 2y
let blendRatioPct = 70; // 70% 00631L + 30% construction strategy
let blendAnnualRebal = true;
let benchUseLog = false;

const BT_STATE = {
  entryPosMax: 25,     // 52-week range position <= 25%
  entryRsiMax: 45,     // Weekly RSI(14) <= 45
  takeProfitPct: 22,   // Take profit at +22%
  useRsiExit: true,    // Also exit if RSI >= 72 and gain >= 10%
  useScaleIn: true,    // Scale-in 2nd tranche if price drops -8% from 1st entry
  includeDiv: true,    // Include real cash dividends during holding
  useStopLoss: false   // Optional -25% stop loss
};

const BT_PRESETS = {
  classic: {
    entryPosMax: 25,
    entryRsiMax: 45,
    takeProfitPct: 22,
    useRsiExit: true,
    useScaleIn: true,
    includeDiv: true,
    useStopLoss: false
  },
  conservative: {
    entryPosMax: 15,
    entryRsiMax: 40,
    takeProfitPct: 20,
    useRsiExit: false,
    useScaleIn: true,
    includeDiv: true,
    useStopLoss: false
  },
  bigWave: {
    entryPosMax: 30,
    entryRsiMax: 48,
    takeProfitPct: 35,
    useRsiExit: true,
    useScaleIn: true,
    includeDiv: true,
    useStopLoss: false
  }
};

// Technical Indicators (No lookahead bias)
function computeIndicators(bars) {
  const n = bars.length;
  const ma10 = new Array(n).fill(null);
  const ma30 = new Array(n).fill(null);
  const rsi14 = new Array(n).fill(null);
  const pos52 = new Array(n).fill(null);
  const low52 = new Array(n).fill(null);
  const high52 = new Array(n).fill(null);

  // SMA 10 & 30
  for (let i = 0; i < n; i++) {
    if (i >= 9) {
      let s = 0;
      for (let j = i - 9; j <= i; j++) s += bars[j].c;
      ma10[i] = s / 10;
    }
    if (i >= 29) {
      let s = 0;
      for (let j = i - 29; j <= i; j++) s += bars[j].c;
      ma30[i] = s / 30;
    }
    // 52-week rolling high/low (starting from 26 weeks so 2020 H2 is usable)
    const lookback = Math.min(i + 1, 52);
    if (lookback >= 20) {
      let lo = Infinity;
      let hi = -Infinity;
      for (let j = i - lookback + 1; j <= i; j++) {
        if (bars[j].l < lo) lo = bars[j].l;
        if (bars[j].h > hi) hi = bars[j].h;
      }
      low52[i] = lo;
      high52[i] = hi;
      pos52[i] = hi > lo ? ((bars[i].c - lo) / (hi - lo)) * 100 : 50;
    }
  }

  // Wilder's RSI(14)
  let avgGain = 0;
  let avgLoss = 0;
  for (let i = 1; i < n; i++) {
    const diff = bars[i].c - bars[i - 1].c;
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    if (i <= 14) {
      avgGain += gain;
      avgLoss += loss;
      if (i === 14) {
        avgGain /= 14;
        avgLoss /= 14;
        rsi14[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
      }
    } else {
      avgGain = (avgGain * 13 + gain) / 14;
      avgLoss = (avgLoss * 13 + loss) / 14;
      rsi14[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
    }
  }

  return { ma10, ma30, rsi14, pos52, low52, high52 };
}

// Mechanical Backtest Engine (100% causal, bar-by-bar)
function runBacktest(stockHistory, params) {
  const bars = stockHistory.bars;
  const dividends = stockHistory.dividends || [];
  const ind = computeIndicators(bars);

  // Map dividend dates to bar indices (first bar with d >= div.date)
  const divByBar = new Map();
  dividends.forEach((dv) => {
    const idx = bars.findIndex((b) => b.d >= dv.date);
    if (idx !== -1) {
      divByBar.set(idx, (divByBar.get(idx) || 0) + dv.amount);
    }
  });

  let cash = 100000; // Initial capital: 100,000 TWD (scaled for % math)
  const initialCash = cash;
  let shares = 0;
  let inPosition = false;
  let scaledIn = false;
  let avgCost = 0;
  let firstEntryPrice = 0;
  let entryIdx = -1;
  let entryDate = "";
  let tradeDivReceived = 0;
  let investedCapital = 0;

  const trades = [];
  const signals = []; // { idx, type: 'BUY'|'ADD'|'SELL', price, label }
  const equityCurve = [];

  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    const rsi = ind.rsi14[i];
    const p52 = ind.pos52[i];

    // Credit cash dividends if holding shares on ex-div bar
    if (inPosition && params.includeDiv && divByBar.has(i)) {
      const divAmt = divByBar.get(i) * shares;
      cash += divAmt;
      tradeDivReceived += divAmt;
    }

    if (!inPosition) {
      // Entry check (strictly causal)
      if (rsi !== null && p52 !== null) {
        const condPos = p52 <= params.entryPosMax;
        const condRsi = rsi <= params.entryRsiMax;
        if (condPos && condRsi) {
          const allocRatio = params.useScaleIn ? 0.5 : 1.0;
          const spend = cash * allocRatio;
          shares = spend / b.c;
          cash -= spend;
          investedCapital = spend;
          avgCost = b.c;
          firstEntryPrice = b.c;
          inPosition = true;
          scaledIn = false;
          entryIdx = i;
          entryDate = b.d;
          tradeDivReceived = 0;
          signals.push({
            idx: i,
            type: "BUY",
            price: b.c,
            label: `買進 ${b.c}`
          });
        }
      }
    } else {
      // Optional 2nd tranche scale-in if drops -8% from 1st entry
      if (params.useScaleIn && !scaledIn && b.c <= firstEntryPrice * 0.92 && cash > 100) {
        const spend = cash;
        const addShares = spend / b.c;
        const totalCost = shares * avgCost + spend;
        shares += addShares;
        avgCost = totalCost / shares;
        cash -= spend;
        investedCapital += spend;
        scaledIn = true;
        signals.push({
          idx: i,
          type: "ADD",
          price: b.c,
          label: `加碼 ${b.c}`
        });
      }

      // Check exit conditions (at least 1 week after entry)
      if (i > entryIdx) {
        const priceReturnPct = ((b.c - avgCost) / avgCost) * 100;
        const hitTP = priceReturnPct >= params.takeProfitPct;
        const hitRsiExit = params.useRsiExit && rsi !== null && rsi >= 72 && priceReturnPct >= 10;
        const hitSL = params.useStopLoss && priceReturnPct <= -25;

        if (hitTP || hitRsiExit || hitSL) {
          const proceeds = shares * b.c;
          cash += proceeds;
          const totalReturnPct = ((proceeds + tradeDivReceived - investedCapital) / investedCapital) * 100;
          const reason = hitTP
            ? `達停利 +${params.takeProfitPct}%`
            : hitRsiExit
            ? "RSI 過熱鎖利"
            : "觸及停損 -25%";

          trades.push({
            entryDate,
            exitDate: b.d,
            avgCost,
            exitPrice: b.c,
            scaledIn,
            divPerShare: tradeDivReceived / shares,
            returnPct: totalReturnPct,
            weeks: i - entryIdx,
            reason,
            open: false
          });

          signals.push({
            idx: i,
            type: "SELL",
            price: b.c,
            label: `賣出 ${b.c} (${totalReturnPct >= 0 ? "+" : ""}${totalReturnPct.toFixed(1)}%)`
          });

          shares = 0;
          inPosition = false;
          scaledIn = false;
          avgCost = 0;
          investedCapital = 0;
          tradeDivReceived = 0;
        }
      }
    }

    const eq = cash + shares * b.c;
    equityCurve.push(eq);
  }

  // Record open position if still holding at last bar
  const lastBar = bars[bars.length - 1];
  if (inPosition && shares > 0) {
    const marketVal = shares * lastBar.c;
    const totalReturnPct = ((marketVal + tradeDivReceived - investedCapital) / investedCapital) * 100;
    trades.push({
      entryDate,
      exitDate: "持倉中",
      avgCost,
      exitPrice: lastBar.c,
      scaledIn,
      divPerShare: tradeDivReceived / shares,
      returnPct: totalReturnPct,
      weeks: bars.length - 1 - entryIdx,
      reason: "尚未達停利・續抱領息",
      open: true
    });
  }

  // Compute summary metrics
  const finalEquity = equityCurve[equityCurve.length - 1];
  const totalReturnPct = ((finalEquity - initialCash) / initialCash) * 100;
  const years = Math.max(1, bars.length / 52);
  const cagrPct = (Math.pow(finalEquity / initialCash, 1 / years) - 1) * 100;

  let peak = equityCurve[0];
  let maxDD = 0;
  equityCurve.forEach((eq) => {
    if (eq > peak) peak = eq;
    const dd = ((eq - peak) / peak) * 100;
    if (dd < maxDD) maxDD = dd;
  });

  const closedTrades = trades.filter((t) => !t.open);
  const wins = closedTrades.filter((t) => t.returnPct > 0).length;
  const winRate = closedTrades.length > 0 ? (wins / closedTrades.length) * 100 : null;
  const avgWeeks =
    closedTrades.length > 0
      ? closedTrades.reduce((a, t) => a + t.weeks, 0) / closedTrades.length
      : null;

  // Buy & Hold comparison (with dividends if includeDiv)
  const bhShares = initialCash / bars[0].c;
  const bhDivTotal = params.includeDiv
    ? dividends.reduce((acc, d) => acc + d.amount * bhShares, 0)
    : 0;
  const bhReturnPct = ((bhShares * lastBar.c + bhDivTotal - initialCash) / initialCash) * 100;

  // Current live signal status (latest bar)
  const lastIdx = bars.length - 1;
  const curPos52 = ind.pos52[lastIdx];
  const curRsi = ind.rsi14[lastIdx];
  let liveSignal = "WAIT";
  if (curPos52 <= params.entryPosMax && curRsi <= params.entryRsiMax) {
    liveSignal = "BUY";
  } else if (curPos52 <= params.entryPosMax + 12 && curRsi <= params.entryRsiMax + 8) {
    liveSignal = "WATCH";
  }

  return {
    bars,
    ind,
    trades,
    signals,
    equityCurve,
    totalReturnPct,
    cagrPct,
    maxDD,
    winRate,
    closedCount: closedTrades.length,
    openHolding: inPosition,
    avgWeeks,
    bhReturnPct,
    liveSignal,
    curPrice: lastBar.c,
    curDate: lastBar.d,
    curPos52,
    curRsi
  };
}

// Render All-7 Live Mechanical Signal Scanner Table
function renderScannerTable() {
  const tbody = document.getElementById("scannerTbody");
  if (!HISTORY_DATA || !tbody) return;

  const rows = STOCKS.map((s) => {
    const res = runBacktest(HISTORY_DATA.stocks[s.code], BT_STATE);
    return { s, res };
  });

  tbody.innerHTML = rows
    .map(({ s, res }) => {
      const sigBadge =
        res.liveSignal === "BUY"
          ? `<span class="sig-badge sig-buy">🟢 符合機械買點</span>`
          : res.liveSignal === "WATCH"
          ? `<span class="sig-badge sig-watch">🟡 接近觀察區</span>`
          : `<span class="sig-badge sig-wait">⚪ 等待拉回</span>`;

      const retClass = res.totalReturnPct >= 0 ? "good" : "warn";
      const winText = res.winRate !== null ? `${res.winRate.toFixed(0)}% (${res.closedCount}筆)` : "—";

      return `
        <tr class="scanner-row ${s.code === btStockCode ? "active-row" : ""}" data-code="${s.code}">
          <td><strong>${s.code} ${s.name}</strong></td>
          <td>${res.curPrice.toFixed(2)}</td>
          <td>${res.curPos52.toFixed(0)}%</td>
          <td>${res.curRsi.toFixed(1)}</td>
          <td>${sigBadge}</td>
          <td class="${retClass}"><strong>${res.totalReturnPct >= 0 ? "+" : ""}${res.totalReturnPct.toFixed(1)}%</strong></td>
          <td>${winText}</td>
          <td style="color:var(--red);">${res.maxDD.toFixed(1)}%</td>
        </tr>`;
    })
    .join("");

  tbody.querySelectorAll(".scanner-row").forEach((tr) => {
    tr.addEventListener("click", () => {
      btStockCode = tr.dataset.code;
      renderAllBacktestViews();
    });
  });
}

// Render Interactive Technical Candlestick Chart + RSI Subchart
function renderTechChart(res) {
  const s = STOCKS.find((x) => x.code === btStockCode);
  const titleEl = document.getElementById("techChartTitle");
  titleEl.textContent = `${s.code} ${s.name}｜週 K 技術線圖與機械化買賣點（最新：${res.curDate} 收 ${res.curPrice} 元）`;

  const totalBars = res.bars.length;
  const startIdx = btRangeYears === 0 ? 0 : Math.max(0, totalBars - btRangeYears * 52);
  const sliceBars = res.bars.slice(startIdx);
  const n = sliceBars.length;

  const width = 960;
  const mainH = 310;
  const rsiTop = 342;
  const rsiH = 95;
  const height = 462;
  const pad = { top: 24, right: 56, left: 16 };
  const plotW = width - pad.left - pad.right;

  // Price min/max in visible range
  let minP = Infinity;
  let maxP = -Infinity;
  for (let i = startIdx; i < totalBars; i++) {
    const b = res.bars[i];
    if (b.l < minP) minP = b.l;
    if (b.h > maxP) maxP = b.h;
  }
  const pPad = (maxP - minP) * 0.08;
  minP = Math.max(0, minP - pPad);
  maxP = maxP + pPad;

  const xScale = (localIdx) => pad.left + ((localIdx + 0.5) / n) * plotW;
  const yPrice = (p) => pad.top + ((maxP - p) / (maxP - minP)) * (mainH - pad.top);
  const yRsi = (r) => rsiTop + ((100 - r) / 100) * rsiH;

  // Price grid lines (right axis)
  let gridSvg = "";
  for (let k = 0; k <= 4; k++) {
    const p = minP + ((maxP - minP) * k) / 4;
    const y = yPrice(p);
    gridSvg += `
      <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="#1f2d47" stroke-dasharray="3,4" />
      <text x="${width - pad.right + 6}" y="${y + 4}" fill="#94a3b8" font-size="10.5">${p.toFixed(1)}</text>`;
  }

  // Dynamic 52-week entry threshold band (where pos52 <= entryPosMax)
  let bandUpperPts = [];
  let bandLowerPts = [];
  for (let i = startIdx; i < totalBars; i++) {
    const lo = res.ind.low52[i];
    const hi = res.ind.high52[i];
    if (lo !== null && hi !== null) {
      const thresh = lo + ((hi - lo) * BT_STATE.entryPosMax) / 100;
      const x = xScale(i - startIdx);
      bandUpperPts.push(`${x.toFixed(1)},${yPrice(thresh).toFixed(1)}`);
      bandLowerPts.unshift(`${x.toFixed(1)},${yPrice(lo).toFixed(1)}`);
    }
  }
  const entryBandSvg =
    bandUpperPts.length > 2
      ? `<polygon points="${bandUpperPts.concat(bandLowerPts).join(" ")}" fill="rgba(34, 197, 94, 0.12)" />`
      : "";

  // Year vertical markers
  let yearLabelsSvg = "";
  let prevYear = "";
  for (let i = startIdx; i < totalBars; i++) {
    const yr = res.bars[i].d.slice(0, 4);
    if (yr !== prevYear) {
      const x = xScale(i - startIdx);
      yearLabelsSvg += `
        <line x1="${x}" y1="${pad.top}" x2="${x}" y2="${rsiTop + rsiH}" stroke="#1e293b" />
        <text x="${x + 4}" y="${height - 8}" fill="#94a3b8" font-size="11" font-weight="700">${yr}</text>`;
      prevYear = yr;
    }
  }

  // Candlesticks (Taiwan convention: Red = Up, Green = Down)
  const candleW = Math.max(1.4, Math.min(7, (plotW / n) * 0.68));
  let candlesSvg = "";
  for (let i = startIdx; i < totalBars; i++) {
    const b = res.bars[i];
    const x = xScale(i - startIdx);
    const isUp = b.c >= b.o;
    const color = isUp ? "#ef4444" : "#22c55e";
    const yH = yPrice(b.h);
    const yL = yPrice(b.l);
    const yO = yPrice(b.o);
    const yC = yPrice(b.c);
    const bodyTop = Math.min(yO, yC);
    const bodyH = Math.max(1.2, Math.abs(yC - yO));

    candlesSvg += `
      <line x1="${x.toFixed(1)}" y1="${yH.toFixed(1)}" x2="${x.toFixed(1)}" y2="${yL.toFixed(1)}" stroke="${color}" stroke-width="1" opacity="0.85" />
      <rect x="${(x - candleW / 2).toFixed(1)}" y="${bodyTop.toFixed(1)}" width="${candleW.toFixed(1)}" height="${bodyH.toFixed(1)}" fill="${color}" />`;
  }

  // MA10 & MA30 lines
  const buildPolyline = (arr, color) => {
    const pts = [];
    for (let i = startIdx; i < totalBars; i++) {
      if (arr[i] !== null) {
        pts.push(`${xScale(i - startIdx).toFixed(1)},${yPrice(arr[i]).toFixed(1)}`);
      }
    }
    return pts.length > 1
      ? `<polyline fill="none" stroke="${color}" stroke-width="1.5" points="${pts.join(" ")}" opacity="0.9" />`
      : "";
  };
  const ma10Svg = buildPolyline(res.ind.ma10, "#fbbf24");
  const ma30Svg = buildPolyline(res.ind.ma30, "#38bdf8");

  // Signals on chart
  const sigSvg = res.signals
    .filter((sg) => sg.idx >= startIdx)
    .map((sg) => {
      const x = xScale(sg.idx - startIdx);
      const b = res.bars[sg.idx];
      if (sg.type === "BUY" || sg.type === "ADD") {
        const y = yPrice(b.l) + 12;
        const fill = sg.type === "BUY" ? "#22c55e" : "#38bdf8";
        const tag = sg.type === "BUY" ? "B" : "+";
        return `
          <g>
            <polygon points="${x},${y - 9} ${x - 6},${y + 2} ${x + 6},${y + 2}" fill="${fill}" />
            <text x="${x}" y="${y + 13}" text-anchor="middle" fill="${fill}" font-size="9.5" font-weight="800">${tag}</text>
          </g>`;
      } else {
        const y = yPrice(b.h) - 12;
        return `
          <g>
            <polygon points="${x},${y + 9} ${x - 6},${y - 2} ${x + 6},${y - 2}" fill="#f59e0b" />
            <text x="${x}" y="${y - 6}" text-anchor="middle" fill="#f59e0b" font-size="9.5" font-weight="800">S</text>
          </g>`;
      }
    })
    .join("");

  // RSI Subchart
  const rsiPts = [];
  for (let i = startIdx; i < totalBars; i++) {
    if (res.ind.rsi14[i] !== null) {
      rsiPts.push(`${xScale(i - startIdx).toFixed(1)},${yRsi(res.ind.rsi14[i]).toFixed(1)}`);
    }
  }
  const yRsiEntry = yRsi(BT_STATE.entryRsiMax);
  const yRsiOver = yRsi(72);

  const rsiSvg = `
    <rect x="${pad.left}" y="${rsiTop}" width="${plotW}" height="${rsiH}" fill="rgba(11,17,32,0.5)" stroke="#24324d" />
    <line x1="${pad.left}" y1="${yRsiEntry}" x2="${width - pad.right}" y2="${yRsiEntry}" stroke="#22c55e" stroke-dasharray="4,3" opacity="0.7" />
    <text x="${width - pad.right + 6}" y="${yRsiEntry + 3}" fill="#4ade80" font-size="10">RSI ${BT_STATE.entryRsiMax}</text>
    <line x1="${pad.left}" y1="${yRsiOver}" x2="${width - pad.right}" y2="${yRsiOver}" stroke="#f59e0b" stroke-dasharray="4,3" opacity="0.6" />
    <text x="${width - pad.right + 6}" y="${yRsiOver + 3}" fill="#fbbf24" font-size="10">RSI 72</text>
    <text x="${pad.left + 6}" y="${rsiTop + 14}" fill="#94a3b8" font-size="10.5" font-weight="700">週 RSI(14)</text>
    <polyline fill="none" stroke="#c084fc" stroke-width="1.6" points="${rsiPts.join(" ")}" />`;

  const container = document.getElementById("techChartContainer");
  container.innerHTML = `
    <svg id="techSvg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${s.name}週K技術線圖">
      ${yearLabelsSvg}
      ${gridSvg}
      ${entryBandSvg}
      ${candlesSvg}
      ${ma10Svg}
      ${ma30Svg}
      ${sigSvg}
      ${rsiSvg}
      <line id="crosshairX" x1="0" y1="${pad.top}" x2="0" y2="${rsiTop + rsiH}" stroke="#94a3b8" stroke-dasharray="3,3" opacity="0" />
      <rect id="hoverOverlay" x="${pad.left}" y="${pad.top}" width="${plotW}" height="${rsiTop + rsiH - pad.top}" fill="transparent" style="cursor:crosshair;" />
    </svg>`;

  // Crosshair & Hover Tooltip
  const svgEl = document.getElementById("techSvg");
  const overlay = document.getElementById("hoverOverlay");
  const crosshair = document.getElementById("crosshairX");
  const tooltip = document.getElementById("techTooltip");
  const wrap = container.closest(".tech-chart-box");

  const sigByIdx = new Map();
  res.signals.forEach((sg) => sigByIdx.set(sg.idx, sg));

  overlay.addEventListener("mousemove", (e) => {
    const svgRect = svgEl.getBoundingClientRect();
    const relX = ((e.clientX - svgRect.left) / svgRect.width) * width;
    const localIdx = Math.max(0, Math.min(n - 1, Math.floor(((relX - pad.left) / plotW) * n)));
    const absIdx = startIdx + localIdx;
    const b = res.bars[absIdx];
    const x = xScale(localIdx);

    crosshair.setAttribute("x1", x);
    crosshair.setAttribute("x2", x);
    crosshair.setAttribute("opacity", "0.75");

    const ma10v = res.ind.ma10[absIdx] !== null ? res.ind.ma10[absIdx].toFixed(2) : "—";
    const ma30v = res.ind.ma30[absIdx] !== null ? res.ind.ma30[absIdx].toFixed(2) : "—";
    const rsiv = res.ind.rsi14[absIdx] !== null ? res.ind.rsi14[absIdx].toFixed(1) : "—";
    const posv = res.ind.pos52[absIdx] !== null ? `${res.ind.pos52[absIdx].toFixed(0)}%` : "—";
    const sg = sigByIdx.get(absIdx);

    const wrapRect = wrap.getBoundingClientRect();
    tooltip.hidden = false;
    tooltip.innerHTML = `
      <strong>${s.code} ${s.name}｜${b.d}</strong><br/>
      開 ${b.o} / 高 ${b.h} / 低 ${b.l} / 收 <strong>${b.c}</strong><br/>
      10週均：${ma10v} ｜ 30週均：${ma30v}<br/>
      週 RSI(14)：<strong>${rsiv}</strong> ｜ 52週位階：<strong>${posv}</strong>
      ${sg ? `<br/><span style="color:#4ade80;font-weight:800;">⚡ 訊號：${sg.label}</span>` : ""}`;

    const tipX = e.clientX - wrapRect.left + 14;
    tooltip.style.left = `${Math.min(wrapRect.width - 235, Math.max(12, tipX))}px`;
    tooltip.style.top = `${Math.max(14, e.clientY - wrapRect.top - 95)}px`;
  });

  overlay.addEventListener("mouseleave", () => {
    crosshair.setAttribute("opacity", "0");
    tooltip.hidden = true;
  });
}

// Render Backtest KPIs & Trade Log
function renderBacktestSummary(res) {
  const s = STOCKS.find((x) => x.code === btStockCode);
  const winStr = res.winRate !== null ? `${res.winRate.toFixed(0)}%` : "尚無已平倉";
  const avgWStr = res.avgWeeks !== null ? `${res.avgWeeks.toFixed(1)} 週` : "—";

  const metricsEl = document.getElementById("btMetricsGrid");
  metricsEl.innerHTML = `
    <div class="bt-kpi">
      <div class="k-lbl">機械策略總報酬（${BT_STATE.includeDiv ? "含息" : "不含息"}）</div>
      <div class="k-val" style="color:${res.totalReturnPct >= 0 ? "var(--green)" : "var(--red)"}">
        ${res.totalReturnPct >= 0 ? "+" : ""}${res.totalReturnPct.toFixed(1)}%
      </div>
      <div class="k-sub">年化 CAGR：${res.cagrPct >= 0 ? "+" : ""}${res.cagrPct.toFixed(1)}%</div>
    </div>
    <div class="bt-kpi">
      <div class="k-lbl">對照：買進持有 (Buy & Hold)</div>
      <div class="k-val" style="color:var(--accent)">${res.bhReturnPct >= 0 ? "+" : ""}${res.bhReturnPct.toFixed(1)}%</div>
      <div class="k-sub">2020 年初抱到 2026 年底</div>
    </div>
    <div class="bt-kpi">
      <div class="k-lbl">已平倉勝率 / 交易次數</div>
      <div class="k-val" style="color:var(--green)">${winStr}</div>
      <div class="k-sub">完成 ${res.closedCount} 筆${res.openHolding ? " ＋ 1 筆持倉中" : ""}</div>
    </div>
    <div class="bt-kpi">
      <div class="k-lbl">最大回撤 (Max DD)</div>
      <div class="k-val" style="color:var(--red)">${res.maxDD.toFixed(1)}%</div>
      <div class="k-sub">平均每筆持有 ${avgWStr}</div>
    </div>`;

  // Trade Log Table
  const tbody = document.getElementById("btTradesTbody");
  if (!res.trades.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:16px;">目前條件太嚴格，${s.name} 在 2020–2026 間未觸發交易，可適度放寬「52週位階」或「週 RSI」門檻。</td></tr>`;
    return;
  }

  tbody.innerHTML = res.trades
    .map((t, idx) => {
      const cls = t.returnPct >= 0 ? "good" : "warn";
      return `
        <tr>
          <td>#${idx + 1}</td>
          <td>${t.entryDate}${t.scaledIn ? ' <span class="mini-tag">有加碼</span>' : ""}</td>
          <td>${t.avgCost.toFixed(2)} 元</td>
          <td>${t.exitDate}</td>
          <td>${t.exitPrice.toFixed(2)} 元</td>
          <td>+${t.divPerShare.toFixed(2)} 元</td>
          <td class="${cls}"><strong>${t.returnPct >= 0 ? "+" : ""}${t.returnPct.toFixed(1)}%</strong> <span style="color:var(--text-muted);font-size:0.76rem;">(${t.weeks}週・${t.reason})</span></td>
        </tr>`;
    })
    .join("");
}

function computeCurveStats(curve) {
  const start = curve[0];
  const end = curve[curve.length - 1];
  const totalRet = ((end - start) / start) * 100;
  const years = Math.max(1, curve.length / 52);
  const cagr = (Math.pow(end / start, 1 / years) - 1) * 100;
  let peak = curve[0];
  let maxDD = 0;
  for (let i = 0; i < curve.length; i++) {
    if (curve[i] > peak) peak = curve[i];
    const dd = ((curve[i] - peak) / peak) * 100;
    if (dd < maxDD) maxDD = dd;
  }
  return { totalRet, cagr, maxDD, finalWan: (end / start) * 100 };
}

function renderBenchmarkComparison(stockRes) {
  if (!HISTORY_DATA || !HISTORY_DATA.benchmarks || !HISTORY_DATA.benchmarks["00631L"]) return;
  const s = STOCKS.find((x) => x.code === btStockCode);
  const bBars = HISTORY_DATA.benchmarks["00631L"].bars;

  // Align by date
  const bMap = new Map(bBars.map((b) => [b.d, b.c]));
  const alignedDates = [];
  const stockEq = [];
  const benchEq = [];

  const firstBenchClose = bBars[0].c;
  for (let i = 0; i < stockRes.bars.length; i++) {
    const d = stockRes.bars[i].d;
    const bc = bMap.get(d);
    if (bc !== undefined) {
      alignedDates.push(d);
      // Normalize both to 100 (100萬)
      stockEq.push((stockRes.equityCurve[i] / stockRes.equityCurve[0]) * 100);
      benchEq.push((bc / firstBenchClose) * 100);
    }
  }

  // Build blended portfolio (w = blendRatioPct/100 in 00631L, 1-w in construction strategy)
  const wBench = blendRatioPct / 100;
  const wStock = 1 - wBench;
  const blendEq = [];
  let partBench = 100 * wBench;
  let partStock = 100 * wStock;
  blendEq.push(100);

  for (let i = 1; i < alignedDates.length; i++) {
    partBench *= benchEq[i] / benchEq[i - 1];
    partStock *= stockEq[i] / stockEq[i - 1];
    const total = partBench + partStock;
    // Annual rebalance at year boundary if enabled
    if (blendAnnualRebal && alignedDates[i].slice(0, 4) !== alignedDates[i - 1].slice(0, 4)) {
      partBench = total * wBench;
      partStock = total * wStock;
    }
    blendEq.push(total);
  }

  const stBench = computeCurveStats(benchEq);
  const stBlend = computeCurveStats(blendEq);
  const stStock = computeCurveStats(stockEq);

  document.getElementById("benchCards").innerHTML = `
    <div class="bench-card p-purple">
      <div class="b-title">🟣 00631L 正二（100% 買進持有）</div>
      <div class="b-main" style="color:#c084fc">+${stBench.totalRet.toFixed(1)}%</div>
      <div class="b-sub">
        100萬 → <strong>${stBench.finalWan.toFixed(1)} 萬</strong>（年化 +${stBench.cagr.toFixed(1)}%）<br/>
        最大回撤：<strong style="color:var(--red)">${stBench.maxDD.toFixed(1)}%</strong>（曾腰斬）
      </div>
    </div>
    <div class="bench-card p-blue">
      <div class="b-title">🔵 混搭（${blendRatioPct}% 正二 + ${100 - blendRatioPct}% ${s.name}機械）</div>
      <div class="b-main" style="color:#38bdf8">+${stBlend.totalRet.toFixed(1)}%</div>
      <div class="b-sub">
        100萬 → <strong>${stBlend.finalWan.toFixed(1)} 萬</strong>（年化 +${stBlend.cagr.toFixed(1)}%）<br/>
        最大回撤：<strong style="color:var(--amber)">${stBlend.maxDD.toFixed(1)}%</strong>${blendAnnualRebal ? "（含年底再平衡）" : "（無再平衡）"}
      </div>
    </div>
    <div class="bench-card p-green">
      <div class="b-title">🟢 ${s.code} ${s.name}（100% 機械波段含息）</div>
      <div class="b-main" style="color:#22c55e">${stStock.totalRet >= 0 ? "+" : ""}${stStock.totalRet.toFixed(1)}%</div>
      <div class="b-sub">
        100萬 → <strong>${stStock.finalWan.toFixed(1)} 萬</strong>（年化 ${stStock.cagr >= 0 ? "+" : ""}${stStock.cagr.toFixed(1)}%）<br/>
        最大回撤：<strong style="color:var(--green)">${stStock.maxDD.toFixed(1)}%</strong>（低波動防禦）
      </div>
    </div>`;

  // Render SVG Equity Curve
  const width = 940;
  const height = 270;
  const pad = { top: 20, right: 66, bottom: 32, left: 16 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const allVals = benchEq.concat(blendEq, stockEq);
  const rawMin = Math.min(...allVals) * 0.92;
  const rawMax = Math.max(...allVals) * 1.05;

  const yMap = (v) => {
    if (benchUseLog) {
      const lMin = Math.log10(Math.max(10, rawMin));
      const lMax = Math.log10(Math.max(11, rawMax));
      return pad.top + ((lMax - Math.log10(Math.max(10, v))) / (lMax - lMin)) * plotH;
    }
    return pad.top + ((rawMax - v) / (rawMax - rawMin)) * plotH;
  };
  const xMap = (idx) => pad.left + (idx / (alignedDates.length - 1)) * plotW;

  // Grid lines
  let gridSvg = "";
  const ticks = 4;
  for (let k = 0; k <= ticks; k++) {
    let val;
    if (benchUseLog) {
      const lMin = Math.log10(Math.max(10, rawMin));
      const lMax = Math.log10(Math.max(11, rawMax));
      val = Math.pow(10, lMin + ((lMax - lMin) * k) / ticks);
    } else {
      val = rawMin + ((rawMax - rawMin) * k) / ticks;
    }
    const y = yMap(val);
    gridSvg += `
      <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="#1f2d47" stroke-dasharray="3,4" />
      <text x="${width - pad.right + 6}" y="${y + 4}" fill="#94a3b8" font-size="10.5">${val.toFixed(0)}萬</text>`;
  }

  // Year markers
  let yrSvg = "";
  let lastYr = "";
  for (let i = 0; i < alignedDates.length; i++) {
    const yr = alignedDates[i].slice(0, 4);
    if (yr !== lastYr) {
      const x = xMap(i);
      yrSvg += `
        <line x1="${x}" y1="${pad.top}" x2="${x}" y2="${height - pad.bottom}" stroke="#1e293b" />
        <text x="${x + 4}" y="${height - 10}" fill="#94a3b8" font-size="10.5" font-weight="700">${yr}</text>`;
      lastYr = yr;
    }
  }

  const toPts = (arr) => arr.map((v, i) => `${xMap(i).toFixed(1)},${yMap(v).toFixed(1)}`).join(" ");
  const base100Y = yMap(100);

  const container = document.getElementById("benchChartContainer");
  container.innerHTML = `
    <svg id="benchSvg" viewBox="0 0 ${width} ${height}" role="img" aria-label="淨值曲線對比圖">
      ${yrSvg}
      ${gridSvg}
      <line x1="${pad.left}" y1="${base100Y}" x2="${width - pad.right}" y2="${base100Y}" stroke="#64748b" stroke-dasharray="5,4" opacity="0.6" />
      <polyline fill="none" stroke="#c084fc" stroke-width="2.1" points="${toPts(benchEq)}" />
      <polyline fill="none" stroke="#38bdf8" stroke-width="2.2" points="${toPts(blendEq)}" />
      <polyline fill="none" stroke="#22c55e" stroke-width="2.1" points="${toPts(stockEq)}" />
      <line id="benchCrossX" x1="0" y1="${pad.top}" x2="0" y2="${height - pad.bottom}" stroke="#94a3b8" stroke-dasharray="3,3" opacity="0" />
      <rect id="benchOverlay" x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="transparent" style="cursor:crosshair;" />
    </svg>`;

  const svgEl = document.getElementById("benchSvg");
  const overlay = document.getElementById("benchOverlay");
  const crossX = document.getElementById("benchCrossX");
  const tooltip = document.getElementById("benchTooltip");
  const box = container.closest(".bench-chart-box");

  overlay.addEventListener("mousemove", (e) => {
    const r = svgEl.getBoundingClientRect();
    const relX = ((e.clientX - r.left) / r.width) * width;
    const idx = Math.max(0, Math.min(alignedDates.length - 1, Math.round(((relX - pad.left) / plotW) * (alignedDates.length - 1))));
    const x = xMap(idx);
    crossX.setAttribute("x1", x);
    crossX.setAttribute("x2", x);
    crossX.setAttribute("opacity", "0.75");

    const boxR = box.getBoundingClientRect();
    tooltip.hidden = false;
    tooltip.innerHTML = `
      <strong>${alignedDates[idx]}（初始 100 萬）</strong><br/>
      <span style="color:#c084fc">● 00631L 正二：<strong>${benchEq[idx].toFixed(1)} 萬</strong></span><br/>
      <span style="color:#38bdf8">● 混搭組合：<strong>${blendEq[idx].toFixed(1)} 萬</strong></span><br/>
      <span style="color:#22c55e">● ${s.name}機械：<strong>${stockEq[idx].toFixed(1)} 萬</strong></span>`;
    tooltip.style.left = `${Math.min(boxR.width - 210, Math.max(12, e.clientX - boxR.left + 14))}px`;
    tooltip.style.top = `${Math.max(12, e.clientY - boxR.top - 84)}px`;
  });

  overlay.addEventListener("mouseleave", () => {
    crossX.setAttribute("opacity", "0");
    tooltip.hidden = true;
  });
}

function renderAllBacktestViews() {
  if (!HISTORY_DATA) return;
  // Sync stock selector dropdown
  const sel = document.getElementById("btStockSelect");
  if (sel && sel.value !== btStockCode) sel.value = btStockCode;

  renderScannerTable();
  const res = runBacktest(HISTORY_DATA.stocks[btStockCode], BT_STATE);
  renderTechChart(res);
  renderBacktestSummary(res);
  renderBenchmarkComparison(res);
}

function syncControlsFromState() {
  document.getElementById("btEntryPos").value = BT_STATE.entryPosMax;
  document.getElementById("btEntryPosVal").textContent = `≤ ${BT_STATE.entryPosMax}%`;
  document.getElementById("btEntryRsi").value = BT_STATE.entryRsiMax;
  document.getElementById("btEntryRsiVal").textContent = `≤ ${BT_STATE.entryRsiMax}`;
  document.getElementById("btTakeProfit").value = BT_STATE.takeProfitPct;
  document.getElementById("btTakeProfitVal").textContent = `+${BT_STATE.takeProfitPct}%`;
  document.getElementById("btUseRsiExit").checked = BT_STATE.useRsiExit;
  document.getElementById("btUseScaleIn").checked = BT_STATE.useScaleIn;
  document.getElementById("btIncludeDiv").checked = BT_STATE.includeDiv;
  document.getElementById("btUseStopLoss").checked = BT_STATE.useStopLoss;
}

async function initBacktestModule() {
  const sel = document.getElementById("btStockSelect");
  sel.innerHTML = STOCKS.map((s) => `<option value="${s.code}">${s.code} ${s.name}</option>`).join("");
  sel.addEventListener("change", (e) => {
    btStockCode = e.target.value;
    renderAllBacktestViews();
  });

  // Range buttons
  document.getElementById("btRangeBtns").addEventListener("click", (e) => {
    if (!e.target.dataset.years) return;
    document.querySelectorAll("#btRangeBtns .pill").forEach((p) => p.classList.remove("active"));
    e.target.classList.add("active");
    btRangeYears = Number(e.target.dataset.years);
    renderAllBacktestViews();
  });

  // Preset buttons
  document.getElementById("btPresets").addEventListener("click", (e) => {
    const key = e.target.dataset.preset;
    if (!key || !BT_PRESETS[key]) return;
    document.querySelectorAll("#btPresets .pill").forEach((p) => p.classList.remove("active"));
    e.target.classList.add("active");
    Object.assign(BT_STATE, BT_PRESETS[key]);
    syncControlsFromState();
    renderAllBacktestViews();
  });

  // Sliders & Checkboxes
  document.getElementById("btEntryPos").addEventListener("input", (e) => {
    BT_STATE.entryPosMax = Number(e.target.value);
    document.getElementById("btEntryPosVal").textContent = `≤ ${BT_STATE.entryPosMax}%`;
    renderAllBacktestViews();
  });
  document.getElementById("btEntryRsi").addEventListener("input", (e) => {
    BT_STATE.entryRsiMax = Number(e.target.value);
    document.getElementById("btEntryRsiVal").textContent = `≤ ${BT_STATE.entryRsiMax}`;
    renderAllBacktestViews();
  });
  document.getElementById("btTakeProfit").addEventListener("input", (e) => {
    BT_STATE.takeProfitPct = Number(e.target.value);
    document.getElementById("btTakeProfitVal").textContent = `+${BT_STATE.takeProfitPct}%`;
    renderAllBacktestViews();
  });
  document.getElementById("btUseRsiExit").addEventListener("change", (e) => {
    BT_STATE.useRsiExit = e.target.checked;
    renderAllBacktestViews();
  });
  document.getElementById("btUseScaleIn").addEventListener("change", (e) => {
    BT_STATE.useScaleIn = e.target.checked;
    renderAllBacktestViews();
  });
  document.getElementById("btIncludeDiv").addEventListener("change", (e) => {
    BT_STATE.includeDiv = e.target.checked;
    renderAllBacktestViews();
  });
  document.getElementById("btUseStopLoss").addEventListener("change", (e) => {
    BT_STATE.useStopLoss = e.target.checked;
    renderAllBacktestViews();
  });

  // Benchmark blend controls
  document.getElementById("blendRatio").addEventListener("input", (e) => {
    blendRatioPct = Number(e.target.value);
    document.getElementById("blendRatioVal").textContent = `${blendRatioPct}% 正二 + ${100 - blendRatioPct}% 營建`;
    renderAllBacktestViews();
  });
  document.getElementById("blendRebal").addEventListener("change", (e) => {
    blendAnnualRebal = e.target.checked;
    renderAllBacktestViews();
  });
  document.getElementById("benchLogScale").addEventListener("change", (e) => {
    benchUseLog = e.target.checked;
    renderAllBacktestViews();
  });

  syncControlsFromState();

  try {
    const resp = await fetch("data/history.json");
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    HISTORY_DATA = await resp.json();
    renderAllBacktestViews();
  } catch (err) {
    document.getElementById("techChartContainer").innerHTML =
      `<p style="color:var(--amber);padding:20px;">無法載入歷史週 K 數據（${err.message}）。若為本機直接開啟 file://，請透過 GitHub Pages 或本機伺服器 <code>python3 -m http.server</code> 檢視。</p>`;
  }
}

initBacktestModule();

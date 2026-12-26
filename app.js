const STOCKS = [
  {
    code: "2501",
    name: "國建",
    tag: "國泰集團・防禦首選",
    capital: 115.96,
    price: 22.55,
    nav: 29.89,
    pb: 0.75,
    divYield: 5.5,
    cashDiv: 1.20,
    contractLiab: 153.75,
    contractRatio: 133,
    floorLow: 14.5,
    floorHigh: 19.8,
    safetyReason: "國泰金控集團核心建商，股本逾 115 億元、財務體質極穩，且 2026 Q3 合約負債高達 153.75 億元（佔股本 133%），長線完工能見度高。",
    riskNote: "股性相對溫吞，平時波動較慢，適合喜歡『破淨值（P/B < 1）安心抱』的穩健型投資人。",
    history: [
      { year: 2020, low: 15.10, high: 22.40 },
      { year: 2021, low: 18.50, high: 22.70 },
      { year: 2022, low: 14.45, high: 19.35 },
      { year: 2023, low: 14.75, high: 18.25 },
      { year: 2024, low: 15.20, high: 36.90 },
      { year: 2025, low: 16.10, high: 23.30 },
      { year: 2026, low: 19.80, high: 28.40 }
    ]
  },
  {
    code: "2520",
    name: "冠德",
    tag: "捷運共構・商場現金流",
    capital: 57.5,
    price: 30.75,
    nav: 41.19,
    pb: 0.75,
    divYield: 5.1,
    cashDiv: 1.62,
    contractLiab: 46.66,
    contractRatio: 81,
    floorLow: 23.6,
    floorHigh: 31.5,
    safetyReason: "雙北捷運聯開與公辦都更大廠，旗下擁有根基營造與環球購物中心（Global Mall），即使房市冷卻仍有營造與商場穩定現金流護體。",
    riskNote: "公辦都更與聯開案完工時程較受行政審核影響，偶有跨年遞延認列情況。",
    history: [
      { year: 2020, low: 26.20, high: 42.90 },
      { year: 2021, low: 31.50, high: 44.60 },
      { year: 2022, low: 23.55, high: 39.20 },
      { year: 2023, low: 28.05, high: 40.00 },
      { year: 2024, low: 37.70, high: 68.60 },
      { year: 2025, low: 31.75, high: 59.60 },
      { year: 2026, low: 28.50, high: 39.60 }
    ]
  },
  {
    code: "5534",
    name: "長虹",
    tag: "雙北老牌・高毛利績優",
    capital: 31.53,
    price: 63.50,
    nav: 68.73,
    pb: 0.92,
    divYield: 7.2,
    cashDiv: 5.06,
    contractLiab: 37.60,
    contractRatio: 119,
    floorLow: 60.9,
    floorHigh: 73.3,
    safetyReason: "雙北廠辦與住宅雙棲老牌建商，毛利率與獲利能力長期名列前茅；2026 年股價回到 P/B < 1 且逼近近 7 年鐵板區間下緣。",
    riskNote: "單一年度入帳案量起伏較明顯，需追蹤法說會確認未來 2 年廠辦銷售與交屋進度。",
    history: [
      { year: 2020, low: 61.60, high: 91.80 },
      { year: 2021, low: 71.00, high: 85.80 },
      { year: 2022, low: 69.20, high: 79.00 },
      { year: 2023, low: 71.20, high: 82.70 },
      { year: 2024, low: 75.00, high: 150.50 },
      { year: 2025, low: 73.30, high: 111.50 },
      { year: 2026, low: 60.90, high: 87.80 }
    ]
  },
  {
    code: "5522",
    name: "遠雄",
    tag: "全台推案・高息權值",
    capital: 78.16,
    price: 65.00,
    nav: 62.74,
    pb: 1.04,
    divYield: 8.8,
    cashDiv: 5.50,
    contractLiab: 120.20,
    contractRatio: 154,
    floorLow: 48.5,
    floorHigh: 55.5,
    safetyReason: "大型全國性建商，股本逾 78 億，2026 Q3 合約負債達 120.2 億元（佔股本 154%），配息大方、殖利率長期具吸引力。",
    riskNote: "近年高檔在 83～98 元區間，若在 55 元以下接近淨值附近承接，勝率與下檔保護更佳。",
    history: [
      { year: 2020, low: 38.40, high: 56.30 },
      { year: 2021, low: 48.50, high: 61.80 },
      { year: 2022, low: 51.00, high: 62.00 },
      { year: 2023, low: 53.00, high: 61.00 },
      { year: 2024, low: 54.90, high: 98.70 },
      { year: 2025, low: 52.90, high: 83.10 },
      { year: 2026, low: 55.50, high: 83.90 }
    ]
  },
  {
    code: "2542",
    name: "興富發",
    tag: "台灣推案王・超高殖利率",
    capital: 205.0,
    price: 38.50,
    nav: 24.85,
    pb: 1.55,
    divYield: 10.4,
    cashDiv: 4.00,
    contractLiab: 16.13,
    contractRatio: 8,
    floorLow: 33.0,
    floorHigh: 39.0,
    safetyReason: "台股推案規模最大、成交流動性最佳的營建龍頭之一。近 7 年股價幾乎每次跌到 33～38 元都有強勁低接買盤，且配息政策極度積極。",
    riskNote: "高槓桿與高股利配發模式，負債比相對同業高，且流動合約負債隨交屋週期劇烈波動；適合嚴守 33～38 元低檔區間分批操作。",
    history: [
      { year: 2020, low: 32.85, high: 47.50 },
      { year: 2021, low: 40.40, high: 49.80 },
      { year: 2022, low: 37.80, high: 50.90 },
      { year: 2023, low: 39.00, high: 44.35 },
      { year: 2024, low: 38.30, high: 67.30 },
      { year: 2025, low: 35.60, high: 47.40 },
      { year: 2026, low: 33.70, high: 49.00 }
    ]
  },
  {
    code: "2548",
    name: "華固",
    tag: "營建模範生・法人最愛",
    capital: 33.0,
    price: 117.50,
    nav: 63.06,
    pb: 1.86,
    divYield: 7.2,
    cashDiv: 8.50,
    contractLiab: 73.98,
    contractRatio: 224,
    floorLow: 84.0,
    floorHigh: 94.5,
    safetyReason: "公認的台股營建資優生，商辦＋高端住宅雙引擎，2026 Q3 合約負債 73.98 億元（佔股本高達 224%），配息極度穩定。",
    riskNote: "因基本面優異，市場給予較高 P/B 估值（常態 1.4～1.9 倍）；追高較容易套牢，等回測 85～95 元鐵板帶再接最舒服。",
    history: [
      { year: 2020, low: 74.60, high: 99.20 },
      { year: 2021, low: 84.30, high: 96.00 },
      { year: 2022, low: 84.80, high: 95.90 },
      { year: 2023, low: 88.00, high: 97.70 },
      { year: 2024, low: 94.50, high: 192.00 },
      { year: 2025, low: 93.50, high: 125.00 },
      { year: 2026, low: 87.50, high: 132.50 }
    ]
  },
  {
    code: "9945",
    name: "潤泰新",
    tag: "潤泰集團・深度破淨資產",
    capital: 284.4,
    price: 25.55,
    nav: 64.85,
    pb: 0.39,
    divYield: 4.3,
    cashDiv: 1.10,
    contractLiab: 57.66,
    contractRatio: 20,
    floorLow: 22.9,
    floorHigh: 32.4,
    safetyReason: "股本高達 284 億的超級權值營建資產股，兼具雙北頂級建案、CITYLINK 商場與龐大轉投資，目前 P/B 僅約 0.4 倍。",
    riskNote: "獲利與淨值深受轉投資（南山人壽）金融資產評價與債市利率影響，配息受特別盈餘公積規範，股價走勢較偏向『壽險＋營建』混合體。",
    history: [
      { year: 2020, low: 30.00, high: 55.00 },
      { year: 2021, low: 38.50, high: 85.70 },
      { year: 2022, low: 39.15, high: 80.70 },
      { year: 2023, low: 32.35, high: 45.65 },
      { year: 2024, low: 33.65, high: 53.80 },
      { year: 2025, low: 28.65, high: 43.55 },
      { year: 2026, low: 22.90, high: 30.85 }
    ]
  }
];

const CYCLE_STAGES = [
  {
    title: "1. 入帳空窗期（股價谷底）",
    summary: "建案都在蓋、尚未交屋過戶，依全部完工法營收近乎掛零，財報只剩管銷費用。",
    pe: "50 倍以上 / 虧損",
    pb: "0.7 ～ 1.0 倍（便宜）",
    contract: "開始累積",
    peColor: "var(--red)",
    pbColor: "var(--green)",
    trap: "❌ 散戶看到 EPS 衰退、本益比奇高，嚇到不敢買甚至砍在阿呆股。",
    pro: "✅ 老手看『股價淨值比跌破 1 倍』＋確認明年有大案完工，開始分批撿便宜。"
  },
  {
    title: "2. 預售熱銷期（波段醞釀）",
    summary: "新案預售賣出 8 成，但房子還在蓋不能認列營收，客戶訂金全數灌進『合約負債』。",
    pe: "依然偏高（失真）",
    pb: "0.9 ～ 1.2 倍",
    contract: "創歷史新高 🔥",
    peColor: "var(--amber)",
    pbColor: "var(--accent)",
    trap: "❌ 散戶只看月營收覺得公司沒賺錢，完全忽略財報附註的隱藏大單。",
    pro: "✅ 老手盯緊『合約負債佔股本比』與使照申請進度，在完工前 3～6 個月卡位。"
  },
  {
    title: "3. 大案交屋期（獲利與股價高峰）",
    summary: "取得使用執照大量交屋，EPS 單季暴衝，新聞狂報營收年增數百%，股價已大漲一大段。",
    pe: "3 ～ 6 倍（超級低！）",
    pb: "1.6 ～ 2.5 倍（偏貴）",
    contract: "快速下降（已認列）",
    peColor: "var(--green)",
    pbColor: "var(--red)",
    trap: "❌ 散戶看到『本益比只有 4 倍、殖利率 10%』興奮追高，正好買在波段最高點。",
    pro: "✅ 老手發現合約負債耗盡、明年沒大案接棒，趁利多爆量分批獲利了結。"
  },
  {
    title: "4. 利多出盡（空窗回檔）",
    summary: "大案認列完畢、除息後缺乏新案接棒，若又遇央行打房政策，股價回檔 30%～40%。",
    pe: "從低倍數跳回高倍數",
    pb: "回測 1.0 倍附近",
    contract: "等待新案重新累積",
    peColor: "var(--amber)",
    pbColor: "var(--accent)",
    trap: "❌ 追高者領了股息卻嚴重貼息，忍痛停損在下一輪底部前夕。",
    pro: "✅ 老手耐心等待股價落回『歷年鐵板低點帶』，準備迎接下一次波段循環。"
  }
];

// Enrich stocks with computed stats
STOCKS.forEach((s) => {
  const swings = s.history.map((h) => ((h.high - h.low) / h.low) * 100);
  s.avgSwing = swings.reduce((a, b) => a + b, 0) / swings.length;
  s.minSwing = Math.min(...swings);
  s.maxSwing = Math.max(...swings);
  s.allTimeLow7Y = Math.min(...s.history.map((h) => h.low));
  s.allTimeHigh7Y = Math.max(...s.history.map((h) => h.high));
  s.distToFloorPct = ((s.price - s.floorHigh) / s.floorHigh) * 100;
  s.positionPct = Math.max(
    0,
    Math.min(100, ((s.price - s.allTimeLow7Y) / (s.allTimeHigh7Y - s.allTimeLow7Y)) * 100)
  );
  s.isNearFloor = s.price <= s.floorHigh * 1.12;
});

let activeFilter = "all";
let activeSort = "pbAsc";
let selectedCode = STOCKS[0].code;

// Render KPI Header
function renderKPIs() {
  const lowPBCount = STOCKS.filter((s) => s.pb < 1).length;
  const highYieldCount = STOCKS.filter((s) => s.divYield >= 6).length;
  const avgAllSwing = (STOCKS.reduce((sum, s) => sum + s.avgSwing, 0) / STOCKS.length).toFixed(1);

  const kpis = [
    {
      label: "精選大型主流建商",
      val: `${STOCKS.length} 檔`,
      cls: "accent",
      note: "股本 31 億～284 億，剔除小型建商風險"
    },
    {
      label: "近 7 年平均年度波段",
      val: `+${avgAllSwing}%`,
      cls: "amber",
      note: "平穩年 15%～35%，大行情年可達 50%～140%"
    },
    {
      label: "目前破淨值標的（P/B < 1）",
      val: `${lowPBCount} 檔`,
      cls: "green",
      note: "國建、冠德、長虹、潤泰新低於帳面淨值"
    },
    {
      label: "高現金殖利率（≥ 6%）",
      val: `${highYieldCount} 檔`,
      cls: "green",
      note: "興富發、遠雄、華固、長虹具高息護城河"
    }
  ];

  document.getElementById("kpiGrid").innerHTML = kpis
    .map(
      (k) => `
      <div class="kpi-card">
        <div class="kpi-label">${k.label}</div>
        <div class="kpi-value ${k.cls}">${k.val}</div>
        <div class="kpi-note">${k.note}</div>
      </div>`
    )
    .join("");
}

// Filter & Sort Stocks
function getFilteredStocks() {
  let list = [...STOCKS];
  if (activeFilter === "lowPB") list = list.filter((s) => s.pb < 1.0);
  if (activeFilter === "highYield") list = list.filter((s) => s.divYield >= 6.0);
  if (activeFilter === "highContract") list = list.filter((s) => s.contractRatio >= 100);
  if (activeFilter === "nearFloor") list = list.filter((s) => s.isNearFloor);

  if (activeSort === "pbAsc") list.sort((a, b) => a.pb - b.pb);
  if (activeSort === "yieldDesc") list.sort((a, b) => b.divYield - a.divYield);
  if (activeSort === "floorAsc") list.sort((a, b) => a.distToFloorPct - b.distToFloorPct);
  if (activeSort === "swingDesc") list.sort((a, b) => b.avgSwing - a.avgSwing);
  return list;
}

function renderStockCards() {
  const container = document.getElementById("stockCards");
  const list = getFilteredStocks();

  if (!list.length) {
    container.innerHTML = `<p style="color:var(--text-muted);padding:12px 0;">目前篩選條件無符合標的，請切換其他條件。</p>`;
    return;
  }

  container.innerHTML = list
    .map((s) => {
      const chipClass = s.isNearFloor ? "chip-green" : s.pb < 1.1 ? "chip-blue" : "chip-amber";
      const chipText = s.isNearFloor
        ? "處於鐵板低檔帶"
        : s.pb < 1.1
        ? "估值合理偏低"
        : "高於鐵板帶・等回檔";
      const pbClass = s.pb < 1 ? "good" : s.pb > 1.5 ? "warn" : "";
      const yldClass = s.divYield >= 6 ? "good" : "";

      return `
        <article class="stock-card ${s.code === selectedCode ? "selected" : ""}" data-code="${s.code}">
          <div class="card-head">
            <div class="stock-name-wrap">
              <span class="stock-code">${s.code}・股本 ${s.capital} 億</span>
              <span class="stock-name">${s.name}</span>
            </div>
            <span class="stock-tag">${s.tag}</span>
          </div>

          <div class="card-price-row">
            <div class="price-now">${s.price.toFixed(2)}<small>元</small></div>
            <span class="status-chip ${chipClass}">${chipText}</span>
          </div>

          <div class="metrics-grid">
            <div class="metric">
              <div class="metric-label">股價淨值比 (P/B)</div>
              <div class="metric-val ${pbClass}">${s.pb.toFixed(2)} 倍</div>
            </div>
            <div class="metric">
              <div class="metric-label">參考現金殖利率</div>
              <div class="metric-val ${yldClass}">${s.divYield.toFixed(1)}%</div>
            </div>
            <div class="metric">
              <div class="metric-label">合約負債 (佔股本)</div>
              <div class="metric-val">${s.contractLiab} 億 (${s.contractRatio}%)</div>
            </div>
            <div class="metric">
              <div class="metric-label">7 年平均年波段</div>
              <div class="metric-val">+${s.avgSwing.toFixed(1)}%</div>
            </div>
          </div>

          <div class="meter-wrap">
            <div class="meter-labels">
              <span>7年低 ${s.allTimeLow7Y}</span>
              <span>鐵板帶 ${s.floorLow}～${s.floorHigh}</span>
              <span>7年高 ${s.allTimeHigh7Y}</span>
            </div>
            <div class="meter-bar">
              <div class="meter-pin" style="left:${s.positionPct.toFixed(1)}%"></div>
            </div>
          </div>
        </article>`;
    })
    .join("");

  container.querySelectorAll(".stock-card").forEach((el) => {
    el.addEventListener("click", () => {
      selectStock(el.dataset.code);
      document.getElementById("chartSection").scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });
}

// Render Stock Tabs
function renderTabs() {
  const tabsEl = document.getElementById("stockTabs");
  tabsEl.innerHTML = STOCKS.map(
    (s) =>
      `<button class="tab-btn ${s.code === selectedCode ? "active" : ""}" data-code="${s.code}">${s.code} ${s.name}</button>`
  ).join("");

  tabsEl.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => selectStock(btn.dataset.code));
  });
}

function selectStock(code) {
  selectedCode = code;
  renderStockCards();
  renderTabs();
  renderSwingChart();
  renderDetailSidebar();
  if (typeof renderAllBacktestViews === "function") {
    btStockCode = code;
    renderAllBacktestViews();
  }
}

// Render SVG Range Chart
function renderSwingChart() {
  const s = STOCKS.find((item) => item.code === selectedCode);
  document.getElementById("chartStockTitle").textContent = `${s.code} ${s.name}（2020–2026 年度高低點與波段振幅）`;

  const width = 660;
  const height = 340;
  const pad = { top: 28, right: 24, bottom: 42, left: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const minVal = Math.floor(Math.min(s.allTimeLow7Y, s.floorLow) * 0.88);
  const maxVal = Math.ceil(s.allTimeHigh7Y * 1.08);

  const yScale = (val) => pad.top + ((maxVal - val) / (maxVal - minVal)) * plotH;
  const stepX = plotW / s.history.length;

  // Grid lines (5 ticks)
  let gridSvg = "";
  for (let i = 0; i <= 4; i++) {
    const v = minVal + ((maxVal - minVal) * i) / 4;
    const y = yScale(v);
    gridSvg += `
      <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="#24324d" stroke-dasharray="3,4" />
      <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" fill="#94a3b8" font-size="11">${v.toFixed(0)}</text>`;
  }

  // Floor band
  const floorTopY = yScale(s.floorHigh);
  const floorBotY = yScale(s.floorLow);
  const floorBandSvg = `
    <rect x="${pad.left}" y="${floorTopY}" width="${plotW}" height="${Math.max(4, floorBotY - floorTopY)}"
      fill="rgba(34, 197, 94, 0.16)" stroke="rgba(34, 197, 94, 0.55)" stroke-dasharray="4,3" />
    <text x="${pad.left + 6}" y="${floorTopY + 13}" fill="#4ade80" font-size="10.5" font-weight="700">鐵板低點帶 (${s.floorLow}～${s.floorHigh})</text>`;

  // Current price dashed line
  const nowY = yScale(s.price);
  const nowLineSvg = `
    <line x1="${pad.left}" y1="${nowY}" x2="${width - pad.right}" y2="${nowY}" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="6,4" />
    <rect x="${width - pad.right - 72}" y="${nowY - 11}" width="70" height="20" rx="5" fill="#f59e0b" />
    <text x="${width - pad.right - 37}" y="${nowY + 3}" text-anchor="middle" fill="#0b1120" font-size="10.5" font-weight="800">現價 ${s.price}</text>`;

  // Bars
  const barsSvg = s.history
    .map((h, idx) => {
      const cx = pad.left + stepX * idx + stepX / 2;
      const yHigh = yScale(h.high);
      const yLow = yScale(h.low);
      const barW = 28;
      const swingPct = (((h.high - h.low) / h.low) * 100).toFixed(1);
      const barColor = Number(swingPct) >= 45 ? "#38bdf8" : "#60a5fa";

      return `
        <g class="year-bar" data-year="${h.year}" data-low="${h.low}" data-high="${h.high}" data-swing="${swingPct}" style="cursor:pointer;">
          <rect x="${cx - barW / 2}" y="${yHigh}" width="${barW}" height="${Math.max(6, yLow - yHigh)}" rx="6" fill="${barColor}" opacity="0.88" />
          <text x="${cx}" y="${yHigh - 7}" text-anchor="middle" fill="#e5edf7" font-size="10.5" font-weight="700">+${swingPct}%</text>
          <text x="${cx}" y="${yLow + 14}" text-anchor="middle" fill="#94a3b8" font-size="10">${h.low}</text>
          <text x="${cx}" y="${height - 14}" text-anchor="middle" fill="#cbd5e1" font-size="11.5" font-weight="700">${h.year}</text>
        </g>`;
    })
    .join("");

  const container = document.getElementById("swingChartContainer");
  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${s.name}歷年波段圖">
      ${gridSvg}
      ${floorBandSvg}
      ${barsSvg}
      ${nowLineSvg}
    </svg>`;

  // Tooltip interactions
  const tooltip = document.getElementById("chartTooltip");
  const chartBox = container.closest(".chart-box");

  container.querySelectorAll(".year-bar").forEach((g) => {
    g.addEventListener("mousemove", (e) => {
      const rect = chartBox.getBoundingClientRect();
      tooltip.hidden = false;
      tooltip.innerHTML = `
        <strong>${s.code} ${s.name}｜${g.dataset.year} 年</strong><br/>
        最高價：<strong>${g.dataset.high} 元</strong><br/>
        最低價：<strong>${g.dataset.low} 元</strong><br/>
        波段振幅：<strong style="color:#4ade80;">+${g.dataset.swing}%</strong>`;
      tooltip.style.left = `${Math.min(rect.width - 170, Math.max(12, e.clientX - rect.left + 12))}px`;
      tooltip.style.top = `${Math.max(12, e.clientY - rect.top - 78)}px`;
    });
    g.addEventListener("mouseleave", () => {
      tooltip.hidden = true;
    });
  });
}

function renderDetailSidebar() {
  const s = STOCKS.find((item) => item.code === selectedCode);
  const distText =
    s.distToFloorPct <= 0
      ? `已落入鐵板低點帶內（低於上緣 ${Math.abs(s.distToFloorPct).toFixed(1)}%）`
      : `高於鐵板帶上緣 +${s.distToFloorPct.toFixed(1)}%`;

  document.getElementById("detailSidebar").innerHTML = `
    <div>
      <div class="stat-row"><span>近 7 年平均年度波段</span><strong style="color:var(--accent)">+${s.avgSwing.toFixed(1)}%</strong></div>
      <div class="stat-row"><span>單年最小 / 最大波段</span><strong>+${s.minSwing.toFixed(1)}% / +${s.maxSwing.toFixed(1)}%</strong></div>
      <div class="stat-row"><span>歷年鐵板低點區間</span><strong style="color:var(--green)">${s.floorLow} ～ ${s.floorHigh} 元</strong></div>
      <div class="stat-row"><span>目前價位距鐵板帶</span><strong>${distText}</strong></div>
      <div class="stat-row"><span>每股淨值 / P/B</span><strong>${s.nav} 元 / ${s.pb.toFixed(2)} 倍</strong></div>
      <div class="stat-row"><span>合約負債（2026 Q3）</span><strong>${s.contractLiab} 億（股本 ${s.contractRatio}%）</strong></div>
    </div>
    <div class="note-box">
      <strong>🛡️ 為什麼算「大又保險」？</strong>
      ${s.safetyReason}
    </div>
    <div class="note-box risk">
      <strong>⚠️ 操作留意點</strong>
      ${s.riskNote}
    </div>`;
}

// Section 3: P/E Trap Simulator
function renderCycleStage(index) {
  const st = CYCLE_STAGES[index];
  document.getElementById("cycleCard").innerHTML = `
    <h3 style="font-size:1.05rem;margin-bottom:6px;">${st.title}</h3>
    <p style="font-size:0.86rem;color:var(--text-muted);">${st.summary}</p>
    <div class="cycle-metrics">
      <div class="cycle-metric">
        <div class="lbl">歷史本益比 (P/E)</div>
        <div class="val" style="color:${st.peColor}">${st.pe}</div>
      </div>
      <div class="cycle-metric">
        <div class="lbl">股價淨值比 (P/B)</div>
        <div class="val" style="color:${st.pbColor}">${st.pb}</div>
      </div>
      <div class="cycle-metric">
        <div class="lbl">合約負債水位</div>
        <div class="val">${st.contract}</div>
      </div>
    </div>
    <div class="cycle-compare">
      <div class="compare-box trap">${st.trap}</div>
      <div class="compare-box pro">${st.pro}</div>
    </div>`;
}

// Section 4: Calculator
function initCalculator() {
  const select = document.getElementById("calcStock");
  select.innerHTML = STOCKS.map((s) => `<option value="${s.code}">${s.code} ${s.name}（現價 ${s.price}）</option>`).join("");

  const loadStockToCalc = (code) => {
    const s = STOCKS.find((x) => x.code === code);
    document.getElementById("calcPrice").value = s.price;
    document.getElementById("calcNav").value = s.nav;
    document.getElementById("calcDiv").value = s.cashDiv;
    updateCalculator();
  };

  select.addEventListener("change", (e) => loadStockToCalc(e.target.value));
  ["calcPrice", "calcNav", "calcDiv", "calcBudget", "calcTargetSwing"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateCalculator);
  });

  loadStockToCalc(STOCKS[0].code);
}

function updateCalculator() {
  const price = parseFloat(document.getElementById("calcPrice").value) || 1;
  const nav = parseFloat(document.getElementById("calcNav").value) || 1;
  const div = parseFloat(document.getElementById("calcDiv").value) || 0;
  const budgetWan = parseFloat(document.getElementById("calcBudget").value) || 10;
  const targetSwing = parseFloat(document.getElementById("calcTargetSwing").value) || 25;

  document.getElementById("calcTargetSwingVal").textContent = `${targetSwing}%`;

  const pb = price / nav;
  const yld = (div / price) * 100;
  const totalReturnPct = targetSwing + yld;
  const estProfitWan = (budgetWan * totalReturnPct) / 100;

  let safetyLabel = "高安全邊際（破淨值）";
  let safetyColor = "var(--green)";
  if (pb >= 1.0 && pb <= 1.35) {
    safetyLabel = "合理區間（留意合約負債）";
    safetyColor = "var(--accent)";
  } else if (pb > 1.35) {
    safetyLabel = "估值偏高（建議等拉回）";
    safetyColor = "var(--amber)";
  }

  // 3-tranche phased entry (30% / 30% / 40% at 0%, -8%, -15%)
  const tranches = [
    { step: "第 1 批（試單 30%）", ratio: 0.3, p: price },
    { step: "第 2 批（回測 -8% 加碼 30%）", ratio: 0.3, p: price * 0.92 },
    { step: "第 3 批（急殺 -15% 重押 40%）", ratio: 0.4, p: price * 0.85 }
  ];

  const avgCost =
    budgetWan /
    tranches.reduce((acc, t) => acc + (budgetWan * t.ratio) / t.p, 0);

  document.getElementById("calcResult").innerHTML = `
    <div class="calc-summary">
      <div class="calc-kpi">
        <div class="k-lbl">對應 P/B 淨值比</div>
        <div class="k-val" style="color:${safetyColor}">${pb.toFixed(2)} 倍</div>
        <div style="font-size:0.74rem;color:${safetyColor};margin-top:2px;">${safetyLabel}</div>
      </div>
      <div class="calc-kpi">
        <div class="k-lbl">預估現金殖利率</div>
        <div class="k-val" style="color:var(--green)">${yld.toFixed(2)}%</div>
        <div style="font-size:0.74rem;color:var(--text-muted);margin-top:2px;">年領股息約 ${(budgetWan * yld / 100).toFixed(2)} 萬</div>
      </div>
      <div class="calc-kpi">
        <div class="k-lbl">波段＋股息總潛力</div>
        <div class="k-val" style="color:var(--accent)">+${totalReturnPct.toFixed(1)}%</div>
        <div style="font-size:0.74rem;color:var(--text-muted);margin-top:2px;">預估獲利約 +${estProfitWan.toFixed(2)} 萬</div>
      </div>
    </div>

    <div>
      <h4 style="font-size:0.9rem;margin-bottom:8px;">建議 3 批向下分批佈局（總預算 ${budgetWan} 萬元）</h4>
      <table class="tranche-table">
        <thead>
          <tr>
            <th>分批策略</th>
            <th>參考掛單價</th>
            <th>投入金額</th>
            <th>約可買張數</th>
          </tr>
        </thead>
        <tbody>
          ${tranches
            .map((t) => {
              const amt = budgetWan * t.ratio;
              const lots = (amt * 10000) / (t.p * 1000);
              return `
                <tr>
                  <td>${t.step}</td>
                  <td><strong>${t.p.toFixed(2)} 元</strong></td>
                  <td>${amt.toFixed(1)} 萬</td>
                  <td>${lots.toFixed(2)} 張</td>
                </tr>`;
            })
            .join("")}
        </tbody>
      </table>
      <p style="font-size:0.8rem;color:var(--text-muted);margin-top:8px;">
        若三批全數成交，平均持倉成本可壓低至 <strong style="color:var(--green);">${avgCost.toFixed(2)} 元</strong>（對應 P/B 降至 <strong>${(avgCost / nav).toFixed(2)} 倍</strong>）。
      </p>
    </div>`;
}

// Event Wiring
document.getElementById("filterPills").addEventListener("click", (e) => {
  if (!e.target.classList.contains("pill")) return;
  document.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
  e.target.classList.add("active");
  activeFilter = e.target.dataset.filter;
  renderStockCards();
});

document.getElementById("sortSelect").addEventListener("change", (e) => {
  activeSort = e.target.value;
  renderStockCards();
});

document.getElementById("cycleSteps").addEventListener("click", (e) => {
  if (!e.target.classList.contains("cycle-btn")) return;
  document.querySelectorAll(".cycle-btn").forEach((b) => b.classList.remove("active"));
  e.target.classList.add("active");
  renderCycleStage(Number(e.target.dataset.stage));
});

// Initial Render
renderKPIs();
renderStockCards();
renderTabs();
renderSwingChart();
renderDetailSidebar();
renderCycleStage(0);
initCalculator();

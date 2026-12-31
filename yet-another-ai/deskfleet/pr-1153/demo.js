(function () {
  "use strict";

  function daysInMonth(year, month1) {
    return new Date(Date.UTC(year, month1, 0)).getUTCDate();
  }

  function prevYearMonth(year, month1) {
    return month1 === 1
      ? { year: year - 1, month1: 12 }
      : { year, month1: month1 - 1 };
  }

  function nextYearMonth(year, month1) {
    return month1 === 12
      ? { year: year + 1, month1: 1 }
      : { year, month1: month1 + 1 };
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function makeIso(y, m1, d) {
    return `${y}-${pad2(m1)}-${pad2(d)}`;
  }

  const SCENES = [
    {
      id: "dec-2026",
      year: 2026,
      month1: 12,
      startDay: 26,
      defaultCol: 5,
      calYear: 2027,
      en: "2026-12 (Dec 31)",
      zh: "2026-12 月底（今天）"
    },
    {
      id: "mar-2027",
      year: 2027,
      month1: 3,
      startDay: 26,
      defaultCol: 5,
      calYear: 2027,
      en: "2027-03 (3-day clamp)",
      zh: "2027-03 月底（连卡3天）"
    },
    {
      id: "mar-2028",
      year: 2028,
      month1: 3,
      startDay: 26,
      defaultCol: 4,
      calYear: 2028,
      en: "2028-03 (Leap year)",
      zh: "2028-03 闰年（2月有29）"
    },
    {
      id: "nov-2026",
      year: 2026,
      month1: 11,
      startDay: 1,
      defaultCol: 2,
      calYear: 2027,
      en: "2026-11-03 (PR #305)",
      zh: "2026-11-03（写测试当天）"
    }
  ];

  const I18N = {
    en: {
      docTitle: "PR #1153 Visual Demo | PR Demos",
      skip: "Skip to main content",
      title: "PR #1153 · Month-End Billing Split",
      prBtn: "PR #1153",
      wsHeading: "1. Why Split a Cross-Month 24h Pass? (10 GB/mo Quota Example)",
      wsSample: "24h Session:",
      wsSeg1: "3 GB before reset",
      wsCut: "✂ Quota Reset",
      wsSeg2: "5 GB after reset",
      wsGoodTitle: "Split into 2 Bills",
      wsGoodPill: "0 Overage ✓",
      wsGM1: "Month ① (7G used + 3G)",
      wsGM2: "Month ② (0G used + 5G)",
      wsPrior: "7G used",
      wsLimit: "10G Limit",
      wsBadTitle: "Not Split (1 Mixed Bill)",
      wsBadPill: "Wrong Billing ✗",
      wsBM1: "All lumped into Month ①",
      wsBOver1: "15 / 10 GB (+5G overage!)",
      wsBWrong1: "+5G over!",
      wsBM2: "Or all lumped into Month ②",
      wsBOver2: "8 / 10 GB (3G new quota eaten!)",
      wsBWrong2: "+3G old!",
      stageHeading: "2. Why Did the Split Test Fail on Dec 31?",
      play: "▶ Play",
      pause: "⏸ Pause",
      sliderLabel: "Slide Today:",
      hdrRow: "Calendar",
      todayTag: "Today",
      row1Title: "① Today − 1 Mo",
      row1Sub: "Saved as billing day",
      noDay: (m1, d) => `No ${m1}/${d}`,
      row2Title: "Before",
      row2Sub: "Renews on ①'s day",
      row3Title: "After #1153",
      row3Sub: "Anchor = Today + 10s",
      pillPass: "2 Bills ✓",
      pillFail: "1 Bill ✗",
      pieceA: "①",
      pieceBSplit: "② 24h",
      pieceBUnsplit: "24h (all in ②)",
      seamTag: (m1, d) => `✂ ${pad2(m1)}/${pad2(d)}`,
      zoneSpan: (mA, dA, mB, dB) =>
        `Bill ${pad2(mA)}/${pad2(dA)} → ${pad2(mB)}/${pad2(dB)}`,
      keyZ1: "Billing Month ①",
      keyZ2: "Billing Month ② (renews on anchor day-of-month, NOT the 1st!)",
      key24h: "24h Pass (splits only if seam ✂ sits inside it)",
      yearHeading: (y, n) => `3. ${y} Full-Year Map (${n} Truncated Days)`,
      calBtn2027: "2027 (7)",
      calBtn2028: "2028 Leap (6)",
      legPass: "2 Bills ✓",
      legFail: "1 Bill ✗ (day > prev mo)",
      legTarget: "Truncated -1 mo anchor",
      legArrow: "-1 mo truncation",
      monthFailTag: (n) => (n > 0 ? `×${n}` : ""),
      gitHeading: "58-Day Git Timeline",
      gitNodes: [
        { top: "10-28 · #101", label: "Future anchor blocked", boom: false },
        { top: "11-03 · #305", label: "Used -1 month detour", boom: false },
        { top: "11-30 · #725", label: "Trials allow future anchor", boom: false },
        { top: "12-31 · #1153", label: "31 → Nov 30 clamps! Fixed", boom: true }
      ],
      drawerSummary: "Code diff & table",
      codeBeforeH: "Before (#305)",
      codeAfterH: "After (#1153)",
      tableCaption: "Dates Where Subtracting 1 Month Traps the Billing Seam",
      thDate: "Date",
      thPrev: "-1 Month",
      thShifted: "Seam",
      thOld: "Before",
      thNew: "After",
      fmtShort: (m1, d) => `${pad2(m1)}/${pad2(d)}`,
      fmtMonthYear: (y, m1) => `${y}-${pad2(m1)}`
    },
    zh: {
      docTitle: "PR #1153 图形化演示 | PR Demos",
      skip: "跳转到主要内容",
      title: "PR #1153 · 月末账单切分演示",
      prBtn: "PR #1153",
      wsHeading: "1. 为什么要把跨月 24h 流量包切开？（以每月 10 GB 额度为例）",
      wsSample: "一次跨月 24h 连接：",
      wsSeg1: "刷新前用 3G",
      wsCut: "✂ 月结刷新点",
      wsSeg2: "刷新后用 5G",
      wsGoodTitle: "按分界线切成 2 笔账",
      wsGoodPill: "零超额 ✓",
      wsGM1: "上月账单 ①（已用 7G + 刷新前 3G）",
      wsGM2: "新月账单 ②（刚刷新 0G + 刷新后 5G）",
      wsPrior: "已用 7G",
      wsLimit: "10G 上限",
      wsBadTitle: "如果不切开（混成 1 笔账）",
      wsBadPill: "算错账 ✗",
      wsBM1: "若全算进上月 ① → 冤枉超额扣钱",
      wsBOver1: "15 / 10 GB (爆表 +5G!)",
      wsBWrong1: "+5G 爆表!",
      wsBM2: "若全塞进新月 ② → 吞掉新月额度",
      wsBOver2: "8 / 10 GB (白扣 3G!)",
      wsBWrong2: "+3G 旧账!",
      stageHeading: "2. 为什么 12 月 31 日这个切分测试失败了？",
      play: "▶ 播放",
      pause: "⏸ 暂停",
      sliderLabel: "拖动「今天」：",
      hdrRow: "自然日历",
      todayTag: "今天",
      row1Title: "① 减 1 个月",
      row1Sub: "写入数据库的开通日",
      noDay: (m1, d) => `无 ${m1}/${d}`,
      row2Title: "修复前",
      row2Sub: "按 ① 的几号每月结账",
      row3Title: "修复后 #1153",
      row3Sub: "直接钉在今天 +10s",
      pillPass: "2 份 ✓",
      pillFail: "仅 1 份 ✗",
      pieceA: "①",
      pieceBSplit: "② 24h",
      pieceBUnsplit: "24h 全落进 ②",
      seamTag: (m1, d) => `✂ ${m1}/${d}结账`,
      zoneSpan: (mA, dA, mB, dB) =>
        `账单月 ${mA}/${dA} → ${mB}/${dB}`,
      keyZ1: "紫色 = 上个会员账单月 ①",
      keyZ2: "蓝色 = 新会员账单月 ②（按开通日几号结账，不是1号结账！）",
      key24h: "24h 流量包（跨过 ✂ 结账分界线才会切成 2 份）",
      yearHeading: (y, n) => `3. ${y} 全年爆炸日历（${n} 天被截断）`,
      calBtn2027: "2027 平年 (7天)",
      calBtn2028: "2028 闰年 (6天)",
      legPass: "2 份 ✓",
      legFail: "爆炸 (仅 1 份 ✗)",
      legTarget: "减 1 个月截断落点",
      legArrow: "减 1 个月截断虚线",
      monthFailTag: (n) => (n > 0 ? `炸${n}天` : ""),
      gitHeading: "58 天演进时间线",
      gitNodes: [
        { top: "10-28 · #101", label: "初版不支持未来锚点", boom: false },
        { top: "11-03 · #305", label: "被迫写「减 1 个月」", boom: false },
        { top: "11-30 · #725", label: "试用期开放未来锚点", boom: false },
        { top: "12-31 · #1153", label: "31→11/30 首次撞墙！1行修好", boom: true }
      ],
      drawerSummary: "展开代码对比与日期表",
      codeBeforeH: "修复前 (#305)",
      codeAfterH: "修复后 (#1153)",
      tableCaption: "减 1 个月导致结账分界线提前的日期明细",
      thDate: "日期",
      thPrev: "减1个月落点",
      thShifted: "结账分界线",
      thOld: "修复前",
      thNew: "修复后",
      fmtShort: (m1, d) => `${m1}/${d}`,
      fmtMonthYear: (y, m1) => `${y}年${m1}月`
    }
  };

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("lang");
    if (q === "zh" || q === "en") return q;
    if (typeof navigator !== "undefined" && /^zh\b/i.test(navigator.language || "")) {
      return "zh";
    }
    return "en";
  }

  const state = {
    lang: detectInitialLang(),
    sceneId: "dec-2026",
    year: 2026,
    month1: 12,
    startDay: 26,
    colIndex: 5,
    calendarYear: 2027,
    hoveredFailIso: null,
    clampPairs: [],
    timerId: null
  };

  const slider = document.getElementById("day-slider");
  const playBtn = document.getElementById("play-btn");
  const rulerBoard = document.getElementById("ruler-board");
  const rulerFlowSvg = document.getElementById("ruler-flow-svg");
  const calendarStage = document.getElementById("calendar-stage");
  const clampSvg = document.getElementById("clamp-arrows-svg");

  function stopAutoPlay() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function toggleAutoPlay() {
    if (state.timerId !== null) {
      stopAutoPlay();
      render();
      return;
    }
    if (state.colIndex >= 5) {
      state.colIndex = 0;
      slider.value = "0";
      updateSliderProgress();
      render();
    }
    state.timerId = setInterval(() => {
      if (state.colIndex < 5) {
        state.colIndex += 1;
        slider.value = String(state.colIndex);
        updateSliderProgress();
        render();
      } else {
        stopAutoPlay();
        render();
      }
    }, 850);
    render();
  }

  function loadScene(year, month1, startDay, colIndex, sceneId, calYear) {
    stopAutoPlay();
    state.year = year;
    state.month1 = month1;
    state.startDay = startDay;
    state.colIndex = colIndex;
    state.sceneId = sceneId;
    if (calYear) state.calendarYear = calYear;
    slider.value = String(colIndex);
    updateSliderProgress();
    render();
  }

  function jumpToSpecificDate(year, month1, day) {
    const maxD = daysInMonth(year, month1);
    const startDay = Math.max(1, Math.min(day - 3, maxD - 5));
    const colIndex = day - startDay;
    loadScene(year, month1, startDay, colIndex, `cal-${year}-${month1}-${day}`, year);
  }

  function updateSliderProgress() {
    if (typeof CSS !== "undefined" && !CSS.supports("accent-color", "auto")) {
      const pct = (Number(slider.value) / 5) * 100;
      slider.style.setProperty("--progress", `${pct}%`);
    }
  }

  function renderScenePills() {
    const wrap = document.getElementById("scene-pills");
    wrap.innerHTML = "";
    for (const sc of SCENES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = state.lang === "zh" ? sc.zh : sc.en;
      btn.setAttribute("aria-pressed", String(state.sceneId === sc.id));
      btn.addEventListener("click", () => {
        loadScene(sc.year, sc.month1, sc.startDay, sc.defaultCol, sc.id, sc.calYear);
      });
      wrap.appendChild(btn);
    }
  }

  function renderGitNodes(t) {
    const ol = document.getElementById("git-nodes");
    ol.innerHTML = "";
    for (const n of t.gitNodes) {
      const li = document.createElement("li");
      li.className = "git-node" + (n.boom ? " is-boom" : "");
      const top = document.createElement("span");
      top.className = "gn-top";
      top.textContent = n.top;
      const lbl = document.createElement("span");
      lbl.className = "gn-label";
      lbl.textContent = n.label;
      li.append(top, lbl);
      ol.appendChild(li);
    }
  }

  /**
   * Draws a crisp SVG causal connector on Chart 1 when clamped:
   * Today header (e.g. 12/31) --[hits wall]--> bounces left to clamped prev-month cell (11/30)
   * --[sets monthly anchor day 30]--> drops straight down onto Row 2's stuck seam (12/30)!
   */
  function drawRulerFlowArrows() {
    if (!rulerBoard || !rulerFlowSvg) return;
    const bRect = rulerBoard.getBoundingClientRect();
    if (bRect.width === 0 || bRect.height === 0) return;
    rulerFlowSvg.setAttribute("viewBox", `0 0 ${bRect.width} ${bRect.height}`);

    const prev = prevYearMonth(state.year, state.month1);
    const prevMax = daysInMonth(prev.year, prev.month1);
    const todayDay = state.startDay + state.colIndex;
    const clampedDay = Math.min(todayDay, prevMax);
    const isClamped = todayDay > prevMax;
    const clampedCol = clampedDay - state.startDay;

    const prevCells = document.querySelectorAll("#prev-month-cells .prev-cell");
    const laneBefore = document.getElementById("lane-before");
    if (!prevCells.length || !laneBefore) {
      rulerFlowSvg.innerHTML = "";
      return;
    }
    const laneRect = laneBefore.getBoundingClientRect();
    const beforeSeamCol = Math.max(-0.2, clampedCol);
    const exactSeamX =
      laneRect.left - bRect.left + ((beforeSeamCol + 0.44) / 7) * laneRect.width + 1.5;
    const exactSeamY = laneRect.top - bRect.top + 2;

    const defs = `<defs>
      <marker id="rf-red" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--fail-border)" />
      </marker>
      <marker id="rf-green" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--pass-border)" />
      </marker>
    </defs>`;

    let svgBody = "";

    if (isClamped && clampedCol >= 0 && prevCells[state.colIndex] && prevCells[clampedCol]) {
      const wallRect = prevCells[state.colIndex].getBoundingClientRect();
      const landRect = prevCells[clampedCol].getBoundingClientRect();

      // 1) Overhead arc from hit wall cell (e.g. No 2/31) arcing above wall labels into clamped cell (2/28)
      const wx = wallRect.left - bRect.left + wallRect.width * 0.35;
      const wy = wallRect.top - bRect.top + 2;
      const lx = landRect.left - bRect.left + landRect.width * 0.65;
      const ly = landRect.top - bRect.top + 2;
      const arcTop = Math.min(wy, ly) - 11;
      svgBody += `<path d="M ${wx.toFixed(1)} ${wy.toFixed(1)} Q ${((wx + lx) / 2).toFixed(1)} ${arcTop.toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)}" fill="none" stroke="var(--fail-border)" stroke-width="2.2" stroke-dasharray="4 3" marker-end="url(#rf-red)" />`;

      // 2) Vertical drop from clamped cell straight down to exact final seam X on Row 2
      const dx1 = landRect.left - bRect.left + landRect.width * 0.44;
      const dy1 = landRect.bottom - bRect.top + 1;
      svgBody += `<path d="M ${dx1.toFixed(1)} ${dy1.toFixed(1)} L ${exactSeamX.toFixed(1)} ${exactSeamY.toFixed(1)}" fill="none" stroke="var(--fail-border)" stroke-width="2.2" stroke-dasharray="4 3" marker-end="url(#rf-red)" />`;
    } else if (!isClamped && prevCells[state.colIndex]) {
      const okRect = prevCells[state.colIndex].getBoundingClientRect();
      const dx1 = okRect.left - bRect.left + okRect.width * 0.44;
      const dy1 = okRect.bottom - bRect.top + 1;
      svgBody += `<path d="M ${dx1.toFixed(1)} ${dy1.toFixed(1)} L ${exactSeamX.toFixed(1)} ${exactSeamY.toFixed(1)}" fill="none" stroke="var(--pass-border)" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#rf-green)" />`;
    }

    rulerFlowSvg.innerHTML = defs + svgBody;
  }

  function renderFullYearCalendarAndTable(t, activeMonth1, activeDay) {
    const grid = document.getElementById("months-grid");
    grid.innerHTML = "";
    const tbody = document.getElementById("failure-table-body");
    tbody.innerHTML = "";

    const y = state.calendarYear;
    const pairs = [];
    const targetSet = new Set();

    for (let m1 = 1; m1 <= 12; m1++) {
      const curMax = daysInMonth(y, m1);
      const prev = prevYearMonth(y, m1);
      const prevMax = daysInMonth(prev.year, prev.month1);
      if (m1 > 1 && curMax > prevMax) {
        const targetIso = makeIso(y, m1 - 1, prevMax);
        targetSet.add(targetIso);
        let fanIndex = 0;
        for (let d = prevMax + 1; d <= curMax; d++) {
          pairs.push({
            srcIso: makeIso(y, m1, d),
            targetIso,
            srcMonth1: m1,
            srcDay: d,
            dstMonth1: m1 - 1,
            dstDay: prevMax,
            fanIndex
          });
          fanIndex += 1;
        }
      }
    }
    state.clampPairs = pairs;

    document.getElementById("year-heading").textContent = t.yearHeading(y, pairs.length);
    document.getElementById("cal-year-2027").textContent = t.calBtn2027;
    document.getElementById("cal-year-2028").textContent = t.calBtn2028;
    document.getElementById("cal-year-2027").setAttribute("aria-pressed", String(y === 2027));
    document.getElementById("cal-year-2028").setAttribute("aria-pressed", String(y === 2028));
    document.getElementById("leg-pass").textContent = t.legPass;
    document.getElementById("leg-fail").textContent = t.legFail;
    document.getElementById("leg-target").textContent = t.legTarget;
    document.getElementById("leg-arrow").textContent = t.legArrow;

    const failSet = new Set(pairs.map((p) => p.srcIso));

    for (let m1 = 1; m1 <= 12; m1++) {
      const curMax = daysInMonth(y, m1);
      const prev = prevYearMonth(y, m1);
      const prevMax = daysInMonth(prev.year, prev.month1);
      const failCount = Math.max(0, curMax - prevMax);

      const card = document.createElement("div");
      card.className = "month-card";

      const h3 = document.createElement("h3");
      const titleSpan = document.createElement("span");
      titleSpan.textContent = t.fmtMonthYear(y, m1);
      const countSpan = document.createElement("span");
      countSpan.className = "m-count";
      countSpan.textContent = t.monthFailTag(failCount);
      h3.append(titleSpan, countSpan);

      const daysGrid = document.createElement("div");
      daysGrid.className = "days-grid";

      for (let d = 1; d <= curMax; d++) {
        const iso = makeIso(y, m1, d);
        const isFail = failSet.has(iso);
        const isTarget = targetSet.has(iso);
        const isSelected = m1 === activeMonth1 && d === activeDay;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.date = iso;
        let cls = "cal-day " + (isFail ? "is-fail" : "is-pass");
        if (isTarget) cls += " is-clamp-target";
        if (isSelected) cls += " is-active-day";
        btn.className = cls;
        btn.textContent = String(d);
        btn.setAttribute(
          "aria-label",
          isFail
            ? `${iso} -> ${t.fmtShort(prev.month1, prevMax)}`
            : iso
        );

        btn.addEventListener("click", () => {
          jumpToSpecificDate(y, m1, d);
        });
        if (isFail) {
          btn.addEventListener("mouseenter", () => {
            state.hoveredFailIso = iso;
            drawCalendarClampArrows();
          });
          btn.addEventListener("mouseleave", () => {
            state.hoveredFailIso = null;
            drawCalendarClampArrows();
          });
        }

        daysGrid.appendChild(btn);
      }

      card.append(h3, daysGrid);
      grid.appendChild(card);

      for (let d = prevMax + 1; d <= curMax; d++) {
        const tr = document.createElement("tr");
        const th = document.createElement("th");
        th.scope = "row";
        th.textContent = makeIso(y, m1, d);
        const tdPrev = document.createElement("td");
        tdPrev.textContent = t.fmtShort(prev.month1, prevMax);
        const tdStuck = document.createElement("td");
        tdStuck.textContent = t.fmtShort(m1, prevMax);
        const tdOld = document.createElement("td");
        tdOld.textContent = t.pillFail;
        const tdNew = document.createElement("td");
        tdNew.textContent = t.pillPass;
        tr.append(th, tdPrev, tdStuck, tdOld, tdNew);
        tbody.appendChild(tr);
      }
    }

    requestAnimationFrame(() => {
      drawCalendarClampArrows();
      drawRulerFlowArrows();
    });
  }

  function drawCalendarClampArrows() {
    if (!calendarStage || !clampSvg) return;
    const stageRect = calendarStage.getBoundingClientRect();
    if (stageRect.width === 0 || stageRect.height === 0) return;

    clampSvg.setAttribute("viewBox", `0 0 ${stageRect.width} ${stageRect.height}`);

    const activeMonth1 = state.month1;
    const activeDay = state.startDay + state.colIndex;

    const defs = `<defs>
      <marker id="clamp-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--fail-border)" />
      </marker>
      <marker id="clamp-arrow-hi" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.8" markerHeight="6.8" orient="auto-start-reverse">
        <path d="M 0 1 L 9.5 5 L 0 9 z" fill="var(--fail-border)" />
      </marker>
    </defs>`;

    let paths = "";

    for (const pair of state.clampPairs) {
      const srcEl = calendarStage.querySelector(`[data-date="${pair.srcIso}"]`);
      const dstEl = calendarStage.querySelector(`[data-date="${pair.targetIso}"]`);
      if (!srcEl || !dstEl) continue;

      const sRect = srcEl.getBoundingClientRect();
      const dRect = dstEl.getBoundingClientRect();

      const sx = sRect.left - stageRect.left + sRect.width / 2;
      const sy = sRect.top - stageRect.top + sRect.height / 2;
      const tx = dRect.left - stageRect.left + dRect.width / 2;
      const ty = dRect.top - stageRect.top + dRect.height / 2;

      const isSameRow = Math.abs(sy - ty) < 55;
      const isHighlighted =
        state.hoveredFailIso === pair.srcIso ||
        (state.hoveredFailIso === null &&
          pair.srcMonth1 === activeMonth1 &&
          pair.srcDay === activeDay);

      const strokeW = isHighlighted ? 2.6 : 1.75;
      const opacity = isHighlighted ? 1 : state.hoveredFailIso ? 0.35 : 0.78;
      const dash = isHighlighted ? "6 3.5" : "4.5 3.5";
      const marker = isHighlighted ? "url(#clamp-arrow-hi)" : "url(#clamp-arrow)";

      let dPath = "";
      if (isSameRow) {
        const x1 = sx;
        const y1 = sRect.bottom - stageRect.top + 1;
        const x2 = tx + pair.fanIndex * 3;
        const y2 = dRect.bottom - stageRect.top + 2;
        const dip = Math.max(y1, y2) + 15 + pair.fanIndex * 8;
        dPath = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${dip.toFixed(1)}, ${x2.toFixed(1)} ${dip.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      } else {
        const srcCard = srcEl.closest(".month-card").getBoundingClientRect();
        const x1 = sx;
        const y1 = sRect.bottom - stageRect.top + 1;
        const yUnder = srcCard.bottom - stageRect.top + 10;
        const xGutter = -10;
        const yHall = srcCard.top - stageRect.top - 7;
        const x2 = tx;
        const y2 = dRect.bottom - stageRect.top + 2;
        const r = 8;
        dPath = [
          `M ${x1.toFixed(1)} ${y1.toFixed(1)}`,
          `L ${x1.toFixed(1)} ${(yUnder - r).toFixed(1)}`,
          `Q ${x1.toFixed(1)} ${yUnder.toFixed(1)} ${(x1 - r).toFixed(1)} ${yUnder.toFixed(1)}`,
          `L ${(xGutter + r).toFixed(1)} ${yUnder.toFixed(1)}`,
          `Q ${xGutter} ${yUnder.toFixed(1)} ${xGutter} ${(yUnder - r).toFixed(1)}`,
          `L ${xGutter} ${(yHall + r).toFixed(1)}`,
          `Q ${xGutter} ${yHall.toFixed(1)} ${(xGutter + r)} ${yHall.toFixed(1)}`,
          `L ${(x2 - r).toFixed(1)} ${yHall.toFixed(1)}`,
          `Q ${x2.toFixed(1)} ${yHall.toFixed(1)} ${x2.toFixed(1)} ${(yHall - r).toFixed(1)}`,
          `L ${x2.toFixed(1)} ${y2.toFixed(1)}`
        ].join(" ");
      }

      paths += `<path d="${dPath}" fill="none" stroke="var(--fail-border)" stroke-width="${strokeW}" stroke-dasharray="${dash}" stroke-linecap="round" opacity="${opacity}" marker-end="${marker}" />`;
    }

    clampSvg.innerHTML = defs + paths;
  }

  function render() {
    const t = I18N[state.lang];
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.title = t.docTitle;

    document.getElementById("skip-link").textContent = t.skip;
    document.getElementById("page-title").textContent = t.title;
    document.getElementById("pr-link").textContent = t.prBtn;
    document.getElementById("lang-zh").setAttribute("aria-pressed", String(state.lang === "zh"));
    document.getElementById("lang-en").setAttribute("aria-pressed", String(state.lang === "en"));

    document.getElementById("ws-heading").textContent = t.wsHeading;
    document.getElementById("ws-sample-label").textContent = t.wsSample;
    document.getElementById("ws-seg1").textContent = t.wsSeg1;
    document.getElementById("ws-cut").textContent = t.wsCut;
    document.getElementById("ws-seg2").textContent = t.wsSeg2;
    document.getElementById("ws-good-title").textContent = t.wsGoodTitle;
    document.getElementById("ws-good-pill").textContent = t.wsGoodPill;
    document.getElementById("ws-g-m1").textContent = t.wsGM1;
    document.getElementById("ws-g-m2").textContent = t.wsGM2;
    document.getElementById("ws-g-prior1").textContent = t.wsPrior;
    document.getElementById("ws-b-prior1").textContent = t.wsPrior;
    document.getElementById("ws-limit-1").textContent = t.wsLimit;
    document.getElementById("ws-limit-2").textContent = t.wsLimit;
    document.getElementById("ws-bad-title").textContent = t.wsBadTitle;
    document.getElementById("ws-bad-pill").textContent = t.wsBadPill;
    document.getElementById("ws-b-m1").textContent = t.wsBM1;
    document.getElementById("ws-b-over1").textContent = t.wsBOver1;
    document.getElementById("ws-b-wrong1").textContent = t.wsBWrong1;
    document.getElementById("ws-b-m2").textContent = t.wsBM2;
    document.getElementById("ws-b-over2").textContent = t.wsBOver2;
    document.getElementById("ws-b-wrong2").textContent = t.wsBWrong2;
    document.getElementById("stage-heading").textContent = t.stageHeading;

    playBtn.textContent = state.timerId !== null ? t.pause : t.play;
    document.getElementById("slider-label").textContent = t.sliderLabel;
    document.getElementById("hdr-row-label").textContent = t.hdrRow;
    document.getElementById("row1-title").textContent = t.row1Title;
    document.getElementById("row1-sub").textContent = t.row1Sub;
    document.getElementById("row2-title").textContent = t.row2Title;
    document.getElementById("row2-sub").textContent = t.row2Sub;
    document.getElementById("row3-title").textContent = t.row3Title;
    document.getElementById("row3-sub").textContent = t.row3Sub;
    document.getElementById("key-z1").textContent = t.keyZ1;
    document.getElementById("key-z2").textContent = t.keyZ2;
    document.getElementById("key-24h").textContent = t.key24h;
    document.getElementById("git-flow-heading").textContent = t.gitHeading;

    const curMax = daysInMonth(state.year, state.month1);
    const prev = prevYearMonth(state.year, state.month1);
    const prevMax = daysInMonth(prev.year, prev.month1);
    const next = nextYearMonth(state.year, state.month1);
    const nextMax = daysInMonth(next.year, next.month1);

    const todayDay = state.startDay + state.colIndex;
    const clampedDay = Math.min(todayDay, prevMax);
    const isClamped = todayDay > prevMax;
    const clampedCol = clampedDay - state.startDay;

    document.getElementById("today-readout").textContent = makeIso(
      state.year,
      state.month1,
      todayDay
    );

    // 1. Day headers (cols 0..5 selectable + col 6 overflow)
    const hdrWrap = document.getElementById("day-headers");
    hdrWrap.innerHTML = "";
    for (let c = 0; c < 7; c++) {
      const rawDay = state.startDay + c;
      const isOverflow = c === 6;
      const inNextMonth = rawDay > curMax;
      const dispMonth = inNextMonth ? next.month1 : state.month1;
      const dispDay = inNextMonth ? rawDay - curMax : rawDay;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "day-hdr-btn" +
        (isOverflow ? " is-overflow" : "") +
        (inNextMonth ? " is-new-year-day" : "");
      if (!isOverflow) {
        btn.setAttribute("aria-pressed", String(c === state.colIndex));
        btn.addEventListener("click", () => {
          stopAutoPlay();
          state.colIndex = c;
          slider.value = String(c);
          updateSliderProgress();
          render();
        });
      } else {
        btn.disabled = true;
      }

      const mainTxt = document.createElement("span");
      mainTxt.textContent = t.fmtShort(dispMonth, dispDay);
      const subTxt = document.createElement("span");
      subTxt.className = "day-hdr-sub";
      subTxt.textContent =
        c === state.colIndex
          ? t.todayTag
          : c === state.colIndex + 1
            ? "+24h"
            : "\u00a0";
      btn.append(mainTxt, subTxt);
      hdrWrap.appendChild(btn);
    }

    // 2. Row 1: -1 month lookup cells
    const prevWrap = document.getElementById("prev-month-cells");
    prevWrap.innerHTML = "";
    for (let c = 0; c < 7; c++) {
      const cell = document.createElement("div");
      if (c === 6) {
        cell.className = "prev-cell";
        cell.style.visibility = "hidden";
        prevWrap.appendChild(cell);
        continue;
      }
      const d = state.startDay + c;
      const existsInPrev = d <= prevMax;
      let cls = "prev-cell";
      if (!existsInPrev) cls += " is-wall";
      if (!isClamped && c === state.colIndex) cls += " is-landed-ok";
      if (isClamped && c === clampedCol) cls += " is-landed-clamped";
      if (isClamped && c === state.colIndex) cls += " is-hit-wall";
      cell.className = cls;

      const line1 = document.createElement("span");
      line1.textContent = existsInPrev
        ? t.fmtShort(prev.month1, d)
        : `✕ ${t.noDay(prev.month1, d)}`;
      cell.appendChild(line1);
      prevWrap.appendChild(cell);
    }

    // 3. Row 2 (Before): Full-width two-color billing period bands!
    // Seam sits at (clampedCol + 0.44) / 7 of the lane width.
    rulerBoard.style.setProperty("--day-col", String(state.colIndex));

    const beforeSeamCol = Math.max(-0.2, clampedCol);
    const beforeSplitPct = Math.max(0, Math.min(100, ((beforeSeamCol + 0.44) / 7) * 100));
    const beforeNextDay = Math.min(clampedDay, nextMax);

    document.getElementById("before-zone-prev").style.width = `${beforeSplitPct}%`;
    document.getElementById("before-zone-curr").style.width = `${100 - beforeSplitPct}%`;
    document.getElementById("before-zone-prev-label").textContent = t.zoneSpan(
      prev.month1,
      clampedDay,
      state.month1,
      clampedDay
    );
    document.getElementById("before-zone-curr-label").textContent = t.zoneSpan(
      state.month1,
      clampedDay,
      next.month1,
      beforeNextDay
    );

    const beforeSeam = document.getElementById("before-seam");
    beforeSeam.style.setProperty("--seam-col", String(beforeSeamCol));
    beforeSeam.className =
      "period-seam" +
      (isClamped ? "" : " is-good") +
      (beforeSeamCol >= 3 ? " seam-flip-left" : "");
    document.getElementById("before-seam-label").textContent = t.seamTag(
      state.month1,
      clampedDay
    );

    const rowBefore = document.getElementById("row-before");
    rowBefore.className = "ruler-row track-before " + (isClamped ? "is-fail" : "is-pass");
    const beforePill = document.getElementById("before-pill");
    beforePill.className = "verdict-pill " + (isClamped ? "fail" : "pass");
    beforePill.textContent = isClamped ? t.pillFail : t.pillPass;

    const beforeWin = document.getElementById("before-window");
    beforeWin.className = "pass-window " + (isClamped ? "is-unsplit-fail" : "is-split");
    document.getElementById("before-piece-a").textContent = t.pieceA;
    document.getElementById("before-piece-b").textContent = isClamped
      ? t.pieceBUnsplit
      : t.pieceBSplit;

    // 4. Row 3 (After #1153): Seam ALWAYS sits at (state.colIndex + 0.44) / 7!
    const afterSplitPct = ((state.colIndex + 0.44) / 7) * 100;
    const afterPrevDay = Math.min(todayDay, prevMax);
    const afterNextDay = Math.min(todayDay, nextMax);

    document.getElementById("after-zone-prev").style.width = `${afterSplitPct}%`;
    document.getElementById("after-zone-curr").style.width = `${100 - afterSplitPct}%`;
    document.getElementById("after-zone-prev-label").textContent = t.zoneSpan(
      prev.month1,
      afterPrevDay,
      state.month1,
      todayDay
    );
    document.getElementById("after-zone-curr-label").textContent = t.zoneSpan(
      state.month1,
      todayDay,
      next.month1,
      afterNextDay
    );

    const afterSeam = document.getElementById("after-seam");
    afterSeam.style.setProperty("--seam-col", String(state.colIndex));
    afterSeam.className =
      "period-seam is-good" + (state.colIndex >= 3 ? " seam-flip-left" : "");
    document.getElementById("after-seam-label").textContent = t.seamTag(
      state.month1,
      todayDay
    );

    document.getElementById("after-pill").textContent = t.pillPass;
    document.getElementById("after-piece-a").textContent = t.pieceA;
    document.getElementById("after-piece-b").textContent = t.pieceBSplit;

    // Drawer & Table labels
    document.getElementById("drawer-summary").textContent = t.drawerSummary;
    document.getElementById("code-before-h").textContent = t.codeBeforeH;
    document.getElementById("code-after-h").textContent = t.codeAfterH;
    document.getElementById("table-caption").textContent = t.tableCaption;
    document.getElementById("th-date").textContent = t.thDate;
    document.getElementById("th-prev").textContent = t.thPrev;
    document.getElementById("th-shifted").textContent = t.thShifted;
    document.getElementById("th-old").textContent = t.thOld;
    document.getElementById("th-new").textContent = t.thNew;

    renderScenePills();
    renderGitNodes(t);
    renderFullYearCalendarAndTable(t, state.month1, todayDay);
  }

  slider.addEventListener("input", () => {
    stopAutoPlay();
    state.colIndex = Number(slider.value);
    updateSliderProgress();
    render();
  });

  playBtn.addEventListener("click", toggleAutoPlay);

  document.getElementById("lang-zh").addEventListener("click", () => {
    state.lang = "zh";
    render();
  });

  document.getElementById("lang-en").addEventListener("click", () => {
    state.lang = "en";
    render();
  });

  document.getElementById("cal-year-2027").addEventListener("click", () => {
    state.calendarYear = 2027;
    render();
  });

  document.getElementById("cal-year-2028").addEventListener("click", () => {
    state.calendarYear = 2028;
    render();
  });

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => {
      drawCalendarClampArrows();
      drawRulerFlowArrows();
    });
    if (calendarStage) ro.observe(calendarStage);
    if (rulerBoard) ro.observe(rulerBoard);
  } else {
    window.addEventListener("resize", () => {
      drawCalendarClampArrows();
      drawRulerFlowArrows();
    });
  }

  updateSliderProgress();
  render();
})();

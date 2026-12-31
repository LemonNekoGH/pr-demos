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
      en: "Dec 2026 (Today: stuck 1 day)",
      zh: "2026年12月底（今天：卡在30号）"
    },
    {
      id: "mar-2027",
      year: 2027,
      month1: 3,
      startDay: 26,
      defaultCol: 5,
      calYear: 2027,
      en: "Mar 2027 (Stuck 3 days in a row!)",
      zh: "2027年3月底（连卡 3 天！）"
    },
    {
      id: "mar-2028",
      year: 2028,
      month1: 3,
      startDay: 26,
      defaultCol: 4,
      calYear: 2028,
      en: "Mar 2028 (Leap year: 29th passes)",
      zh: "2028闰年3月底（2月有29号）"
    },
    {
      id: "nov-2026",
      year: 2026,
      month1: 11,
      startDay: 1,
      defaultCol: 2,
      calYear: 2027,
      en: "Nov 3, 2026 (When test was written)",
      zh: "2026年11月初（刚写下测试时）"
    }
  ];

  const EN_MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  const I18N = {
    en: {
      docTitle: "PR #1153 Visual Billing Line Demo | PR Demos",
      skip: "Skip to main content",
      title: "Why Subtracting 1 Month Froze the Billing Line on Dec 31",
      subtitle:
        "Drag \"Today\" left and right: watch the 24-hour pass move forward while the old billing cutoff line hits last month's missing day and gets stuck behind.",
      prBtn: "PR #1153",
      play: "▶ Auto-Play",
      pause: "⏸ Pause",
      sliderLabel: "Drag \"Today\" across the calendar:",
      hdrRow: "Today's Date",
      todayTag: "Today",
      row1Title: "1. Look up 1 month ago",
      row1Sub: "Old test subtracted 1 month first",
      noDay: (mName, d) => `No ${mName} ${d}!`,
      clampedHere: "Clamped!",
      row2Title: "Before (#305)",
      row2Sub: "Cutoff lands on that looked-up day number",
      row3Title: "After (#1153)",
      row3Sub: "Pin cutoff directly at Today + 10s (no detour)",
      pillPass: "Split in 2 ✓",
      pillFail: "Only 1 piece ✗",
      pieceA: "M1",
      pieceBSplit: "M2 (24h)",
      pieceBUnsplit: "24h Uncut (1 bill)",
      scissorOk: "✂ Cutoff",
      scissorStuck: (d) => `✂ Stuck on ${d}!`,
      gapLabel: (days) =>
        days === 1 ? "◀ 1d behind" : `◀ Stuck ${days} days behind!`,
      summaryPass: (curLabel, prevLabel) =>
        `✅ On ${curLabel}: "${prevLabel}" exists last month, so the old cutoff lands right inside today's 24-hour pass and cuts it into 2 monthly bills — same as #1153.`,
      summaryFail: (curLabel, prevMonthName, day, clampedPrevLabel, stuckCurLabel, lagDays) =>
        `❌ On ${curLabel}: ${prevMonthName} has NO day ${day}! Subtracting 1 month hits the wall and falls back to ${clampedPrevLabel}, trapping this month's cutoff back on ${stuckCurLabel} (${lagDays} ${lagDays === 1 ? "day" : "days"} behind). Today's 24-hour pass isn't cut in two!`,
      why1Title: "1. What is the test checking?",
      why1Body:
        "When a 24-hour relay pass crosses a monthly billing boundary, usage must be split into 2 separate monthly bills (before and after the line).",
      why2Title: "2. Why did it jump back 1 month?",
      why2Body:
        "On Nov 3 (#305), the billing function rejected future dates, forcing a \"-1 month\" detour. On Nov 30 (#725), free trials unlocked future dates.",
      why3Title: "3. Why did it fail on Dec 31?",
      why3Body:
        "Nov 3 – Dec 30 never hit a shorter previous month. Dec 31 was the first day where last month (Nov, 30 days) lacked day 31, trapping the cutoff on Dec 30.",
      yearHeading: (y, n) =>
        `Full-Year ${y} Failure Calendar (${n} Red Exploding Days & Dashed -1 Month Landing Lines)`,
      yearSub:
        "Dashed curves connect every red failing date to the exact day it gets truncated to after subtracting 1 month. Click any day square to simulate it above.",
      calBtn2027: "2027 Non-Leap (7 fail days)",
      calBtn2028: "2028 Leap Year (6 fail days)",
      legPass: "Passes (no truncation)",
      legFail: "Explodes (day > prev month)",
      legTarget: "Truncated landing date (-1 mo)",
      legArrow: "Dashed line: -1 month truncation jump",
      monthFailTag: (n) => (n > 0 ? `${n} fail` : ""),
      drawerSummary: "Show Rust code diff & affected calendar dates table (optional)",
      codeBeforeH: "Before (PR #305 · Nov 3, 2026)",
      codeAfterH: "After (PR #1153 · Dec 31, 2026)",
      tableCaption: "All Calendar Dates in Selected Year Where Subtracting 1 Month Traps the Cutoff Line",
      thDate: "Test Date",
      thPrev: "Clamped Last-Month Day",
      thShifted: "Trapped Cutoff Day",
      thOld: "Before (#305)",
      thNew: "After (#1153)",
      footerLeft: "Interactive visual explanation for yet-another-ai/deskfleet#1153.",
      fmtMonthDay: (m1, d) => `${EN_MONTHS[m1 - 1]} ${d}`,
      fmtFullDate: (y, m1, d) => `${EN_MONTHS[m1 - 1]} ${d}, ${y}`,
      fmtMonthYear: (y, m1) => `${EN_MONTHS[m1 - 1]} ${y}`,
      fmtMonthOnly: (m1) => EN_MONTHS[m1 - 1]
    },
    zh: {
      docTitle: "PR #1153 图形化交互演示 | PR Demos",
      skip: "跳转到主要内容",
      title: "12月31日测试崩溃：为什么「减 1 个月」会让结账线卡死？",
      subtitle:
        "左右拖动下方滑块移动「今天」：看蓝色 24 小时流量包往右走时，旧写法的结账剪刀线是怎么撞上「上个月没有 31 号」被卡在原地落后的。",
      prBtn: "查看 PR #1153",
      play: "▶ 自动播放",
      pause: "⏸ 暂停",
      sliderLabel: "拖动滑块改变「今天是几号」：",
      hdrRow: "本月日历",
      todayTag: "今天",
      row1Title: "① 先退回上个月同号",
      row1Sub: "旧测试为了算锚点先减 1 个月",
      noDay: (mName, d) => `${mName}无${d}号`,
      clampedHere: "被迫退回这格!",
      row2Title: "修复前 (#305)",
      row2Sub: "按上月落点推回本月结账线",
      row3Title: "修复后 (#1153)",
      row3Sub: "不绕道上月，直接钉在今天+10秒",
      pillPass: "切成 2 份 ✅",
      pillFail: "没切开(仅1份) ❌",
      pieceA: "上月",
      pieceBSplit: "本月 (24h)",
      pieceBUnsplit: "24h 未切开",
      scissorOk: "✂ 结账线",
      scissorStuck: (d) => `✂ 卡在${d}号!`,
      gapLabel: (days) =>
        days === 1 ? "◀ 落后 1 天" : `◀ 结账线落后 ${days} 天，切不到！`,
      summaryPass: (curLabel, prevLabel) =>
        `✅ 今天是 ${curLabel}：上个月真的有「${prevLabel}」，没撞墙！结账剪刀线顺利落进今天的 24 小时流量包里，把它切成前后 2 份月账单。`,
      summaryFail: (curLabel, prevMonthName, day, clampedPrevLabel, stuckCurLabel, lagDays) =>
        `❌ 今天是 ${curLabel}：因为${prevMonthName}根本没有 ${day} 号，减 1 个月撞墙退回了「${clampedPrevLabel}」，导致推回本月的结账线也卡死在「${stuckCurLabel}」（落后 ${lagDays} 天）！今天的 24 小时流量包完全没被切开，测试当场报错。`,
      why1Title: "① 这个测试原本想测什么？",
      why1Body:
        "一张有效期 24 小时的流量凭证如果刚好跨过月度结账线，必须被切成「上月 + 本月」2 份账单分别统计。",
      why2Title: "② 当初为什么非要绕道「减 1 个月」？",
      why2Body:
        "11 月 3 日写测试时，旧计费函数还不支持「未来时间」，只能先减 1 个月放到过去；直到 11 月 30 日上线免费试用期才解锁未来时间。",
      why3Title: "③ 为什么潜伏 58 天到今天才爆？",
      why3Body:
        "11 月 3 日～12 月 30 日上个月都有对应日号；今天（12 月 31 日）第一次撞上「上个月（11 月）没有 31 号」，结账线被卡在 30 号。",
      yearHeading: (y, n) =>
        `全年爆炸日历（${y} 年共 ${n} 天爆炸 —— 红色虚线指向「减 1 个月」被截断落到的日期）`,
      yearSub:
        "每一条虚线箭头连接「当天爆炸日期 ⇢ 减去 1 个月后被截断落到的上月日期」；点击任意日期格即可在上方时间尺中联动演示。",
      calBtn2027: "2027 平年（共 7 天爆炸）",
      calBtn2028: "2028 闰年（2月有29号，6 天爆炸）",
      legPass: "正常通过",
      legFail: "爆炸日期（当天 > 上月天数）",
      legTarget: "减 1 个月被截断落到的日期",
      legArrow: "虚线箭头：减 1 个月截断落点",
      monthFailTag: (n) => (n > 0 ? `炸 ${n} 天` : ""),
      drawerSummary: "展开查看底层 Rust 代码对比与爆炸日期明细表（可选）",
      codeBeforeH: "修复前（PR #305 · 2026-11-03）",
      codeAfterH: "修复后（PR #1153 · 2026-12-31）",
      tableCaption: "所选年份中所有会导致「减 1 个月」结账线卡死落后的日期",
      thDate: "测试运行日期",
      thPrev: "减 1 个月截断落点",
      thShifted: "被卡住的结账线",
      thOld: "修复前 (#305)",
      thNew: "修复后 (#1153)",
      footerLeft: "yet-another-ai/deskfleet#1153 图形化交互演示（零构建纯静态页）。",
      fmtMonthDay: (m1, d) => `${m1}月${d}日`,
      fmtFullDate: (y, m1, d) => `${y}年${m1}月${d}日`,
      fmtMonthYear: (y, m1) => `${y}年 ${m1}月`,
      fmtMonthOnly: (m1) => `${m1}月`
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
    }, 900);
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
    // Pick a 6-day window [startDay .. startDay+5] inside `month1` that contains `day`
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

  /**
   * Renders all 12 months (365 / 366 day buttons) of `state.calendarYear`,
   * collects all `(srcIso -> targetIso)` month-end truncation pairs,
   * and draws dashed SVG arrows connecting each exploding date to its clamped landing date.
   */
  function renderFullYearCalendarAndTable(t, activeMonth1, activeDay) {
    const grid = document.getElementById("months-grid");
    grid.innerHTML = "";
    const tbody = document.getElementById("failure-table-body");
    tbody.innerHTML = "";

    const y = state.calendarYear;
    const pairs = [];
    const targetSet = new Set();

    // First pass: find all failing dates and their clamped previous-month landing dates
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
    document.getElementById("year-sub").textContent = t.yearSub;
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
            ? `${iso} (${t.pillFail} -> ${t.fmtMonthDay(prev.month1, prevMax)})`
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

      // Populate accessible summary table
      for (let d = prevMax + 1; d <= curMax; d++) {
        const tr = document.createElement("tr");
        const th = document.createElement("th");
        th.scope = "row";
        th.textContent = makeIso(y, m1, d);
        const tdPrev = document.createElement("td");
        tdPrev.textContent = t.fmtMonthDay(prev.month1, prevMax);
        const tdStuck = document.createElement("td");
        tdStuck.textContent = t.fmtMonthDay(m1, prevMax);
        const tdOld = document.createElement("td");
        tdOld.textContent = t.pillFail;
        const tdNew = document.createElement("td");
        tdNew.textContent = t.pillPass;
        tr.append(th, tdPrev, tdStuck, tdOld, tdNew);
        tbody.appendChild(tr);
      }
    }

    requestAnimationFrame(drawCalendarClampArrows);
  }

  function drawCalendarClampArrows() {
    if (!calendarStage || !clampSvg) return;
    const stageRect = calendarStage.getBoundingClientRect();
    if (stageRect.width === 0 || stageRect.height === 0) return;

    clampSvg.setAttribute("viewBox", `0 0 ${stageRect.width} ${stageRect.height}`);

    const activeMonth1 = state.month1;
    const activeDay = state.startDay + state.colIndex;

    let defs = `<defs>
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
        // Start at bottom edge of red failing cell, arc cleanly below both month cards,
        // and point upward into bottom edge of amber target cell!
        const x1 = sx;
        const y1 = sRect.bottom - stageRect.top + 1;
        const x2 = tx + pair.fanIndex * 3;
        const y2 = dRect.bottom - stageRect.top + 2;
        const dip = Math.max(y1, y2) + 15 + pair.fanIndex * 8;
        dPath = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${dip.toFixed(1)}, ${x2.toFixed(1)} ${dip.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      } else {
        // Cross-row jump (May 31 on Row 2 Col 1 -> Apr 30 on Row 1 Col 4):
        // Route cleanly around the left gutter and inter-row hallway so zero calendar cells are crossed!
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
    document.getElementById("page-subtitle").textContent = t.subtitle;
    document.getElementById("pr-link").textContent = t.prBtn;
    document.getElementById("lang-zh").setAttribute("aria-pressed", String(state.lang === "zh"));
    document.getElementById("lang-en").setAttribute("aria-pressed", String(state.lang === "en"));

    playBtn.textContent = state.timerId !== null ? t.pause : t.play;
    document.getElementById("slider-label").textContent = t.sliderLabel;
    document.getElementById("hdr-row-label").textContent = t.hdrRow;
    document.getElementById("row1-title").textContent = t.row1Title;
    document.getElementById("row1-sub").textContent = t.row1Sub;
    document.getElementById("row2-title").textContent = t.row2Title;
    document.getElementById("row2-sub").textContent = t.row2Sub;
    document.getElementById("row3-title").textContent = t.row3Title;
    document.getElementById("row3-sub").textContent = t.row3Sub;

    const curMax = daysInMonth(state.year, state.month1);
    const prev = prevYearMonth(state.year, state.month1);
    const prevMax = daysInMonth(prev.year, prev.month1);
    const next = nextYearMonth(state.year, state.month1);

    const todayDay = state.startDay + state.colIndex;
    const clampedDay = Math.min(todayDay, prevMax);
    const isClamped = todayDay > prevMax;
    const clampedCol = clampedDay - state.startDay;
    const lagDays = todayDay - clampedDay;

    document.getElementById("today-readout").textContent = t.fmtFullDate(
      state.year,
      state.month1,
      todayDay
    );

    // 1. Render 7 column headers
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
      btn.className = "day-hdr-btn" + (isOverflow ? " is-overflow" : "");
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
      mainTxt.textContent = t.fmtMonthDay(dispMonth, dispDay);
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

    // 2. Render Track 1: Last month lookup cells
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
      const line2 = document.createElement("span");
      line2.className = "cell-note";

      if (existsInPrev) {
        line1.textContent = t.fmtMonthDay(prev.month1, d);
        line2.textContent =
          isClamped && c === clampedCol
            ? t.clampedHere
            : !isClamped && c === state.colIndex
              ? "✓"
              : "";
      } else {
        line1.textContent = `✕ ${t.noDay(t.fmtMonthOnly(prev.month1), d)}`;
        line2.textContent = c === state.colIndex ? "💥" : "";
      }

      cell.append(line1, line2);
      prevWrap.appendChild(cell);
    }

    // 3. Position Track 2 & Track 3
    const board = document.getElementById("ruler-board");
    board.style.setProperty("--day-col", String(state.colIndex));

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

    const beforeCutoff = document.getElementById("before-cutoff");
    const effectiveBeforeCutCol = Math.max(-0.2, clampedCol);
    beforeCutoff.style.setProperty("--cut-col", String(effectiveBeforeCutCol));
    beforeCutoff.className = "cutoff-marker marker-before" + (isClamped ? " is-stuck" : "");
    document.getElementById("before-scissor-tag").textContent = isClamped
      ? t.scissorStuck(clampedDay)
      : t.scissorOk;

    const gapEl = document.getElementById("before-gap");
    if (isClamped) {
      const leftPct = ((Math.max(0, clampedCol) + 0.46) / 7) * 100;
      const rightEdgePct = ((state.colIndex + 0.12) / 7) * 100;
      gapEl.hidden = false;
      gapEl.style.left = `${leftPct}%`;
      gapEl.style.width = `${Math.max(4, rightEdgePct - leftPct)}%`;
      document.getElementById("before-gap-label").textContent = t.gapLabel(lagDays);
    } else {
      gapEl.hidden = true;
    }

    document.getElementById("after-pill").textContent = t.pillPass;
    document.getElementById("after-piece-a").textContent = t.pieceA;
    document.getElementById("after-piece-b").textContent = t.pieceBSplit;
    const afterCutoff = document.getElementById("after-cutoff");
    afterCutoff.style.setProperty("--cut-col", String(state.colIndex));
    document.getElementById("after-scissor-tag").textContent = t.scissorOk;

    const summaryEl = document.getElementById("live-summary");
    summaryEl.className = "live-summary " + (isClamped ? "is-fail" : "is-pass");
    summaryEl.textContent = isClamped
      ? t.summaryFail(
          t.fmtFullDate(state.year, state.month1, todayDay),
          t.fmtMonthOnly(prev.month1),
          todayDay,
          t.fmtMonthDay(prev.month1, clampedDay),
          t.fmtMonthDay(state.month1, clampedDay),
          lagDays
        )
      : t.summaryPass(
          t.fmtFullDate(state.year, state.month1, todayDay),
          t.fmtMonthDay(prev.month1, todayDay)
        );

    document.getElementById("why1-title").textContent = t.why1Title;
    document.getElementById("why1-body").textContent = t.why1Body;
    document.getElementById("why2-title").textContent = t.why2Title;
    document.getElementById("why2-body").textContent = t.why2Body;
    document.getElementById("why3-title").textContent = t.why3Title;
    document.getElementById("why3-body").textContent = t.why3Body;
    document.getElementById("drawer-summary").textContent = t.drawerSummary;
    document.getElementById("code-before-h").textContent = t.codeBeforeH;
    document.getElementById("code-after-h").textContent = t.codeAfterH;
    document.getElementById("table-caption").textContent = t.tableCaption;
    document.getElementById("th-date").textContent = t.thDate;
    document.getElementById("th-prev").textContent = t.thPrev;
    document.getElementById("th-shifted").textContent = t.thShifted;
    document.getElementById("th-old").textContent = t.thOld;
    document.getElementById("th-new").textContent = t.thNew;
    document.getElementById("footer-left").textContent = t.footerLeft;

    renderScenePills();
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

  if (typeof ResizeObserver !== "undefined" && calendarStage) {
    const ro = new ResizeObserver(() => drawCalendarClampArrows());
    ro.observe(calendarStage);
  } else {
    window.addEventListener("resize", drawCalendarClampArrows);
  }

  updateSliderProgress();
  render();
})();

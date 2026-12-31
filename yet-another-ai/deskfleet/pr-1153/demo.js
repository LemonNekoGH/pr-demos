(function () {
  "use strict";

  const BASE_START_UTC = Date.UTC(2026, 9, 28, 8, 7, 30, 0); // 2026-10-28T08:07:30Z
  const DAY_MS = 86_400_000;

  /**
   * Exact port of Rust `month_boundary(anchor: DateTime<Utc>, months: i32) -> DateTime<Utc>`
   * from `crates/control-store/src/billing/period.rs`.
   */
  function monthBoundary(anchorMs, monthsOffset) {
    const a = new Date(anchorMs);
    const total = a.getUTCFullYear() * 12 + a.getUTCMonth() + monthsOffset;
    const year = Math.floor(total / 12);
    const month1 = (((total % 12) + 12) % 12) + 1;
    const lastDay = new Date(Date.UTC(year, month1, 0)).getUTCDate();
    const day = Math.min(a.getUTCDate(), lastDay);
    return Date.UTC(
      year,
      month1 - 1,
      day,
      a.getUTCHours(),
      a.getUTCMinutes(),
      a.getUTCSeconds(),
      a.getUTCMilliseconds()
    );
  }

  /**
   * `chrono::DateTime::checked_sub_months(Months::new(1))`
   */
  function checkedSubOneMonth(ms) {
    return monthBoundary(ms, -1);
  }

  /**
   * Current `period_at` (after Nov 30, 2026 PR #725 unlocked future anchors).
   */
  function periodAtSigned(anchorMs, nowMs) {
    const a = new Date(anchorMs);
    const n = new Date(nowMs);
    let offset =
      (n.getUTCFullYear() - a.getUTCFullYear()) * 12 +
      (n.getUTCMonth() - a.getUTCMonth());
    if (monthBoundary(anchorMs, offset) > nowMs) {
      offset -= 1;
    }
    return [monthBoundary(anchorMs, offset), monthBoundary(anchorMs, offset + 1)];
  }

  /**
   * Historical Oct 28, 2026 `period_at` (PR #101 `39310a5d`), which clamped `offset = months.max(0)`
   * and checked `&& offset > 0`, making future anchors (`anchor > now`) fail!
   */
  function periodAtOct28(anchorMs, nowMs) {
    const a = new Date(anchorMs);
    const n = new Date(nowMs);
    const months =
      (n.getUTCFullYear() - a.getUTCFullYear()) * 12 +
      (n.getUTCMonth() - a.getUTCMonth());
    let offset = Math.max(0, months);
    if (monthBoundary(anchorMs, offset) > nowMs && offset > 0) {
      offset -= 1;
    }
    return [monthBoundary(anchorMs, offset), monthBoundary(anchorMs, offset + 1)];
  }

  /**
   * Simulates `prepare_cloudflare_turn_usage(now, expires_at = now + 24h)` +
   * `cloudflare_turn_usage_queries(query_now = now + 20s)`.
   */
  function simulateTurnTest(nowMs, anchorMs, periodFn) {
    const expiresAt = nowMs + DAY_MS;
    const queryNow = nowMs + 20_000;
    const insertedRows = [];

    let start = periodFn(anchorMs, nowMs)[0];
    let guard = 0;
    while (start < expiresAt && guard < 6) {
      const end = periodFn(anchorMs, start)[1];
      insertedRows.push({
        periodStart: start,
        periodEnd: end,
        windowExpiresAt: Math.min(expiresAt, end)
      });
      if (end <= start) break;
      start = end;
      guard += 1;
    }

    // `cloudflare_turn_usage_queries(now + 20_000)` also ensures the period containing `queryNow` exists
    const [qStart, qEnd] = periodFn(anchorMs, queryNow);
    if (
      expiresAt > qStart &&
      !insertedRows.some((r) => r.periodStart === qStart && r.periodEnd === qEnd)
    ) {
      insertedRows.push({
        periodStart: qStart,
        periodEnd: qEnd,
        windowExpiresAt: Math.min(expiresAt, qEnd)
      });
    }

    insertedRows.sort((a, b) => a.periodStart - b.periodStart);

    // Filter `WHERE period_start < query_now` (`usage.rs:265`)
    const queries = insertedRows.filter((r) => r.periodStart < queryNow);
    const contiguous =
      queries.length === 2 && queries[0].periodEnd === queries[1].periodStart;

    return {
      nowMs,
      boundaryTargetMs: nowMs + 10_000,
      queryNowMs: queryNow,
      expiresAtMs: expiresAt,
      anchorMs,
      insertedRows,
      queries,
      passed: queries.length === 2 && contiguous
    };
  }

  function fmtIso(ms) {
    return new Date(ms).toISOString().replace(".000Z", "Z");
  }

  function fmtDateOnly(ms) {
    return new Date(ms).toISOString().slice(0, 10);
  }

  const I18N = {
    en: {
      docTitle: "PR #1153 Month-End Billing Anchor Demo | PR Demos",
      skip: "Skip to main content",
      title: "Why Subtracting 1 Month Broke CI 58 Days Later on Dec 31",
      subtitle:
        "Interactive simulation of Cloudflare TURN 24-hour usage splitting across monthly billing boundaries, the 4-commit git history behind checked_sub_months(1), and why anchor = now + 10_000 works on all 366 calendar days.",
      viewPr: "View PR #1153",
      sliderLabel: "Simulate Wall-Clock Test Date (UTC)",
      sliderHint:
        "Drag across 500 calendar days (Oct 28, 2026 – Mar 10, 2028, including Leap Year Feb 29, 2028) or pick a historical milestone below.",
      beforeTitle: "Before PR #1153 (checked_sub_months(1))",
      afterTitle: "After PR #1153 (anchor = now + 10_000)",
      afterTitleOct28: "Historical What-If: anchor = now + 10_000 on Pre-#725 period_at",
      passBadge: "PASS (queries.len() == 2)",
      failBadge: "PANIC (queries.len() == 1 != 2)",
      kvAnchor: "Computed period_anchor",
      kvFirstPeriod: "Period covering now",
      kvRollover: "Active rollover inside [now, now+24h)",
      kvQueries: "Queries returned at now + 20s",
      noRolloverInWindow: "NONE — shifted backward before now!",
      droppedFirst10s: "NONE — period starts at now + 10s (first 10s dropped!)",
      rolloverAtPlus10s: "now + 10s (splits 24h credential into 2 periods)",
      explainBeforePass: (dateStr, prevStr) =>
        `On ${dateStr}, subtracting 1 month yields ${prevStr} without losing the day-of-month. Adding 1 month back lands right at now + 10s, splitting [now, now + 24h) into 2 adjacent billing periods.`,
      explainBeforeFail: (dateStr, prevStr, shiftedStr) =>
        `CLAMPED! On ${dateStr}, subtracting 1 month clamps the anchor to ${prevStr} (shorter previous month). period_at then puts this month's rollover at ${shiftedStr} — BEFORE now! Both now and now + 20s fall inside a single [prev, next) period, panicking assert_eq!(queries.len(), 2).`,
      explainAfterPass: (dateStr) =>
        `On ${dateStr}, setting anchor = now + 10s directly preserves the exact target day-of-month. Signed period_at (unlocked by PR #725) computes offset = -1 for [prev_month, now + 10s) and offset = 0 for [now + 10s, next_month), returning 2 contiguous queries on every day of the year.`,
      explainAfterOct28Fail: () =>
        `WHY PR #305 COULD NOT DO THIS ON NOV 3: In the original Oct 28 period_at (PR #101), offset = months.max(0) prevented offset from going negative (-1). Passing anchor = now + 10s started the first period in the future at now + 10s, completely missing [now, now + 10s) and returning only 1 query!`,
      historyHeading:
        "4-Chapter Git Detective Story: Why Was It Written That Way & Why Did It Hide Until Today?",
      historyDesc:
        "Select each commit in chronological order to see why the original author could not write anchor = now + 10_000 on Nov 3, and how Nov 30 quietly unlocked the fix.",
      whatifPrompt:
        "Curious what would have happened on Nov 3, 2026 if PR #305 had tried anchor = now + 10_000 against the old Oct 28 period_at (before PR #725)?",
      whatifBtnOff: "Simulate Pre-#725 period_at (Oct 28)",
      whatifBtnOn: "Restore Current period_at (Post-#725)",
      heatmapHeading: "Full-Year Failure Calendar (2027 Non-Leap Year: 7 Failure Days)",
      heatmapDesc:
        "Click any day in 2027 to jump the simulator above to that date. Every month-end day whose date number exceeds the previous month's length fails under checked_sub_months(1).",
      legendPass: "358 Passing Days",
      legendFail: "7 Failing Days (Clamped!)",
      tableCaption: "All 7 Non-Leap Calendar Dates Where checked_sub_months(1) Breaks Period Splitting",
      thDate: "UTC Test Date",
      thPrev: "boundary - 1 Month (Clamped Anchor)",
      thShifted: "Shifted Billing Rollover",
      thOld: "Before (#305)",
      thNew: "After (#1153)",
      rootHeading: "Immediate Unblock vs. Long-Term Architectural Fix",
      rootBody:
        "PR #1153 is a 1-line surgical fix that makes the month-crossing assertion hold on all 366 calendar days without touching production billing logic. The deeper architectural lesson is that ControlStore::prepare_cloudflare_turn_usage currently reads real wall-clock now_ms() directly: injecting a controllable clock into ControlStore in a dedicated follow-up PR will let billing and TURN tests pin deterministic timestamps (including Dec 31, Mar 31, and Feb 29) on every CI run regardless of the real calendar date.",
      footerLeft:
        "Exact JavaScript port of crates/control-store/src/billing/period.rs & cloudflare_turn/usage.rs.",
      svgTitleBefore: "Timeline of 24-hour TURN credential against computed billing boundary (Before PR #1153)",
      svgTitleAfter: "Timeline of 24-hour TURN credential against computed billing boundary (After PR #1153)",
      presets: [
        { label: "Oct 28, 2026 (#101 period_at)", iso: "2026-10-28", fail: false },
        { label: "Oct 31, 2026 (Before test existed)", iso: "2026-10-31", fail: true },
        { label: "Nov 3, 2026 (#305 test written)", iso: "2026-11-03", fail: false },
        { label: "Nov 30, 2026 (#725 future anchors)", iso: "2026-11-30", fail: false },
        { label: "Dec 30, 2026 (Yesterday)", iso: "2026-12-30", fail: false },
        { label: "Dec 31, 2026 (Today: CI FAILS!)", iso: "2026-12-31", fail: true },
        { label: "Mar 29, 2027 (3-day fail streak)", iso: "2027-03-29", fail: true },
        { label: "Feb 29, 2028 (Leap day)", iso: "2028-02-29", fail: false },
        { label: "Mar 30, 2028 (Leap-year March)", iso: "2028-03-30", fail: true }
      ],
      chapters: [
        {
          date: "2026-10-28 · PR #101",
          short: "1. Future Anchors Forbidden",
          jumpIso: "2026-10-28",
          heading: "Chapter 1 (Oct 28, 2026 — PR #101): period_at Clamped offset >= 0",
          body: "When Stripe Team subscriptions introduced billing::period::period_at on Oct 28, every subscription anchor was assumed to be in the past (anchor <= now). Because of months.max(0) and && offset > 0, passing a future anchor (anchor = now + 10s) failed to step back to the current month!",
          code: `// crates/control-store/src/billing/period.rs (39310a5d, Oct 28, 2026)
let months = (now.year() - anchor.year()) * 12 + now.month() as i32 - anchor.month() as i32;
let mut offset = months.max(0); // <-- could never be -1!
if month_boundary(anchor, offset) > now && offset > 0 {
    offset -= 1;
}`
        },
        {
          date: "2026-11-03 · PR #305",
          short: "2. Why checked_sub_months(1) Was Forced",
          jumpIso: "2026-11-03",
          heading: "Chapter 2 (Nov 3, 2026 — PR #305): Wall-Clock now_ms() + Past-Anchor Workaround",
          body: "Six days later, PR #305 added Cloudflare TURN 24h credential metering. Because prepare_cloudflare_turn_usage called real wall-clock now_ms() AND period_at rejected future anchors, the test had to put period_anchor 1 month in the past via checked_sub_months(1) so its +1 month rollover would land at now + 10s. Written on Nov 3 (3 days after Oct 31!), Nov 3–30 all mapped cleanly to Oct 3–30.",
          code: `// crates/control-store/tests/cloudflare_turn.rs (b2e588ba, Nov 3, 2026)
let now = now_ms(); // real wall clock!
let boundary = chrono::DateTime::from_timestamp_millis(now + 10_000).unwrap();
let anchor = boundary.checked_sub_months(chrono::Months::new(1)).unwrap();`
        },
        {
          date: "2026-11-30 · PR #725",
          short: "3. Free Trials Unlock Future Anchors",
          jumpIso: "2026-11-30",
          heading: "Chapter 3 (Nov 30, 2026 — PR #725): Free Trials Quietly Remove months.max(0)",
          body: "27 days later, PR #725 added subscription free trials where period_anchor = trial_end sits in the future! To make trials work, PR #725 deleted .max(0) and && offset > 0 from period_at. Because Nov 30 and Dec 1–30 all had day <= 30, the now-obsolete checked_sub_months(1) workaround in cloudflare_turn.rs kept passing silently.",
          code: `// crates/control-store/src/billing/period.rs (92f8645b, Nov 30, 2026)
let mut offset = (now.year() - anchor.year()) * 12 + now.month() as i32 - anchor.month() as i32;
if month_boundary(anchor, offset) > now {
    offset -= 1; // <-- offset = -1 now works for future anchors!
}`
        },
        {
          date: "2026-12-31 · PR #1153",
          short: "4. Dec 31 Clamping & 1-Line Fix",
          jumpIso: "2026-12-31",
          heading: "Chapter 4 (Dec 31, 2026 — PR #1153): 58-Day Time Bomb Detonates on Dec 31",
          body: "Dec 31 was the very first day since Nov 3 where today's day (31) exceeded the previous month's length (Nov = 30 days). Dec 31 - 1 month clamped to Nov 30, shifting the billing rollover backward 24h to Dec 30 (yesterday). Setting anchor = now + 10_000 directly eliminates month subtraction across all 366 days, while an injectable ControlStore clock is the permanent cure.",
          code: `// crates/control-store/tests/cloudflare_turn.rs (PR #1153, Dec 31, 2026)
let now = now_ms();
let anchor = now + 10_000; // 0 clamping across all 365 / 366 days`
        }
      ]
    },
    zh: {
      docTitle: "PR #1153 月末账单锚点截断交互演示 | PR Demos",
      skip: "跳转到主要内容",
      title: "为什么「减去 1 个月」潜伏了 58 天，直到 12 月 31 日才把 CI 炸红？",
      subtitle:
        "交互式还原 Cloudflare TURN 24 小时流量凭证跨月切分逻辑、checked_sub_months(1) 背后的 4 次 Git 历史演进，以及为什么 anchor = now + 10_000 能在全年 366 天稳定通过。",
      viewPr: "查看 PR #1153",
      sliderLabel: "拖动模拟测试运行当天的真实系统日期 (UTC)",
      sliderHint:
        "可拖动横跨 500 天（2026-10-28 至 2028-03-10，含 2028 闰年 2 月 29 日），或直接点击下方关键历史节点按钮。",
      beforeTitle: "修复前 PR #305（checked_sub_months(1)）",
      afterTitle: "修复后 PR #1153（anchor = now + 10_000）",
      afterTitleOct28: "历史假设实验：在 11 月 30 日 PR #725 之前直接写 anchor = now + 10_000",
      passBadge: "通过 (queries.len() == 2)",
      failBadge: "崩溃 (queries.len() == 1 != 2)",
      kvAnchor: "计算出的账单锚点 period_anchor",
      kvFirstPeriod: "覆盖当前时刻 now 的账单月",
      kvRollover: "[now, now+24h) 内的跨月切分点",
      kvQueries: "now + 20s 时查出的账单周期数",
      noRolloverInWindow: "无 —— 交界线被截断倒退到了昨天（now 之前）！",
      droppedFirst10s: "无 —— 周期从未来 now + 10s 才开始，前 10 秒被丢弃！",
      rolloverAtPlus10s: "now + 10s（精准把 24 小时凭证切成前后 2 个账单月）",
      explainBeforePass: (dateStr, prevStr) =>
        `在 ${dateStr}，减去 1 个自然月得到 ${prevStr}，日期数字没有被截断。往后推 1 个月刚好落回 now + 10s，成功把 24 小时凭证切分为前后 2 个相邻账单月。`,
      explainBeforeFail: (dateStr, prevStr, shiftedStr) =>
        `发生月末截断！在 ${dateStr}，由于上个月天数更少，减去 1 个月被强制截断为 ${prevStr}。period_at 随后把本月的账单交界日算成了 ${shiftedStr}（已经在 now 之前）！now 和 now + 20s 全落进同一个周期，导致 assert_eq!(queries.len(), 2) 崩溃。`,
      explainAfterPass: (dateStr) =>
        `在 ${dateStr}，直接把锚点设为未来的 now + 10s，锚点本身完整保留了当天的日号（如 31 日）。借助 PR #725 支持负偏移的 period_at，offset = -1 覆盖 [上月交界, now + 10s)，offset = 0 覆盖 [now + 10s, 下月交界)，全年每天都能稳定切出 2 个周期。`,
      explainAfterOct28Fail: () =>
        `揭秘为什么 11 月 3 日作者不能这样写：在 10 月 28 日初版 period_at（PR #101）中，offset = months.max(0) 锁死了偏移量不能为负数 (-1)。如果当时传 anchor = now + 10s，算出的周期会从未来的 now + 10s 才开始，前 10 秒 [now, now + 10s) 直接丢失，同样只会返回 1 条查询！`,
      historyHeading: "4 幕代码考古：当初为什么非要「减 1 个月」？为什么潜伏 58 天才爆？",
      historyDesc:
        "按时间顺序点击下面 4 次真实提交，查看为什么 11 月 3 日不能直接写 now + 10_000，以及 11 月 30 日的免费试用功能是如何悄悄解锁今天这行修复的。",
      whatifPrompt:
        "想亲眼看看如果 11 月 3 日（PR #725 之前）作者直接写 anchor = now + 10_000 会发生什么吗？",
      whatifBtnOff: "模拟 10 月 28 日旧版 period_at",
      whatifBtnOn: "恢复当前最新版 period_at (#725 后)",
      heatmapHeading: "全年 365 天爆炸日历（以 2027 平年为例：全年共 7 天会炸）",
      heatmapDesc:
        "点击任意一天即可在上方模拟器中查看当天的时间轴。凡是「当天日号 > 上个月总天数」的月末日期，旧代码都会发生截断失败。",
      legendPass: "358 天测试通过",
      legendFail: "7 天测试崩溃（月末截断）",
      tableCaption: "平年中所有会导致 checked_sub_months(1) 跨月切分崩溃的 7 个日期",
      thDate: "测试运行日期 (UTC)",
      thPrev: "boundary - 1 个月（被截断后的锚点）",
      thShifted: "错位后的本月账单交界线",
      thOld: "修复前 (#305)",
      thNew: "修复后 (#1153)",
      rootHeading: "眼前止血 vs. 真正的治本方案",
      rootBody:
        "PR #1153 只改 1 行测试锚点，在不触碰线上计费代码的前提下让全年 366 天都不再炸 CI。但更深层的架构根因是 ControlStore::prepare_cloudflare_turn_usage 内部直接写死了读取真实系统时间 now_ms() —— 后续单独提一个 PR 给 ControlStore 注入可控时钟（Clock），测试就能固定传入 12 月 31 日、3 月 31 日、闰年 2 月 29 日等任意边界时刻，彻底告别「看老天爷日历跑测试」。",
      footerLeft:
        "1:1 精确移植自 crates/control-store/src/billing/period.rs 与 cloudflare_turn/usage.rs。",
      svgTitleBefore: "修复前 24 小时 TURN 凭证与账单月交界线时间轴示意",
      svgTitleAfter: "修复后 24 小时 TURN 凭证与账单月交界线时间轴示意",
      presets: [
        { label: "2026-10-28 (#101 初版 period_at)", iso: "2026-10-28", fail: false },
        { label: "2026-10-31 (测试尚未诞生)", iso: "2026-10-31", fail: true },
        { label: "2026-11-03 (#305 写下该测试)", iso: "2026-11-03", fail: false },
        { label: "2026-11-30 (#725 支持未来锚点)", iso: "2026-11-30", fail: false },
        { label: "2026-12-30 (昨天：正常通过)", iso: "2026-12-30", fail: false },
        { label: "2026-12-31 (今天：首次炸红!)", iso: "2026-12-31", fail: true },
        { label: "2027-03-29 (3 月连续炸 3 天)", iso: "2027-03-29", fail: true },
        { label: "2028-02-29 (闰年 2 月 29 日)", iso: "2028-02-29", fail: false },
        { label: "2028-03-30 (闰年 3 月仅炸 2 天)", iso: "2028-03-30", fail: true }
      ],
      chapters: [
        {
          date: "2026-10-28 · PR #101",
          short: "1. 初版不支持未来锚点",
          jumpIso: "2026-10-28",
          heading: "第一幕（2026-10-28 · PR #101）：初版 period_at 锁死了 offset >= 0",
          body: "10 月 28 日引入 Stripe 团队订阅计费周期函数 period_at 时，默认所有订阅锚点都在过去（anchor <= now）。代码里写了 months.max(0) 和 && offset > 0，如果传入未来的锚点（比如 now + 10 秒），offset 无法退到 -1，算出的周期根本不包含当前时刻 now！",
          code: `// crates/control-store/src/billing/period.rs (39310a5d, 2026-10-28)
let months = (now.year() - anchor.year()) * 12 + now.month() as i32 - anchor.month() as i32;
let mut offset = months.max(0); // <-- 被锁死不能变成 -1！
if month_boundary(anchor, offset) > now && offset > 0 {
    offset -= 1;
}`
        },
        {
          date: "2026-11-03 · PR #305",
          short: "2. 被迫写下「减 1 个月」",
          jumpIso: "2026-11-03",
          heading: "第二幕（2026-11-03 · PR #305）：真实时间 now_ms() + 被迫把锚点往回推 1 个月",
          body: "6 天后的 11 月 3 日（刚好错过了 10 月 31 日！），PR #305 加入 Cloudflare TURN 24 小时凭证跨月流量统计测试。因为业务函数内部直接调了真实时间 now_ms()，且当时的 period_at 不支持未来锚点，作者只能把未来 10 秒的交界线用 checked_sub_months(1) 往过去推 1 个月。整个 11 月只有 30 天（11 月 3~30 日减 1 个月 = 10 月 3~30 日），完全不会截断。",
          code: `// crates/control-store/tests/cloudflare_turn.rs (b2e588ba, 2026-11-03)
let now = now_ms(); // 直接读取真实系统时钟！
let boundary = chrono::DateTime::from_timestamp_millis(now + 10_000).unwrap();
let anchor = boundary.checked_sub_months(chrono::Months::new(1)).unwrap();`
        },
        {
          date: "2026-11-30 · PR #725",
          short: "3. 免费试用解锁未来锚点",
          jumpIso: "2026-11-30",
          heading: "第三幕（2026-11-30 · PR #725）：免费试用功能悄悄删掉了 months.max(0)",
          body: "27 天后的 11 月 30 日，PR #725 新增免费试用期功能——试用期内团队的正式计费锚点 trial_end 天然在未来（anchor > now）！于是 PR #725 删掉了 period_at 里的 .max(0) 和 && offset > 0。但因为 11 月 30 日和 12 月 1~30 日的日号都 <= 30，测试里遗留的 checked_sub_months(1) 继续静默通过。",
          code: `// crates/control-store/src/billing/period.rs (92f8645b, 2026-11-30)
let mut offset = (now.year() - anchor.year()) * 12 + now.month() as i32 - anchor.month() as i32;
if month_boundary(anchor, offset) > now {
    offset -= 1; // <-- 从这一天起，未来锚点 offset = -1 正式可用！
}`
        },
        {
          date: "2026-12-31 · PR #1153",
          short: "4. 12 月 31 日引爆与修复",
          jumpIso: "2026-12-31",
          heading: "第四幕（2026-12-31 · PR #1153）：潜伏 58 天首次撞上大月减出小月",
          body: "今天（12 月 31 日）是自 11 月 3 日写下测试以来，历史上第一个「当天日号 (31) > 上个月总天数 (11 月仅 30 天)」的日子！12 月 31 日减 1 个月被截断成 11 月 30 日，导致账单交界日倒退 24 小时变成昨天的 12 月 30 日。直接改为 anchor = now + 10_000 后全年 366 天零截断；下一步再为 ControlStore 注入可控时钟即可彻底治本。",
          code: `// crates/control-store/tests/cloudflare_turn.rs (PR #1153, 2026-12-31)
let now = now_ms();
let anchor = now + 10_000; // 不再做月份减法，全年 365/366 天零截断`
        }
      ]
    }
  };

  const MONTH_NAMES = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  let state = {
    lang: "en",
    dayOffset: 64, // 2026-12-31 (64 days after 2026-10-28)
    chapterIndex: 3,
    simulatePre725: false
  };

  const slider = document.getElementById("day-slider");

  function isoToOffset(isoDate) {
    const [y, m, d] = isoDate.split("-").map(Number);
    const target = Date.UTC(y, m - 1, d, 8, 7, 30, 0);
    return Math.round((target - BASE_START_UTC) / DAY_MS);
  }

  function offsetToMs(offset) {
    return BASE_START_UTC + offset * DAY_MS;
  }

  function updateRangeFallbackProgress() {
    if (typeof CSS !== "undefined" && !CSS.supports("accent-color", "auto")) {
      const pct = ((Number(slider.value) - Number(slider.min)) / (Number(slider.max) - Number(slider.min))) * 100;
      slider.style.setProperty("--progress", `${pct}%`);
    }
  }

  function renderTimelineSvg(sim, svgTitle, isPre725WhatIf) {
    // Schematic timeline showing:
    // - Shifted past rollover (when clamped < now) on the left
    // - now (credential issued)
    // - now + 10s (intended billing boundary)
    // - now + 20s (usage query check)
    // - now + 24h (credential expires)
    const hasBoundaryAtPlus10s = sim.insertedRows.some(
      (r) => r.periodStart === sim.boundaryTargetMs || r.periodEnd === sim.boundaryTargetMs
    );
    const firstRow = sim.insertedRows[0];
    const shiftedBeforeNow = !hasBoundaryAtPlus10s && firstRow && firstRow.periodStart < sim.nowMs;
    const droppedInitialWindow = isPre725WhatIf && firstRow && firstRow.periodStart > sim.nowMs;

    const passStroke = "var(--pass-border)";
    const failStroke = "var(--fail-border)";
    const mutedStroke = "var(--muted)";
    const textFill = "var(--text)";

    const shiftedMarker = shiftedBeforeNow
      ? `<line x1="32" y1="22" x2="32" y2="90" stroke="${failStroke}" stroke-width="3" stroke-dasharray="4 3" />
         <text x="32" y="15" fill="${failStroke}" font-size="10.5" font-weight="700" text-anchor="start">Clamped rollover (${fmtDateOnly(firstRow.periodStart)})</text>`
      : "";

    const intendedMarker = hasBoundaryAtPlus10s
      ? `<line x1="245" y1="22" x2="245" y2="90" stroke="${passStroke}" stroke-width="3" />
         <text x="245" y="15" fill="${passStroke}" font-size="10.5" font-weight="700" text-anchor="middle">Rollover: now + 10s</text>`
      : `<line x1="245" y1="36" x2="245" y2="88" stroke="${mutedStroke}" stroke-width="1.5" stroke-dasharray="2 3" />
         <text x="251" y="32" fill="${mutedStroke}" font-size="10" text-anchor="start">Intended (+10s, missed)</text>`;

    const bars = hasBoundaryAtPlus10s && !droppedInitialWindow
      ? `<rect x="130" y="46" width="113" height="26" rx="5" fill="var(--pass-bg)" stroke="${passStroke}" stroke-width="1.5" />
         <text x="186" y="63" fill="var(--pass-text)" font-size="10.5" font-weight="700" text-anchor="middle">Period 1 (10s)</text>
         <rect x="247" y="46" width="203" height="26" rx="5" fill="var(--pass-bg)" stroke="${passStroke}" stroke-width="1.5" />
         <text x="348" y="63" fill="var(--pass-text)" font-size="10.5" font-weight="700" text-anchor="middle">Period 2 (23h 59m 50s)</text>`
      : droppedInitialWindow
        ? `<rect x="130" y="46" width="113" height="26" rx="5" fill="var(--fail-bg)" stroke="${failStroke}" stroke-width="1.5" stroke-dasharray="3 2" />
           <text x="186" y="63" fill="var(--fail-text)" font-size="10" font-weight="700" text-anchor="middle">Dropped 10s!</text>
           <rect x="247" y="46" width="203" height="26" rx="5" fill="var(--fail-bg)" stroke="${failStroke}" stroke-width="1.5" />
           <text x="348" y="63" fill="var(--fail-text)" font-size="10.5" font-weight="700" text-anchor="middle">Only 1 Future Period</text>`
        : `<rect x="32" y="46" width="418" height="26" rx="5" fill="var(--fail-bg)" stroke="${failStroke}" stroke-width="1.5" />
           <text x="241" y="63" fill="var(--fail-text)" font-size="10.5" font-weight="700" text-anchor="middle">Single Unsplit Period (queries.len() == 1)</text>`;

    return `<svg class="timeline-svg" role="img" viewBox="0 0 480 116">
      <title>${svgTitle}</title>
      <line x1="20" y1="88" x2="462" y2="88" stroke="var(--border)" stroke-width="2" />
      ${shiftedMarker}
      ${intendedMarker}
      ${bars}
      <circle cx="130" cy="88" r="4" fill="${textFill}" />
      <text x="130" y="106" fill="${textFill}" font-size="10" font-weight="600" text-anchor="middle">now (0s)</text>
      <circle cx="315" cy="88" r="4" fill="${textFill}" />
      <text x="315" y="106" fill="${textFill}" font-size="10" font-weight="600" text-anchor="middle">query (+20s)</text>
      <circle cx="450" cy="88" r="4" fill="${textFill}" />
      <text x="446" y="106" fill="${textFill}" font-size="10" font-weight="600" text-anchor="end">expiry (+24h)</text>
    </svg>`;
  }

  function renderKv(dlEl, t, sim, isPre725WhatIf) {
    const first = sim.insertedRows[0];
    const hasSplit =
      sim.queries.length === 2 &&
      sim.queries[0].periodEnd === sim.boundaryTargetMs;
    const rolloverText = hasSplit
      ? t.rolloverAtPlus10s
      : isPre725WhatIf
        ? t.droppedFirst10s
        : t.noRolloverInWindow;

    dlEl.innerHTML = "";
    const entries = [
      [t.kvAnchor, fmtIso(sim.anchorMs)],
      [
        t.kvFirstPeriod,
        first
          ? `[${fmtDateOnly(first.periodStart)}, ${fmtDateOnly(first.periodEnd)})`
          : "—"
      ],
      [t.kvRollover, rolloverText],
      [t.kvQueries, `${sim.queries.length} (expected: 2)`]
    ];
    for (const [k, v] of entries) {
      const dt = document.createElement("dt");
      dt.textContent = k;
      const dd = document.createElement("dd");
      dd.textContent = v;
      dlEl.append(dt, dd);
    }
  }

  function renderPresets(t, currentIso) {
    const row = document.getElementById("preset-row");
    row.innerHTML = "";
    for (const p of t.presets) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-btn" + (p.fail ? " is-fail-preset" : "");
      btn.textContent = p.label;
      btn.setAttribute("aria-pressed", String(p.iso === currentIso));
      btn.addEventListener("click", () => {
        const nextOffset = isoToOffset(p.iso);
        state.dayOffset = Math.max(0, Math.min(499, nextOffset));
        slider.value = String(state.dayOffset);
        updateRangeFallbackProgress();
        render();
      });
      row.appendChild(btn);
    }
  }

  function renderChapters(t) {
    const nav = document.getElementById("chapters-nav");
    nav.innerHTML = "";
    t.chapters.forEach((ch, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chapter-tab";
      btn.setAttribute("aria-pressed", String(idx === state.chapterIndex));
      const d = document.createElement("span");
      d.className = "tab-date";
      d.textContent = ch.date;
      const s = document.createElement("span");
      s.textContent = ch.short;
      btn.append(d, s);
      btn.addEventListener("click", () => {
        state.chapterIndex = idx;
        state.dayOffset = isoToOffset(ch.jumpIso);
        slider.value = String(state.dayOffset);
        updateRangeFallbackProgress();
        render();
      });
      nav.appendChild(btn);
    });

    const active = t.chapters[state.chapterIndex];
    const detail = document.getElementById("chapter-detail");
    detail.innerHTML = "";
    const h3 = document.createElement("h3");
    h3.textContent = active.heading;
    const p = document.createElement("p");
    p.textContent = active.body;
    const pre = document.createElement("pre");
    const code = document.createElement("code");
    code.textContent = active.code;
    pre.appendChild(code);
    detail.append(h3, p, pre);
  }

  function renderYearCalendarAndTable(t, selectedIso) {
    const grid = document.getElementById("months-grid");
    grid.innerHTML = "";
    const tbody = document.getElementById("failure-table-body");
    tbody.innerHTML = "";

    const year = 2027;
    for (let m = 0; m < 12; m++) {
      const box = document.createElement("div");
      box.className = "month-box";
      const h3 = document.createElement("h3");
      h3.textContent = `${MONTH_NAMES[m]} ${year}`;
      const daysWrap = document.createElement("div");
      daysWrap.className = "days-wrap";

      const daysInMonth = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
      for (let d = 1; d <= daysInMonth; d++) {
        const nowMs = Date.UTC(year, m, d, 8, 7, 30, 0);
        const iso = fmtDateOnly(nowMs);
        const oldAnchor = checkedSubOneMonth(nowMs + 10_000);
        const oldSim = simulateTurnTest(nowMs, oldAnchor, periodAtSigned);
        const newSim = simulateTurnTest(nowMs, nowMs + 10_000, periodAtSigned);

        const cell = document.createElement("button");
        cell.type = "button";
        cell.className =
          "day-cell " +
          (oldSim.passed ? "cell-pass" : "cell-fail") +
          (iso === selectedIso ? " is-selected" : "");
        cell.textContent = String(d);
        cell.setAttribute(
          "aria-label",
          `${iso}: ${oldSim.passed ? "PASS" : "FAIL"}`
        );
        cell.addEventListener("click", () => {
          state.dayOffset = isoToOffset(iso);
          slider.value = String(state.dayOffset);
          updateRangeFallbackProgress();
          render();
        });
        daysWrap.appendChild(cell);

        if (!oldSim.passed) {
          const tr = document.createElement("tr");
          const thRow = document.createElement("th");
          thRow.scope = "row";
          thRow.textContent = iso;

          const tdPrev = document.createElement("td");
          tdPrev.textContent = fmtDateOnly(oldAnchor);

          const tdShift = document.createElement("td");
          tdShift.textContent = fmtDateOnly(oldSim.insertedRows[0].periodStart);

          const tdOld = document.createElement("td");
          tdOld.textContent = `PANIC (${oldSim.queries.length} query)`;

          const tdNew = document.createElement("td");
          tdNew.textContent = `PASS (${newSim.queries.length} queries)`;

          tr.append(thRow, tdPrev, tdShift, tdOld, tdNew);
          tbody.appendChild(tr);
        }
      }

      box.append(h3, daysWrap);
      grid.appendChild(box);
    }
  }

  function render() {
    const t = I18N[state.lang];
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.title = t.docTitle;

    document.getElementById("skip-link").textContent = t.skip;
    document.getElementById("page-title").textContent = t.title;
    document.getElementById("page-subtitle").textContent = t.subtitle;
    document.getElementById("pr-link").textContent = t.viewPr;
    document.getElementById("slider-label").textContent = t.sliderLabel;
    document.getElementById("day-slider-hint").textContent = t.sliderHint;

    document.getElementById("lang-en").setAttribute("aria-pressed", String(state.lang === "en"));
    document.getElementById("lang-zh").setAttribute("aria-pressed", String(state.lang === "zh"));

    const nowMs = offsetToMs(state.dayOffset);
    const currentIso = fmtDateOnly(nowMs);
    document.getElementById("active-date-badge").textContent = fmtIso(nowMs);

    const periodFnForAfter = state.simulatePre725 ? periodAtOct28 : periodAtSigned;
    const oldAnchor = checkedSubOneMonth(nowMs + 10_000);
    const beforeSim = simulateTurnTest(nowMs, oldAnchor, periodAtSigned);
    const afterSim = simulateTurnTest(nowMs, nowMs + 10_000, periodFnForAfter);

    // Before card
    document.getElementById("before-title").textContent = t.beforeTitle;
    const cardBefore = document.getElementById("card-before");
    cardBefore.className = "sim-card " + (beforeSim.passed ? "is-pass" : "is-fail");
    const beforePill = document.getElementById("before-pill");
    beforePill.className = "status-pill " + (beforeSim.passed ? "pass" : "fail");
    beforePill.textContent = beforeSim.passed ? t.passBadge : t.failBadge;
    renderKv(document.getElementById("before-kv"), t, beforeSim, false);
    document.getElementById("before-timeline").innerHTML = renderTimelineSvg(
      beforeSim,
      t.svgTitleBefore,
      false
    );
    const beforeExplain = document.getElementById("before-explain");
    beforeExplain.className = "explain-banner " + (beforeSim.passed ? "pass" : "fail");
    beforeExplain.textContent = beforeSim.passed
      ? t.explainBeforePass(currentIso, fmtDateOnly(oldAnchor))
      : t.explainBeforeFail(
          currentIso,
          fmtDateOnly(oldAnchor),
          fmtDateOnly(beforeSim.insertedRows[0].periodStart)
        );

    // After card
    document.getElementById("after-title").textContent = state.simulatePre725
      ? t.afterTitleOct28
      : t.afterTitle;
    const cardAfter = document.getElementById("card-after");
    cardAfter.className = "sim-card " + (afterSim.passed ? "is-pass" : "is-fail");
    const afterPill = document.getElementById("after-pill");
    afterPill.className = "status-pill " + (afterSim.passed ? "pass" : "fail");
    afterPill.textContent = afterSim.passed ? t.passBadge : t.failBadge;
    renderKv(document.getElementById("after-kv"), t, afterSim, state.simulatePre725);
    document.getElementById("after-timeline").innerHTML = renderTimelineSvg(
      afterSim,
      t.svgTitleAfter,
      state.simulatePre725
    );
    const afterExplain = document.getElementById("after-explain");
    afterExplain.className = "explain-banner " + (afterSim.passed ? "pass" : "fail");
    afterExplain.textContent = state.simulatePre725
      ? t.explainAfterOct28Fail()
      : t.explainAfterPass(currentIso);

    // History & What-if
    document.getElementById("history-heading").textContent = t.historyHeading;
    document.getElementById("history-desc").textContent = t.historyDesc;
    document.getElementById("whatif-text").textContent = t.whatifPrompt;
    const whatifBtn = document.getElementById("whatif-toggle");
    whatifBtn.setAttribute("aria-pressed", String(state.simulatePre725));
    whatifBtn.textContent = state.simulatePre725 ? t.whatifBtnOn : t.whatifBtnOff;

    // Heatmap & Table
    document.getElementById("heatmap-heading").textContent = t.heatmapHeading;
    document.getElementById("heatmap-desc").textContent = t.heatmapDesc;
    document.getElementById("legend-pass").textContent = t.legendPass;
    document.getElementById("legend-fail").textContent = t.legendFail;
    document.getElementById("table-caption").textContent = t.tableCaption;
    document.getElementById("th-date").textContent = t.thDate;
    document.getElementById("th-prev").textContent = t.thPrev;
    document.getElementById("th-shifted").textContent = t.thShifted;
    document.getElementById("th-old").textContent = t.thOld;
    document.getElementById("th-new").textContent = t.thNew;

    // Root cause & Footer
    document.getElementById("rootcause-heading").textContent = t.rootHeading;
    document.getElementById("rootcause-body").textContent = t.rootBody;
    document.getElementById("footer-left").textContent = t.footerLeft;

    renderPresets(t, currentIso);
    renderChapters(t);
    renderYearCalendarAndTable(t, currentIso);
  }

  slider.addEventListener("input", () => {
    state.dayOffset = Number(slider.value);
    updateRangeFallbackProgress();
    render();
  });

  document.getElementById("lang-en").addEventListener("click", () => {
    state.lang = "en";
    render();
  });

  document.getElementById("lang-zh").addEventListener("click", () => {
    state.lang = "zh";
    render();
  });

  document.getElementById("whatif-toggle").addEventListener("click", () => {
    state.simulatePre725 = !state.simulatePre725;
    if (state.simulatePre725) {
      state.chapterIndex = 1;
      state.dayOffset = isoToOffset("2026-11-03");
      slider.value = String(state.dayOffset);
      updateRangeFallbackProgress();
    }
    render();
  });

  updateRangeFallbackProgress();
  render();
})();

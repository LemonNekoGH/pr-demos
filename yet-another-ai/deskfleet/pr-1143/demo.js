(function () {
  "use strict";

  const I18N = {
    en: {
      docTitle: "PR #1143 Cache Lane Simulator | PR Demos",
      skip: "Skip to main content",
      title: "PR #1143 · Unblock Cached Reads During Saves",
      prBtn: "PR #1143",
      simHeading: "1. Queue Lane Simulator (Click Buttons to Trigger Traffic)",
      btnBurst: "⚡ +6 Saves on Session B",
      btnOpenA: "👆 Open Session A",
      btnDelB: "🗑️ Delete B & Read B",
      btnReplay: "▶ Play Drain Race",
      btnPause: "⏸ Pause",
      bTitle: "Before · 1 Shared Queue",
      aTitle: "After #1143 · Dual Lanes + Coalescing",
      bLane: "Single RW Queue",
      bLaneSub: "Reads wait behind every write & write touched",
      aLane1: "Read-Only Fast Lane",
      aLane1Sub: "0 queue wait · 0 disk writes",
      aLane2: "Coalesced Write Lane",
      aLane2Sub: "Repeated B saves overwrite 1 slot",
      putsLabel: (n) => `Disk puts: ${n}`,
      bWait: (ms, pos) =>
        pos > 0
          ? `Open A: stuck #${pos} (~${ms} ms) ✗`
          : `Open A: finished after ${ms} ms ✗`,
      bIdle: "Open A: click above",
      aFast: "Open A: 2.8 ms (0 wait!) ✓",
      aIdle: "Open A: ready (0 queue)",
      chipWriteNow: (v) => `💾 Saving B v${v}`,
      chipStale: (v) => `B v${v} (obsolete)`,
      chipLatest: (v, merged) =>
        merged > 1 ? `🔄 B v${v} (${merged} merged→1)` : `B v${v}`,
      chipReadStuck: (pos) => `😫 Open A (queued #${pos} + write)`,
      chipReadDoneSlow: (ms) => `Open A done (${ms} ms)`,
      chipReadFast: "🚀 Open A → 2.8 ms ✓",
      chipDelQueued: "🗑️ Delete B (queued)",
      chipCancelled: (v) => `✕ B v${v} cancelled`,
      chipShield: "🛡️ B delete shield: Read B → empty ✓",
      emptyLane: "Lane clear",
      legInflight: "Writing to disk now",
      legStale: "Obsolete save (wasted in Before / merged away in After)",
      legLatest: "Latest coalesced save",
      legRead: "Open Session A",
      legShield: "Delete shield (anti-zombie)",
      benchHeading: "2. Measured Benchmark (28 Background Saves · 36.2 MiB)",
      bm1Title: "Cold-Open Latency for Unrelated Session A",
      bmBefore1: "Before (waited behind 28 saves)",
      bmSlowBar: "26× slower",
      bmAfter1: "After #1143 (direct readonly)",
      bm1Win: "42× faster ✓",
      bm2Title: "Browser Disk Writes Executed (IndexedDB put)",
      bmBefore2: "Before (28 saves + 1 read-touch write)",
      bmAfter2: "After #1143 (coalesced latest state)",
      bm29: "29 writes",
      bm1: "1 write",
      bm2Win: "−96% writes ✓",
      guardHeading: "3. Watch Slow Save Overwrite Deleted Session B on Disk (Drag or Play)",
      zPlay: "▶ Play Zombie Race",
      zPause: "⏸ Pause",
      zm0: "① Save B enters pipe",
      zm35: "② 🗑️ Delete wipes B",
      zm75: "③ 💥 Slow save hits disk",
      zm95: "④ 🔄 UI reload",
      gfBadTitle: "Without Guard · Slow Save Rewrites Deleted B",
      gfGoodTitle: "PR #1143 · Cut Mid-Pipe + Delete Shield",
      stUi: "📱 Sidebar",
      stPipe: "⚙️ Background Save Pipe ⇢",
      stDisk: "💽 Disk",
      pktFlying: "📦 Save B",
      pktKilled: "✕ Dropped",
      uiA: "Session A",
      uiBAlive: "Session B",
      uiBDeleted: "🗑️ Deleted",
      uiBZombie: "👻 B Back!",
      diskBOld: "💾 B (old)",
      diskBWiped: "[ Empty ]",
      diskBZombie: "💥 B written!",
      diskBClean: "✨ Empty ✓",
      gateTag: "✂ cancelled",
      badReadback: "⇠ Disk reloads rewritten B back into UI!",
      goodReadback: "🛡️ Read B blocked · Disk stays empty ✓",
      pillBadPre: "Saving B...",
      pillBadMid: "Packet still flying!",
      pillBadBoom: "Zombie on Disk! ✗",
      pillGoodPre: "Saving B...",
      pillGoodSafe: "Cut & Clean ✓",
      evoHeading: "4. 55-Day Domino Evolution (How Fixing Freeze #1 Created Queue Lag #2)",
      evoNodes: [
        {
          date: "11-06 · #374",
          what: "Sync JSON.stringify",
          effect: "🥶 Froze UI main thread",
          tone: "is-bad"
        },
        {
          date: "11-15 · #566",
          what: "Chunked async save + 1 queue",
          effect: "🔒 Locked reads in queue against zombies",
          tone: "is-warn"
        },
        {
          date: "12-17 · #909",
          what: "Paged history cache added",
          effect: "📈 Save bursts multiplied",
          tone: "is-bad"
        },
        {
          date: "12-27 · #1012",
          what: "Capped page queue to 4",
          effect: "⚠️ Open session still queued at tail",
          tone: "is-warn"
        },
        {
          date: "12-31 · #1143",
          what: "Readonly lane + Map + Gate",
          effect: "✨ 2.8 ms instant & 0 zombies ✓",
          tone: "is-fix"
        }
      ],
      drawerSummary: "Code diff & benchmark table",
      codeBeforeH: "Before (Single Queue + Read-Write Touch)",
      codeAfterH: "After #1143 (Readonly + Delete Shield + Map)",
      tableCaption: "PR #1143 Behavior & Benchmark Summary",
      thMetric: "Scenario",
      thOld: "Before",
      thNew: "After (#1143)",
      tr1K: "Open Session A during 28-save burst on B",
      tr2K: "IndexedDB put() writes executed",
      tr3K: "Delete Session B while B is saving",
      tr3Old: "Waits in serial queue",
      tr3New: "Cancels in-flight B & hides B immediately"
    },
    zh: {
      docTitle: "PR #1143 缓存双车道交互演示 | PR Demos",
      skip: "跳转到主要内容",
      title: "PR #1143 · 后台存盘时不阻塞秒开缓存会话",
      prBtn: "PR #1143",
      simHeading: "1. 单车道堵车 vs 读写双车道分流（点击按钮实时操作）",
      btnBurst: "⚡ 后台会话 B 连存 6 次",
      btnOpenA: "👆 点击打开「会话 A」",
      btnDelB: "🗑️ 删除会话 B 并读 B",
      btnReplay: "▶ 播放排空对比",
      btnPause: "⏸ 暂停",
      bTitle: "修复前 · 单行串行队列",
      aTitle: "修复后 #1143 · 只读快车道 + 合并写盘",
      bLane: "唯一读写混合队列",
      bLaneSub: "读也要排队，且读一次还要写一次盘改时间",
      aLane1: "只读快车道 (readonly)",
      aLane1Sub: "零排队 · 零写盘 · 直接秒开",
      aLane2: "后台合并写车道",
      aLane2Sub: "同会话多次保存自动合并成 1 格",
      putsLabel: (n) => `写盘次数: ${n}`,
      bWait: (ms, pos) =>
        pos > 0
          ? `打开会话 A: 被堵在第 ${pos} 位 (~${ms} ms) ✗`
          : `打开会话 A: 等了 ${ms} ms 才打开 ✗`,
      bIdle: "打开会话 A: 点击上方按钮测试",
      aFast: "打开会话 A: 2.8 ms 秒开 (0 等待) ✓",
      aIdle: "打开会话 A: 随时秒开",
      chipWriteNow: (v) => `💾 正在写盘 B v${v}`,
      chipStale: (v) => `B v${v} (已过期仍硬写)`,
      chipLatest: (v, merged) =>
        merged > 1 ? `🔄 B v${v} (${merged}次合并为1次)` : `B v${v}`,
      chipReadStuck: (pos) => `😫 打开会话 A (堵在第${pos}位 + 写盘)`,
      chipReadDoneSlow: (ms) => `会话 A 终于打开 (耗时 ${ms} ms)`,
      chipReadFast: "🚀 打开会话 A → 2.8 ms 秒开 ✓",
      chipDelQueued: "🗑️ 删 B (也在排队)",
      chipCancelled: (v) => `✕ B v${v} 半路掐断丢弃`,
      chipShield: "🛡️ B 删除屏蔽门：读 B 直接返回空（防诈尸）✓",
      emptyLane: "车道空闲",
      legInflight: "当前正在落盘",
      legStale: "已被新消息覆盖的旧保存（修复前照样排队硬写 / 修复后直接合并省掉）",
      legLatest: "合并后的最新保存",
      legRead: "用户点击打开「会话 A」",
      legShield: "删会话防诈尸护栏",
      benchHeading: "2. 实测对比（后台 28 次密集保存 · 36.2 MiB 数据量）",
      bm1Title: "后台狂写 B 时，点击打开另一个缓存会话 A 的耗时",
      bmBefore1: "修复前（排在 28 次写盘后面傻等）",
      bmSlowBar: "比空闲时慢 26 倍",
      bmAfter1: "修复后 #1143（只读快车道直通）",
      bm1Win: "快 42 倍 ✓",
      bm2Title: "实际执行的浏览器磁盘写入次数 (IndexedDB put)",
      bmBefore2: "修复前（28 次全写 + 读 A 还顺手写 1 次）",
      bmAfter2: "修复后 #1143（自动合并同会话旧写入）",
      bm29: "29 次写盘",
      bm1: "1 次写盘",
      bm2Win: "减少 96% 写盘 ✓",
      guardHeading: "3. 后台慢写盘如何把刚删掉的会话「又写回磁盘」？（点播放或拖动滑块）",
      zPlay: "▶ 播放「删后写回」动画",
      zPause: "⏸ 暂停",
      zm0: "① B 进管道准备写盘",
      zm35: "② 🗑️ 用户删空磁盘 B",
      zm75: "③ 💥 慢数据包撞进空磁盘",
      zm95: "④ 🔄 界面重新读出 B",
      gfBadTitle: "无护栏直接拆开 · 管道余孽把空磁盘重新填上",
      gfGoodTitle: "PR #1143 · 半路闸门掐断 + 读取屏蔽",
      stUi: "📱 会话列表",
      stPipe: "⚙️ 后台写盘管道 ⇢",
      stDisk: "💽 本地磁盘",
      pktFlying: "📦 B 快照",
      pktKilled: "✕ 已丢弃",
      uiA: "会话 A",
      uiBAlive: "会话 B",
      uiBDeleted: "🗑️ 已删消失",
      uiBZombie: "👻 B 诈尸!",
      diskBOld: "💾 B 缓存",
      diskBWiped: "[ 空 · 已删 ]",
      diskBZombie: "💥 B 又被写回!",
      diskBClean: "✨ 保持为空 ✓",
      gateTag: "✂ 半路掐断",
      badReadback: "⇠ 磁盘把刚被重新写回来的 B 又读回界面！",
      goodReadback: "🛡️ 管道已掐断 · 磁盘干干净净 ✓",
      pillBadPre: "后台打包中...",
      pillBadMid: "⚠️ 管道里的包还在飞!",
      pillBadBoom: "已删数据被写回! ✗",
      pillGoodPre: "后台打包中...",
      pillGoodSafe: "半路掐断 · 零诈尸 ✓",
      evoHeading: "4. 55 天演进多米诺骨牌（修上一个卡顿如何埋下了下一个卡顿）",
      evoNodes: [
        {
          date: "11-06 · #374",
          what: "初版同步打包落盘",
          effect: "🥶 长对话直接冻住界面",
          tone: "is-bad"
        },
        {
          date: "11-15 · #566",
          what: "改分块异步 + 全局单行锁",
          effect: "🔒 为防诈尸把「读」也锁进队列",
          tone: "is-warn"
        },
        {
          date: "12-17 · #909",
          what: "上线长会话分页缓存",
          effect: "📈 后台写盘数量成倍暴增",
          tone: "is-bad"
        },
        {
          date: "12-27 · #1012",
          what: "仅给写分页加 4 页上限",
          effect: "⚠️ 打开会话仍堵在单行队尾",
          tone: "is-warn"
        },
        {
          date: "12-31 · #1143",
          what: "只读快车道 + 合并写 + 闸门",
          effect: "✨ 2.8ms 秒开且零诈尸 ✓",
          tone: "is-fix"
        }
      ],
      drawerSummary: "展开核心代码对比与实测数据表",
      codeBeforeH: "修复前（读写全挤单队列 + 读时顺带写盘）",
      codeAfterH: "修复后 #1143（只读事务 + 删除护栏 + Map 合并）",
      tableCaption: "PR #1143 行为与实测指标汇总",
      thMetric: "测试场景",
      thOld: "修复前",
      thNew: "修复后 (#1143)",
      tr1K: "后台 B 连续 28 次写入时打开已缓存的会话 A",
      tr2K: "浏览器实际落盘写入次数 (put)",
      tr3K: "会话 B 正在存盘时用户点击删除 B",
      tr3Old: "排在所有写入后面串行等待",
      tr3New: "立即掐断 B 在途写盘并在读取侧屏蔽 B"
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

  // Initial pre-populated visual state showing a 6-save burst on B + clicking Open A!
  const state = {
    lang: detectInitialLang(),
    versionCounter: 6,
    // Before single queue items: { kind: 'b-save' | 'open-a' | 'del-b', ver?: number, stale?: boolean }
    beforeQueue: [
      { kind: "b-save", ver: 1, stale: true },
      { kind: "b-save", ver: 2, stale: true },
      { kind: "b-save", ver: 3, stale: true },
      { kind: "b-save", ver: 4, stale: true },
      { kind: "b-save", ver: 5, stale: true },
      { kind: "b-save", ver: 6, stale: false },
      { kind: "open-a" }
    ],
    beforeDiskPuts: 7,
    beforeOpenADoneMs: null,

    // After dual lanes:
    afterInFlight: { ver: 1, cancelled: false },
    afterCoalesced: { ver: 6, mergedCount: 5 },
    afterFastLaneOpenA: true,
    afterDeleteShieldB: false,
    afterDiskPuts: 2,

    timerId: null,

    // Section 3 continuous timeline (0..100), defaulting to 92 so the full zombie write-back is visible at a glance,
    // and clicking Play animates smoothly from 0 -> 100!
    zombieProgress: 92,
    zombieRafId: null
  };

  const zombieSlider = document.getElementById("zombie-slider");
  const zombiePlayBtn = document.getElementById("btn-zombie-play");

  function updateZombieRangeFallback() {
    if (typeof CSS !== "undefined" && !CSS.supports("accent-color", "auto")) {
      zombieSlider.style.setProperty("--progress", `${zombieSlider.value}%`);
    }
  }

  function stopZombieAnim() {
    if (state.zombieRafId !== null) {
      cancelAnimationFrame(state.zombieRafId);
      state.zombieRafId = null;
    }
  }

  function toggleZombieAnim() {
    if (state.zombieRafId !== null) {
      stopZombieAnim();
      render();
      return;
    }
    if (state.zombieProgress >= 99) {
      state.zombieProgress = 0;
      zombieSlider.value = "0";
      updateZombieRangeFallback();
    }
    let lastTs = null;
    const durationMs = 3600; // 3.6s smooth traversal across 0 -> 100
    function step(ts) {
      if (lastTs === null) lastTs = ts;
      const dt = ts - lastTs;
      lastTs = ts;
      state.zombieProgress = Math.min(100, state.zombieProgress + (dt / durationMs) * 100);
      zombieSlider.value = String(Math.round(state.zombieProgress));
      updateZombieRangeFallback();
      renderZombieMachine(I18N[state.lang]);
      if (state.zombieProgress < 100) {
        state.zombieRafId = requestAnimationFrame(step);
      } else {
        state.zombieRafId = null;
        render();
      }
    }
    state.zombieRafId = requestAnimationFrame(step);
    render();
  }

  function stopDrain() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function recomputeBeforeStaleFlags() {
    let seenLatestB = false;
    for (let i = state.beforeQueue.length - 1; i >= 0; i--) {
      const it = state.beforeQueue[i];
      if (it.kind === "b-save") {
        it.stale = seenLatestB;
        seenLatestB = true;
      }
    }
  }

  function triggerBurst6() {
    stopDrain();
    state.afterDeleteShieldB = false;
    const startV = state.versionCounter + 1;
    for (let i = 0; i < 6; i++) {
      state.versionCounter = startV + i;
      state.beforeQueue.push({ kind: "b-save", ver: state.versionCounter, stale: false });
      state.beforeDiskPuts += 1;
    }
    recomputeBeforeStaleFlags();

    if (!state.afterInFlight || state.afterInFlight.cancelled) {
      state.afterInFlight = { ver: startV, cancelled: false };
      state.afterCoalesced = { ver: startV + 5, mergedCount: 5 };
      state.afterDiskPuts += 2;
    } else {
      const prevMerged = state.afterCoalesced ? state.afterCoalesced.mergedCount : 0;
      state.afterCoalesced = {
        ver: startV + 5,
        mergedCount: prevMerged + 6
      };
      if (prevMerged === 0) state.afterDiskPuts += 1;
    }
    render();
  }

  function triggerOpenA() {
    stopDrain();
    state.beforeOpenADoneMs = null;
    if (!state.beforeQueue.some((x) => x.kind === "open-a")) {
      state.beforeQueue.push({ kind: "open-a" });
      state.beforeDiskPuts += 1; // Old read also executed store.put({ touched })!
    }
    state.afterFastLaneOpenA = true;
    render();
  }

  function triggerDeleteB() {
    stopDrain();
    state.beforeQueue.push({ kind: "del-b" });
    if (state.afterInFlight) {
      state.afterInFlight.cancelled = true;
    }
    state.afterCoalesced = null;
    state.afterDeleteShieldB = true;
    render();
  }

  function resetToDefaultRace() {
    state.versionCounter = 6;
    state.beforeQueue = [
      { kind: "b-save", ver: 1, stale: true },
      { kind: "b-save", ver: 2, stale: true },
      { kind: "b-save", ver: 3, stale: true },
      { kind: "b-save", ver: 4, stale: true },
      { kind: "b-save", ver: 5, stale: true },
      { kind: "b-save", ver: 6, stale: false },
      { kind: "open-a" }
    ];
    state.beforeDiskPuts = 7;
    state.beforeOpenADoneMs = null;
    state.afterInFlight = { ver: 1, cancelled: false };
    state.afterCoalesced = { ver: 6, mergedCount: 5 };
    state.afterFastLaneOpenA = true;
    state.afterDeleteShieldB = false;
    state.afterDiskPuts = 2;
  }

  function toggleReplayDrain() {
    if (state.timerId !== null) {
      stopDrain();
      render();
      return;
    }
    if (state.beforeQueue.length <= 1) {
      resetToDefaultRace();
      render();
    }
    let elapsedSteps = 0;
    const initialAhead = Math.max(
      1,
      state.beforeQueue.findIndex((x) => x.kind === "open-a")
    );

    state.timerId = setInterval(() => {
      elapsedSteps += 1;
      if (state.beforeQueue.length > 0) {
        const popped = state.beforeQueue.shift();
        if (popped && popped.kind === "open-a") {
          state.beforeOpenADoneMs = initialAhead * 20;
        }
      }
      if (state.afterInFlight && !state.afterInFlight.cancelled) {
        if (state.afterCoalesced) {
          state.afterInFlight = { ver: state.afterCoalesced.ver, cancelled: false };
          state.afterCoalesced = null;
        } else {
          state.afterInFlight = null;
        }
      } else if (state.afterInFlight && state.afterInFlight.cancelled) {
        state.afterInFlight = null;
      }

      if (state.beforeQueue.length === 0 && !state.afterInFlight) {
        stopDrain();
      }
      render();
    }, 520);
    render();
  }

  function makeChip(text, cls) {
    const span = document.createElement("span");
    span.className = "q-item " + cls;
    span.textContent = text;
    return span;
  }

  function makeArrow() {
    const s = document.createElement("span");
    s.className = "lane-arrow";
    s.setAttribute("aria-hidden", "true");
    s.textContent = "◀";
    return s;
  }

  function renderZombieMachine(t) {
    const p = state.zombieProgress;
    zombiePlayBtn.textContent = state.zombieRafId !== null ? t.zPause : t.zPlay;

    document.getElementById("zm-0").textContent = t.zm0;
    document.getElementById("zm-35").textContent = t.zm35;
    document.getElementById("zm-75").textContent = t.zm75;
    document.getElementById("zm-95").textContent = t.zm95;
    document.getElementById("zm-0").className = "zm is-reached";
    document.getElementById("zm-35").className = "zm" + (p >= 35 ? " is-reached" : "");
    document.getElementById("zm-75").className = "zm" + (p >= 75 ? " is-reached" : "");
    document.getElementById("zm-95").className = "zm" + (p >= 90 ? " is-reached" : "");

    document.getElementById("st-ui-1").textContent = t.stUi;
    document.getElementById("st-ui-2").textContent = t.stUi;
    document.getElementById("ui-a-1").textContent = t.uiA;
    document.getElementById("ui-a-2").textContent = t.uiA;
    document.getElementById("st-pipe-1").textContent = t.stPipe;
    document.getElementById("st-pipe-2").textContent = t.stPipe;
    document.getElementById("st-disk-1").textContent = t.stDisk;
    document.getElementById("st-disk-2").textContent = t.stDisk;
    document.getElementById("good-gate-tag").textContent = t.gateTag;
    document.getElementById("bad-readback-txt").textContent = t.badReadback;
    document.getElementById("good-readback-txt").textContent = t.goodReadback;

    const badUiB = document.getElementById("bad-ui-b");
    const goodUiB = document.getElementById("good-ui-b");
    const badDiskB = document.getElementById("bad-disk-b");
    const goodDiskB = document.getElementById("good-disk-b");
    const badPkt = document.getElementById("bad-packet");
    const goodPkt = document.getElementById("good-packet");
    const goodGate = document.getElementById("good-gate");
    const badReadback = document.getElementById("bad-readback");
    const goodReadback = document.getElementById("good-readback");
    const badPill = document.getElementById("gf-bad-pill");
    const goodPill = document.getElementById("gf-good-pill");

    if (p < 35) {
      // Phase 1: Packet enters pipe (0 -> 44%), B still exists on UI and Disk
      const x = (p / 35) * 44;
      badPkt.style.setProperty("--pkt-x", x.toFixed(1));
      badPkt.className = "save-packet";
      badPkt.textContent = t.pktFlying;

      goodPkt.style.setProperty("--pkt-x", x.toFixed(1));
      goodPkt.className = "save-packet";
      goodPkt.textContent = t.pktFlying;
      goodGate.hidden = true;

      badUiB.className = "ui-slot slot-normal";
      badUiB.textContent = t.uiBAlive;
      goodUiB.className = "ui-slot slot-normal";
      goodUiB.textContent = t.uiBAlive;

      badDiskB.className = "disk-slot slot-normal";
      badDiskB.textContent = t.diskBOld;
      goodDiskB.className = "disk-slot slot-normal";
      goodDiskB.textContent = t.diskBOld;

      badReadback.hidden = true;
      goodReadback.hidden = true;
      badPill.textContent = t.pillBadPre;
      goodPill.textContent = t.pillGoodPre;
    } else if (p < 75) {
      // Phase 2: User deleted B! Disk slot B is wiped empty!
      // Bad packet keeps flying (44% -> 179%) toward empty disk; Good packet is cut at gate (44%)!
      const badX = 44 + ((p - 35) / 40) * (179 - 44);
      badPkt.style.setProperty("--pkt-x", badX.toFixed(1));
      badPkt.className = "save-packet";
      badPkt.textContent = t.pktFlying;

      goodPkt.style.setProperty("--pkt-x", "44");
      goodPkt.className = "save-packet is-killed";
      goodPkt.textContent = t.pktKilled;
      goodGate.hidden = false;

      badUiB.className = "ui-slot slot-wiped";
      badUiB.textContent = t.uiBDeleted;
      goodUiB.className = "ui-slot slot-wiped";
      goodUiB.textContent = t.uiBDeleted;

      badDiskB.className = "disk-slot slot-wiped";
      badDiskB.textContent = t.diskBWiped;
      goodDiskB.className = "disk-slot slot-clean";
      goodDiskB.textContent = t.diskBClean;

      badReadback.hidden = true;
      goodReadback.hidden = false;
      badPill.textContent = t.pillBadMid;
      goodPill.textContent = t.pillGoodSafe;
    } else {
      // Phase 3 & 4 (p >= 75): Slow packet slams into wiped Disk slot B and writes B BACK!
      badPkt.style.setProperty("--pkt-x", "178");
      badPkt.className = "save-packet is-landed";
      badPkt.textContent = "📦⇢💥";

      goodPkt.style.setProperty("--pkt-x", "44");
      goodPkt.className = "save-packet is-killed";
      goodPkt.textContent = t.pktKilled;
      goodGate.hidden = false;

      badDiskB.className = "disk-slot slot-zombie";
      badDiskB.textContent = t.diskBZombie;
      goodDiskB.className = "disk-slot slot-clean";
      goodDiskB.textContent = t.diskBClean;

      if (p >= 90) {
        badUiB.className = "ui-slot slot-zombie";
        badUiB.textContent = t.uiBZombie;
        badReadback.hidden = false;
      } else {
        badUiB.className = "ui-slot slot-wiped";
        badUiB.textContent = t.uiBDeleted;
        badReadback.hidden = true;
      }

      goodUiB.className = "ui-slot slot-wiped";
      goodUiB.textContent = t.uiBDeleted;
      goodReadback.hidden = false;

      badPill.textContent = t.pillBadBoom;
      goodPill.textContent = t.pillGoodSafe;
    }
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

    document.getElementById("sim-heading").textContent = t.simHeading;
    document.getElementById("btn-burst").textContent = t.btnBurst;
    document.getElementById("btn-open-a").textContent = t.btnOpenA;
    document.getElementById("btn-del-b").textContent = t.btnDelB;
    document.getElementById("btn-replay").textContent =
      state.timerId !== null ? t.btnPause : t.btnReplay;

    document.getElementById("b-title").textContent = t.bTitle;
    document.getElementById("a-title").textContent = t.aTitle;
    document.getElementById("b-lane-label").textContent = t.bLane;
    document.getElementById("b-lane-sub").textContent = t.bLaneSub;
    document.getElementById("a-lane1-label").textContent = t.aLane1;
    document.getElementById("a-lane1-sub").textContent = t.aLane1Sub;
    document.getElementById("a-lane2-label").textContent = t.aLane2;
    document.getElementById("a-lane2-sub").textContent = t.aLane2Sub;

    document.getElementById("b-puts").textContent = t.putsLabel(state.beforeDiskPuts);
    document.getElementById("a-puts").textContent = t.putsLabel(state.afterDiskPuts);

    // Render Before single tunnel
    const bTunnel = document.getElementById("b-tunnel");
    bTunnel.innerHTML = "";
    const openAIdx = state.beforeQueue.findIndex((x) => x.kind === "open-a");

    if (state.beforeQueue.length === 0) {
      if (state.beforeOpenADoneMs !== null) {
        bTunnel.appendChild(
          makeChip(t.chipReadDoneSlow(state.beforeOpenADoneMs), "is-read-stuck")
        );
      } else {
        bTunnel.appendChild(makeChip(t.emptyLane, "is-stale"));
      }
    } else {
      state.beforeQueue.forEach((item, idx) => {
        if (idx > 0) bTunnel.appendChild(makeArrow());
        if (item.kind === "b-save") {
          if (idx === 0) {
            bTunnel.appendChild(makeChip(t.chipWriteNow(item.ver), "is-inflight"));
          } else if (item.stale) {
            bTunnel.appendChild(makeChip(t.chipStale(item.ver), "is-stale"));
          } else {
            bTunnel.appendChild(makeChip(t.chipLatest(item.ver, 1), "is-latest"));
          }
        } else if (item.kind === "open-a") {
          bTunnel.appendChild(makeChip(t.chipReadStuck(idx + 1), "is-read-stuck"));
        } else if (item.kind === "del-b") {
          bTunnel.appendChild(makeChip(t.chipDelQueued, "is-shield"));
        }
      });
    }

    const bLat = document.getElementById("b-latency");
    if (openAIdx >= 0) {
      bLat.textContent = t.bWait((openAIdx + 1) * 18, openAIdx + 1);
    } else if (state.beforeOpenADoneMs !== null) {
      bLat.textContent = t.bWait(state.beforeOpenADoneMs, 0);
    } else {
      bLat.textContent = t.bIdle;
    }

    // Render After Fast Lane
    const aFast = document.getElementById("a-fast-tunnel");
    aFast.innerHTML = "";
    if (state.afterFastLaneOpenA) {
      aFast.appendChild(makeChip(t.chipReadFast, "is-read-fast"));
    }
    if (state.afterDeleteShieldB) {
      aFast.appendChild(makeChip(t.chipShield, "is-shield"));
    }
    if (!state.afterFastLaneOpenA && !state.afterDeleteShieldB) {
      aFast.appendChild(makeChip(t.emptyLane, "is-stale"));
    }
    document.getElementById("a-latency").textContent = state.afterFastLaneOpenA
      ? t.aFast
      : t.aIdle;

    // Render After Coalesced Write Lane
    const aWrite = document.getElementById("a-write-tunnel");
    aWrite.innerHTML = "";
    if (!state.afterInFlight && !state.afterCoalesced) {
      aWrite.appendChild(makeChip(t.emptyLane, "is-stale"));
    } else {
      if (state.afterInFlight) {
        aWrite.appendChild(
          state.afterInFlight.cancelled
            ? makeChip(t.chipCancelled(state.afterInFlight.ver), "is-cancelled")
            : makeChip(t.chipWriteNow(state.afterInFlight.ver), "is-inflight")
        );
      }
      if (state.afterCoalesced) {
        if (state.afterInFlight) aWrite.appendChild(makeArrow());
        aWrite.appendChild(
          makeChip(
            t.chipLatest(state.afterCoalesced.ver, state.afterCoalesced.mergedCount),
            "is-latest"
          )
        );
      }
    }

    // Legends & Benchmark & Guard diagram
    document.getElementById("leg-inflight").textContent = t.legInflight;
    document.getElementById("leg-stale").textContent = t.legStale;
    document.getElementById("leg-latest").textContent = t.legLatest;
    document.getElementById("leg-read").textContent = t.legRead;
    document.getElementById("leg-shield").textContent = t.legShield;

    document.getElementById("bench-heading").textContent = t.benchHeading;
    document.getElementById("bm1-title").textContent = t.bm1Title;
    document.getElementById("bm-before-1").textContent = t.bmBefore1;
    document.getElementById("bm-slow-bar").textContent = t.bmSlowBar;
    document.getElementById("bm-after-1").textContent = t.bmAfter1;
    document.getElementById("bm1-win").textContent = t.bm1Win;
    document.getElementById("bm2-title").textContent = t.bm2Title;
    document.getElementById("bm-before-2").textContent = t.bmBefore2;
    document.getElementById("bm-after-2").textContent = t.bmAfter2;
    document.getElementById("bm-29").textContent = t.bm29;
    document.getElementById("bm-1").textContent = t.bm1;
    document.getElementById("bm2-win").textContent = t.bm2Win;

    document.getElementById("guard-heading").textContent = t.guardHeading;
    document.getElementById("gf-bad-title").textContent = t.gfBadTitle;
    document.getElementById("gf-good-title").textContent = t.gfGoodTitle;
    renderZombieMachine(t);

    document.getElementById("evo-heading").textContent = t.evoHeading;
    const evoTrack = document.getElementById("evo-track");
    evoTrack.innerHTML = "";
    for (const n of t.evoNodes) {
      const li = document.createElement("li");
      li.className = "evo-node " + n.tone;
      const d = document.createElement("span");
      d.className = "evo-date";
      d.textContent = n.date;
      const w = document.createElement("span");
      w.className = "evo-what";
      w.textContent = n.what;
      const ef = document.createElement("span");
      ef.className = "evo-effect";
      ef.textContent = n.effect;
      li.append(d, w, ef);
      evoTrack.appendChild(li);
    }

    document.getElementById("drawer-summary").textContent = t.drawerSummary;
    document.getElementById("code-before-h").textContent = t.codeBeforeH;
    document.getElementById("code-after-h").textContent = t.codeAfterH;
    document.getElementById("table-caption").textContent = t.tableCaption;
    document.getElementById("th-metric").textContent = t.thMetric;
    document.getElementById("th-old").textContent = t.thOld;
    document.getElementById("th-new").textContent = t.thNew;
    document.getElementById("tr1-k").textContent = t.tr1K;
    document.getElementById("tr2-k").textContent = t.tr2K;
    document.getElementById("tr3-k").textContent = t.tr3K;
    document.getElementById("tr3-old").textContent = t.tr3Old;
    document.getElementById("tr3-new").textContent = t.tr3New;
  }

  document.getElementById("btn-burst").addEventListener("click", triggerBurst6);
  document.getElementById("btn-open-a").addEventListener("click", triggerOpenA);
  document.getElementById("btn-del-b").addEventListener("click", triggerDeleteB);
  document.getElementById("btn-replay").addEventListener("click", toggleReplayDrain);

  zombieSlider.addEventListener("input", () => {
    stopZombieAnim();
    state.zombieProgress = Number(zombieSlider.value);
    updateZombieRangeFallback();
    renderZombieMachine(I18N[state.lang]);
  });

  zombiePlayBtn.addEventListener("click", toggleZombieAnim);

  document.getElementById("lang-zh").addEventListener("click", () => {
    state.lang = "zh";
    render();
  });

  document.getElementById("lang-en").addEventListener("click", () => {
    state.lang = "en";
    render();
  });

  zombieSlider.value = String(state.zombieProgress);
  updateZombieRangeFallback();
  render();
})();

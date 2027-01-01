(function () {
  "use strict";

  // Authentic raw byte arrays generated directly from Python iconv/codecs
  const FILES = [
    {
      id: "cn-gb18030",
      trueEncoding: "gb18030",
      enName: "🇨🇳 expense_cn.csv",
      zhName: "🇨🇳 国内Excel报销单.csv",
      tag: "GB18030 (63 B)",
      bytes: new Uint8Array([
        208, 213, 195, 251, 44, 178, 191, 195, 197, 44, 177, 168, 207, 250, 189, 240, 182, 238, 10,
        193, 214, 207, 254, 44, 215, 192, 195, 230, 209, 208, 183, 162, 44, 129, 48, 132, 54, 49, 50, 56, 48, 10,
        179, 194, 196, 172, 44, 187, 249, 180, 161, 188, 220, 185, 185, 44, 129, 48, 132, 54, 57, 54, 48
      ])
    },
    {
      id: "jp-sjis",
      trueEncoding: "shift_jis",
      enName: "🇯🇵 sales_jp.csv",
      zhName: "🇯🇵 日本売上表.csv",
      tag: "Shift_JIS (58 B)",
      bytes: new Uint8Array([
        146, 83, 147, 150, 142, 210, 44, 149, 148, 143, 144, 44, 148, 132, 143, 227, 139, 224, 138, 122, 10,
        141, 178, 147, 161, 44, 138, 74, 148, 173, 149, 148, 44, 92, 52, 56, 48, 48, 48, 10,
        151, 233, 150, 216, 44, 144, 221, 140, 118, 149, 148, 44, 92, 51, 50, 53, 48, 48
      ])
    },
    {
      id: "fr-win1252",
      trueEncoding: "windows-1252",
      enName: "🇫🇷 menu_fr.csv",
      zhName: "🇫🇷 法语甜点菜单.csv",
      tag: "Windows-1252 (83 B)",
      bytes: new Uint8Array([
        65, 114, 116, 105, 99, 108, 101, 44, 67, 97, 116, 233, 103, 111, 114, 105, 101, 44, 80, 114, 105, 120, 10,
        67, 114, 232, 109, 101, 32, 98, 114, 251, 108, 233, 101, 44, 80, 226, 116, 105, 115, 115, 101, 114, 105, 101, 44, 54, 46, 53, 48, 32, 128, 10,
        67, 97, 102, 233, 32, 108, 105, 233, 103, 101, 111, 105, 115, 44, 66, 111, 105, 115, 115, 111, 110, 115, 44, 52, 46, 56, 48, 32, 128
      ])
    },
    {
      id: "fake-png",
      trueEncoding: null,
      enName: "🖼️ renamed_image.csv",
      zhName: "🖼️ 改了后缀的PNG图片.csv",
      tag: "Binary PNG (0x00)",
      bytes: new Uint8Array([
        137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 1, 0, 0, 0, 1, 0, 8, 6
      ])
    }
  ];

  const ENCODING_OPTIONS = [
    { value: "utf-8", label: "UTF-8" },
    { value: "gb18030", label: "GB18030" },
    { value: "shift_jis", label: "Shift_JIS" },
    { value: "windows-1252", label: "Windows-1252" }
  ];

  const LOCALES = [
    { value: "zh-CN", label: "中文 (zh-CN)" },
    { value: "ja-JP", label: "日本語 (ja-JP)" },
    { value: "en-US", label: "English (en-US)" }
  ];

  const utf8Fatal = new TextDecoder("utf-8", { fatal: true });
  const gbFatal = new TextDecoder("gb18030", { fatal: true });
  const sjisFatal = new TextDecoder("shift_jis", { fatal: true });
  const win1252 = new TextDecoder("windows-1252");

  const manualDecoders = {
    "utf-8": new TextDecoder("utf-8"),
    gb18030: new TextDecoder("gb18030"),
    shift_jis: new TextDecoder("shift_jis"),
    "windows-1252": win1252
  };

  function tryDecode(dec, bytes) {
    try {
      const txt = dec.decode(bytes);
      return txt.includes("\0") ? undefined : txt;
    } catch {
      return undefined;
    }
  }

  /**
   * Exact port of `decodeCsvBytes` from `packages/components/src/services/csv-preview.ts` (#1151).
   */
  function decodeCsvBytes(data, options) {
    if (data.includes(0)) return undefined;
    if (options && options.encoding) {
      const txt = manualDecoders[options.encoding].decode(data);
      return txt.includes("\0") ? undefined : { text: txt, encoding: options.encoding, manual: true };
    }
    const strict = tryDecode(utf8Fatal, data);
    if (strict !== undefined) return { text: strict, encoding: "utf-8", manual: false };

    const lang = ((options && options.locale) || "en-US").toLowerCase();
    if (lang.startsWith("zh")) {
      const gb = tryDecode(gbFatal, data);
      if (gb !== undefined) return { text: gb, encoding: "gb18030", manual: false };
    } else if (lang.startsWith("ja")) {
      const sj = tryDecode(sjisFatal, data);
      if (sj !== undefined) return { text: sj, encoding: "shift_jis", manual: false };
    }
    const w = tryDecode(win1252, data);
    return w !== undefined ? { text: w, encoding: "windows-1252", manual: false } : undefined;
  }

  /**
   * Exact port of `parseCsvPreview` from `csv-preview.ts`.
   */
  function parseCsvPreview(text) {
    const rows = [];
    let columnCount = 0;
    let cursor = text.startsWith("\uFEFF") ? 1 : 0;
    while (cursor < text.length && rows.length < 200) {
      const row = [];
      for (;;) {
        if (text[cursor] === '"') {
          const start = ++cursor;
          let close = text.indexOf('"', start);
          while (close !== -1 && text[close + 1] === '"') close = text.indexOf('"', close + 2);
          if (close === -1) throw new Error("Unterminated quote");
          row.push(text.slice(start, close).replaceAll('""', '"'));
          cursor = close + 1;
        } else {
          const start = cursor;
          while (cursor < text.length && !'",\r\n'.includes(text[cursor])) cursor++;
          row.push(text.slice(start, cursor));
        }
        const sep = text[cursor];
        if (sep === ",") {
          cursor++;
          continue;
        }
        if (sep === "\r") cursor += text[cursor + 1] === "\n" ? 2 : 1;
        else if (sep === "\n") cursor++;
        break;
      }
      rows.push(row);
      columnCount = Math.max(columnCount, row.length);
    }
    return { rows, columnCount };
  }

  const I18N = {
    en: {
      docTitle: "PR #1151 CSV Encoding & Single-Row Demo | PR Demos",
      skip: "Skip to main content",
      title: "PR #1151 · CSV Regional Encodings & Single-Row Tables",
      prBtn: "PR #1151",
      c1Heading: "1. Same Raw Bytes on Disk → Live Browser TextDecoder Lens",
      localeCap: "App UI Locale:",
      hexTitle: "Raw File Bytes on Disk (first 26 bytes — unchanged across clicks!)",
      hlComma: "0x2C comma (,)",
      hlHigh: ">0x7F regional byte",
      hlNull: "0x00 binary null",
      beforeTitle: "Before · Strict UTF-8 Only",
      afterTitle: "After #1151 · Auto-Fallback + 1-Click Switcher",
      tabTable: "Table",
      tabSource: "Source",
      encHint: "1-Click Encoding Bar (try clicking wrong vs right!):",
      beforeCrash: "❌ Preview is unavailable for this file (UTF-8 fatal error)",
      binaryBlockedOld: "🛡️ Rejected binary file (invalid UTF-8)",
      binaryBlockedNew: "🛡️ Rejected binary file (0x00 null byte guard — switcher hidden ✓)",
      pillCrash: "Unavailable ✗",
      pillBlocked: "Binary Blocked ✓",
      pillClean: "Clean Decode ✓",
      pillMojibake: (trueLabel) => `Mojibake! Click ${trueLabel} 👆`,
      autoNote: (enc, isManual) =>
        isManual ? `Manual override: ${enc.toUpperCase()}` : `Auto-selected: ${enc.toUpperCase()}`,
      mojibakeHint: (curEnc, trueEnc) =>
        `⚠️ Decoded ${trueEnc.toUpperCase()} bytes using ${curEnc.toUpperCase()} → real mojibake! Click "${trueEnc.toUpperCase()}" above to fix in 1 click.`,
      c2Heading: "2. Single-Row CSV: Swallowed into Header vs. Normal Row",
      rows1Btn: "1-Row CSV (No Header)",
      rows3Btn: "3-Row CSV (With Header)",
      rawCsvLabel: "CSV file:",
      rbTitle: "Before · Always Slices Row 1 into <thead>",
      raTitle: "After #1151 · <thead> Only When rows.length > 1",
      rbPill1: "0 Data Rows! ✗",
      rbPill3: "2 Data Rows ✓",
      raPill1: "1 Data Row ✓",
      raPill3: "2 Data Rows ✓",
      emptyBodyAlert: "⚠ <tbody> has 0 rows — the only record was trapped inside the grey sticky header!",
      c3Heading: "3. 41-Day Git Evolution",
      evo: [
        ["11-21 · #635", "Added 41-line CSV preview: fatal UTF-8 only & row 0 hardcoded as <thead>", false],
        ["11-28 · #705", "Unified Preview & Source tabs, but regional CSVs still crashed", false],
        ["01-01 · #1151", "Locale fallback + 1-click encoding bar synced across Table/Source + 1-row table fix ✓", true]
      ],
      drawerSummary: "Code diff & encoding matrix",
      codeBH: "Before (#635)",
      codeAH: "After (#1151)",
      tableCaption: "CSV Decoding Behavior Across Regional & Binary Files",
      thFile: "Sample File",
      thBefore: "Before",
      thAuto: "After #1151 (Auto)",
      thSwitch: "After #1151 (1-Click Bar)"
    },
    zh: {
      docTitle: "PR #1151 CSV 编码透视与单行表格交互演示 | PR Demos",
      skip: "跳转到主要内容",
      title: "PR #1151 · CSV 多国编码一键切换与单行表格修复",
      prBtn: "PR #1151",
      c1Heading: "1. 同一串原始字节 ── 切换不同编码滤镜（浏览器真实 TextDecoder 实时解码）",
      localeCap: "模拟当前界面语言：",
      hexTitle: "磁盘上的原始十六进制字节（前 26 字节 —— 无论怎么切编码，底层字节完全不变）",
      hlComma: "0x2C 逗号 (,)",
      hlHigh: ">0x7F 多国字符字节",
      hlNull: "0x00 二进制空字节",
      beforeTitle: "修复前 · 写死只认严格 UTF-8",
      afterTitle: "修复后 #1151 · 自动回退 + 一键切编码条",
      tabTable: "表格预览",
      tabSource: "源码视图",
      encHint: "点选切换编码（故意点错就能看到真乱码！）：",
      beforeCrash: "❌ 此文件无法预览（UTF-8 解码直接报错崩溃）",
      binaryBlockedOld: "🛡️ 非法 UTF-8 已拦截",
      binaryBlockedNew: "🛡️ 检测到 0x00 空字节：精准识别为二进制假文件，隐藏编码条并拒绝乱码渲染 ✓",
      pillCrash: "无法预览 ✗",
      pillBlocked: "二进制已拦截 ✓",
      pillClean: "解码正常 ✓",
      pillMojibake: (trueLabel) => `串味乱码! 点 ${trueLabel} 👆`,
      autoNote: (enc, isManual) =>
        isManual ? `手动指定: ${enc.toUpperCase()}` : `按语言自动回退: ${enc.toUpperCase()}`,
      mojibakeHint: (curEnc, trueEnc) =>
        `⚠️ 当前正拿 ${curEnc.toUpperCase()} 硬解 ${trueEnc.toUpperCase()} 字节（比如中文界面打开日本 CSV 会串味成怪汉字）—— 点上方「${trueEnc.toUpperCase()}」一秒恢复！`,
      c2Heading: "2. 单行 CSV 对比：唯一一行被当成表头吃掉 vs. 正常作为数据行显示",
      rows1Btn: "⚡ 只有 1 行记录的 CSV",
      rows3Btn: "📄 多行 CSV（含表头）",
      rawCsvLabel: "文件内容：",
      rbTitle: "修复前 · 无脑把第 1 行塞进灰表头 <thead>",
      raTitle: "修复后 #1151 · 总行数 > 1 才画灰表头",
      rbPill1: "正文 0 行数据! ✗",
      rbPill3: "正文 2 行数据 ✓",
      raPill1: "正文 1 行数据 ✓",
      raPill3: "正文 2 行数据 ✓",
      emptyBodyAlert: "⚠ 下方 <tbody> 数据区是 0 行 —— 唯一那条记录被吸进灰底表头栏吃掉了！",
      c3Heading: "3. 41 天演进时间线",
      evo: [
        ["11-21 · #635", "上线 41 行轻量 CSV 预览：写死严格 UTF-8，且固定拿第 1 行当表头", false],
        ["11-28 · #705", "统一「预览 / 源码」双视图，但国内 Excel / 日文 / 西欧导出的 CSV 依然直接报错", false],
        ["01-01 · #1151", "按界面语言自动回退 + 顶部一键切编码同步表格与源码 + 单行 CSV 保底 ✓", true]
      ],
      drawerSummary: "展开核心代码对比与编码矩阵表",
      codeBH: "修复前 (#635)",
      codeAH: "修复后 (#1151)",
      tableCaption: "不同来源 CSV 文件在修复前后的解码行为对照",
      thFile: "文件样本",
      thBefore: "修复前",
      thAuto: "修复后（自动识别）",
      thSwitch: "修复后（一键切换条）"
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

  const initLang = detectInitialLang();

  const state = {
    lang: initLang,
    simLocale: initLang === "zh" ? "zh-CN" : "en-US",
    fileId: "jp-sjis", // Start on JP Shift_JIS under zh-CN (or CN GB18030 under en-US) so 1-click rescue shines immediately!
    manualEncoding: null,
    viewMode: "table", // 'table' | 'source'
    singleRowMode: true
  };
  if (state.lang === "en") {
    state.fileId = "cn-gb18030";
  }

  function renderTableDom(rows, columnCount, forceHeaderEvenIfSingle) {
    const tbl = document.createElement("table");
    tbl.className = "csv-table";

    const useThead = forceHeaderEvenIfSingle || rows.length > 1;
    if (useThead) {
      const thead = document.createElement("thead");
      const tr = document.createElement("tr");
      for (let c = 0; c < columnCount; c++) {
        const th = document.createElement("th");
        th.scope = "col";
        th.textContent = (rows[0] && rows[0][c]) || "";
        tr.appendChild(th);
      }
      thead.appendChild(tr);
      tbl.appendChild(thead);
    }

    const bodyRows = useThead ? rows.slice(1) : rows;
    const tbody = document.createElement("tbody");
    for (const r of bodyRows) {
      const tr = document.createElement("tr");
      for (let c = 0; c < columnCount; c++) {
        const td = document.createElement("td");
        td.textContent = r[c] || "";
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    tbl.appendChild(tbody);
    return tbl;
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

    document.getElementById("c1-heading").textContent = t.c1Heading;
    document.getElementById("locale-caption").textContent = t.localeCap;
    document.getElementById("hex-title").textContent = t.hexTitle;
    document.getElementById("hl-comma").textContent = t.hlComma;
    document.getElementById("hl-high").textContent = t.hlHigh;
    document.getElementById("hl-null").textContent = t.hlNull;
    document.getElementById("before-title").textContent = t.beforeTitle;
    document.getElementById("after-title").textContent = t.afterTitle;
    document.getElementById("tab-preview").textContent = t.tabTable;
    document.getElementById("tab-source").textContent = t.tabSource;
    document.getElementById("tab-preview").setAttribute("aria-pressed", String(state.viewMode === "table"));
    document.getElementById("tab-source").setAttribute("aria-pressed", String(state.viewMode === "source"));
    document.getElementById("enc-hint").textContent = t.encHint;

    // Locale buttons
    const locWrap = document.getElementById("locale-buttons");
    locWrap.innerHTML = "";
    for (const loc of LOCALES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = loc.label;
      btn.setAttribute("aria-pressed", String(state.simLocale === loc.value));
      btn.addEventListener("click", () => {
        state.simLocale = loc.value;
        state.manualEncoding = null;
        render();
      });
      locWrap.appendChild(btn);
    }

    // File selector buttons
    const fileTabs = document.getElementById("file-tabs");
    fileTabs.innerHTML = "";
    for (const f of FILES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "file-btn";
      btn.setAttribute("aria-pressed", String(state.fileId === f.id));
      const s1 = document.createElement("span");
      s1.className = "f-name";
      s1.textContent = state.lang === "zh" ? f.zhName : f.enName;
      const s2 = document.createElement("span");
      s2.className = "f-tag";
      s2.textContent = f.tag;
      btn.append(s1, s2);
      btn.addEventListener("click", () => {
        state.fileId = f.id;
        state.manualEncoding = null;
        render();
      });
      fileTabs.appendChild(btn);
    }

    const activeFile = FILES.find((f) => f.id === state.fileId) || FILES[0];

    // Hex strip (first 26 bytes)
    const hexStrip = document.getElementById("hex-strip");
    hexStrip.innerHTML = "";
    const slice = activeFile.bytes.slice(0, 26);
    for (const b of slice) {
      const chip = document.createElement("span");
      let cls = "b-chip";
      if (b === 0) cls += " is-null";
      else if (b === 44) cls += " is-comma";
      else if (b === 10 || b === 13) cls += " is-nl";
      else if (b > 127) cls += " is-high";
      chip.className = cls;
      chip.textContent = b.toString(16).toUpperCase().padStart(2, "0");
      hexStrip.appendChild(chip);
    }

    // BEFORE evaluation: fatal UTF-8
    const beforeShell = document.getElementById("before-shell");
    const beforePill = document.getElementById("before-pill");
    const beforeBody = document.getElementById("before-body");
    beforeBody.innerHTML = "";
    const strictOld = tryDecode(utf8Fatal, activeFile.bytes);
    if (strictOld === undefined) {
      const isBinary = activeFile.trueEncoding === null;
      beforeShell.className = "viewer-shell " + (isBinary ? "is-good" : "is-bad");
      beforePill.className = "verdict-pill " + (isBinary ? "pass" : "fail");
      beforePill.textContent = isBinary ? t.pillBlocked : t.pillCrash;
      const err = document.createElement("div");
      err.className = isBinary ? "shield-panel" : "error-panel";
      err.textContent = isBinary ? t.binaryBlockedOld : t.beforeCrash;
      beforeBody.appendChild(err);
    } else {
      beforeShell.className = "viewer-shell is-good";
      beforePill.className = "verdict-pill pass";
      beforePill.textContent = t.pillClean;
      const parsed = parseCsvPreview(strictOld);
      beforeBody.appendChild(renderTableDom(parsed.rows, parsed.columnCount, true));
    }

    // AFTER (#1151) evaluation
    const decoded = decodeCsvBytes(activeFile.bytes, {
      encoding: state.manualEncoding,
      locale: state.simLocale
    });

    const afterShell = document.getElementById("after-shell");
    const encToolbar = document.getElementById("enc-toolbar");
    const encBtns = document.getElementById("enc-buttons");
    const afterBody = document.getElementById("after-body");
    const afterNote = document.getElementById("after-detected-note");
    afterBody.innerHTML = "";
    encBtns.innerHTML = "";

    if (!decoded) {
      // Binary file rejected cleanly!
      encToolbar.hidden = true;
      afterShell.className = "viewer-shell is-good";
      afterNote.textContent = "0x00 guard";
      const ok = document.createElement("div");
      ok.className = "shield-panel";
      ok.textContent = t.binaryBlockedNew;
      afterBody.appendChild(ok);
    } else {
      encToolbar.hidden = false;
      const isMatchingTrue = decoded.encoding === activeFile.trueEncoding;
      afterShell.className = "viewer-shell " + (isMatchingTrue ? "is-good" : "is-warn");
      afterNote.textContent = t.autoNote(decoded.encoding, decoded.manual);

      for (const opt of ENCODING_OPTIONS) {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent =
          opt.value === activeFile.trueEncoding && !isMatchingTrue
            ? `✨ ${opt.label}`
            : opt.label;
        b.setAttribute("aria-pressed", String(decoded.encoding === opt.value));
        b.addEventListener("click", () => {
          state.manualEncoding = opt.value;
          render();
        });
        encBtns.appendChild(b);
      }

      if (!isMatchingTrue && activeFile.trueEncoding) {
        const warn = document.createElement("div");
        warn.className = "mojibake-banner";
        warn.textContent = t.mojibakeHint(decoded.encoding, activeFile.trueEncoding);
        afterBody.appendChild(warn);
      }

      if (state.viewMode === "source") {
        const pre = document.createElement("pre");
        pre.className = "source-pre";
        pre.textContent = decoded.text;
        afterBody.appendChild(pre);
      } else {
        const parsed = parseCsvPreview(decoded.text);
        afterBody.appendChild(renderTableDom(parsed.rows, parsed.columnCount, false));
      }
    }

    // CHART 2: Single-Row vs 3-Row CSV
    document.getElementById("c2-heading").textContent = t.c2Heading;
    document.getElementById("rows-1").textContent = t.rows1Btn;
    document.getElementById("rows-3").textContent = t.rows3Btn;
    document.getElementById("rows-1").setAttribute("aria-pressed", String(state.singleRowMode));
    document.getElementById("rows-3").setAttribute("aria-pressed", String(!state.singleRowMode));
    document.getElementById("raw-csv-label").textContent = t.rawCsvLabel;
    document.getElementById("rb-title").textContent = t.rbTitle;
    document.getElementById("ra-title").textContent = t.raTitle;

    const sampleCsv = state.singleRowMode
      ? "node-01,10.0.4.12,healthy,14ms"
      : "host,ip,status,latency\nnode-01,10.0.4.12,healthy,14ms\nnode-02,10.0.4.19,healthy,18ms";
    document.getElementById("raw-csv-code").textContent = sampleCsv;

    const sampleParsed = parseCsvPreview(sampleCsv);
    const rbShell = document.getElementById("row-before-shell");
    const rbPill = document.getElementById("rb-pill");
    const rbBody = document.getElementById("rb-body");
    const raBody = document.getElementById("ra-body");
    const raPill = document.getElementById("ra-pill");
    rbBody.innerHTML = "";
    raBody.innerHTML = "";

    rbShell.className = "viewer-shell " + (state.singleRowMode ? "is-bad" : "is-good");
    rbPill.className = "verdict-pill " + (state.singleRowMode ? "fail" : "pass");
    rbPill.textContent = state.singleRowMode ? t.rbPill1 : t.rbPill3;
    rbBody.appendChild(renderTableDom(sampleParsed.rows, sampleParsed.columnCount, true));
    if (state.singleRowMode) {
      const note = document.createElement("div");
      note.className = "empty-tbody-alert";
      note.textContent = t.emptyBodyAlert;
      rbBody.appendChild(note);
    }

    raPill.textContent = state.singleRowMode ? t.raPill1 : t.raPill3;
    raBody.appendChild(renderTableDom(sampleParsed.rows, sampleParsed.columnCount, false));

    // CHART 3: Evolution
    document.getElementById("c3-heading").textContent = t.c3Heading;
    const evoGrid = document.getElementById("evo-grid");
    evoGrid.innerHTML = "";
    for (const [top, txt, isFix] of t.evo) {
      const li = document.createElement("li");
      li.className = "evo-item" + (isFix ? " is-fix" : "");
      const s1 = document.createElement("span");
      s1.className = "evo-top";
      s1.textContent = top;
      const s2 = document.createElement("span");
      s2.className = "evo-txt";
      s2.textContent = txt;
      li.append(s1, s2);
      evoGrid.appendChild(li);
    }

    // Drawer & Matrix Table
    document.getElementById("drawer-summary").textContent = t.drawerSummary;
    document.getElementById("code-b-h").textContent = t.codeBH;
    document.getElementById("code-a-h").textContent = t.codeAH;
    document.getElementById("table-caption").textContent = t.tableCaption;
    document.getElementById("th-file").textContent = t.thFile;
    document.getElementById("th-before").textContent = t.thBefore;
    document.getElementById("th-auto").textContent = t.thAuto;
    document.getElementById("th-switch").textContent = t.thSwitch;

    const tbody = document.getElementById("matrix-tbody");
    tbody.innerHTML = "";
    const matrixRows = [
      ["GB18030 (CN)", "Error", "Auto on zh-*", "1-click GB18030"],
      ["Shift_JIS (JP)", "Error", "Auto on ja-*", "1-click Shift_JIS"],
      ["Windows-1252 (EU)", "Error", "Auto fallback", "1-click Windows-1252"],
      ["Binary (0x00)", "Error", "Rejected cleanly", "Hidden"]
    ];
    for (const [fName, bVal, aVal, sVal] of matrixRows) {
      const tr = document.createElement("tr");
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = fName;
      for (const cellTxt of [bVal, aVal, sVal]) {
        const td = document.createElement("td");
        td.textContent = cellTxt;
        tr.appendChild(td);
      }
      tr.prepend(th);
      tbody.appendChild(tr);
    }
  }

  document.getElementById("tab-preview").addEventListener("click", () => {
    state.viewMode = "table";
    render();
  });

  document.getElementById("tab-source").addEventListener("click", () => {
    state.viewMode = "source";
    render();
  });

  document.getElementById("rows-1").addEventListener("click", () => {
    state.singleRowMode = true;
    render();
  });

  document.getElementById("rows-3").addEventListener("click", () => {
    state.singleRowMode = false;
    render();
  });

  document.getElementById("lang-zh").addEventListener("click", () => {
    state.lang = "zh";
    render();
  });

  document.getElementById("lang-en").addEventListener("click", () => {
    state.lang = "en";
    render();
  });

  render();
})();

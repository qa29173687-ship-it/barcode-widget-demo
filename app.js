/* 條碼小工具 DEMO：APP 快捷磚邏輯 */
(function () {
  "use strict";
  var KEY = "barcode-widget-demo-v4";
  var CATS = ["載具", "超商", "量販", "其他"];
  var FMT_LABEL = { code39: "Code 39", code128: "Code 128", ean13: "EAN-13", qr: "QR Code" };
  
  var COLORS = [
    { id: "slate", name: "灰藍", bg: "#334155", fg: "#ffffff" },
    { id: "orange", name: "橘", bg: "#e8590c", fg: "#ffffff" },
    { id: "green", name: "綠", bg: "#00875a", fg: "#ffffff" },
    { id: "blue", name: "藍", bg: "#1d4ed8", fg: "#ffffff" },
    { id: "red", name: "紅", bg: "#c8102e", fg: "#ffffff" },
    { id: "navy", name: "深藍", bg: "#1e3a8a", fg: "#ffffff" },
    { id: "amber", name: "黃", bg: "#f5b800", fg: "#1b1b1a" },
    { id: "teal", name: "青綠", bg: "#0f766e", fg: "#ffffff" },
    { id: "brown", name: "咖啡", bg: "#7c4a2d", fg: "#ffffff" },
    { id: "pink", name: "桃紅", bg: "#be185d", fg: "#ffffff" },
    { id: "purple", name: "紫", bg: "#6d28d9", fg: "#ffffff" },
    { id: "black", name: "黑", bg: "#1f1f1f", fg: "#ffffff" }
  ];
  function colorOf(id) { for (var i = 0; i < COLORS.length; i++) if (COLORS[i].id === id) return COLORS[i]; return COLORS[0]; }

  // 全部為虛構的範例資料
  var SAMPLE = [
    { id: "s1", name: "發票載具（範例）", short: "發票載具", mono: "/AB", color: "slate", cat: "載具", fmt: "code39", value: "/AB12345" },
    { id: "s2", name: "7-11 會員（範例）", short: "7-11", mono: "7-11", color: "orange", cat: "超商", fmt: "code128", value: "DEMO711000123" },
    { id: "s3", name: "全家會員（範例）", short: "全家", mono: "全家", color: "green", cat: "超商", fmt: "code128", value: "DEMOFAMI000456" },
    { id: "s4", name: "全聯會員（範例）", short: "全聯", mono: "PX", color: "blue", cat: "量販", fmt: "code128", value: "DEMOPX000789" },
    { id: "s5", name: "好市多會員（範例）", short: "好市多", mono: "好市多", color: "red", cat: "量販", fmt: "ean13", value: "2000000000015" },
    { id: "s6", name: "中油 VIP（範例）", short: "中油", mono: "中油", color: "navy", cat: "其他", fmt: "code128", value: "DEMOCPC000321" },
    { id: "s7", name: "麥當勞會員（範例）", short: "麥當勞", mono: "M", color: "amber", cat: "其他", fmt: "qr", value: "DEMO-MCD-MEMBER-SAMPLE-0007" },
    { id: "s8", name: "屈臣氏會員（範例）", short: "屈臣氏", mono: "屈臣氏", color: "teal", cat: "其他", fmt: "code128", value: "DEMOWATSON000654" }
  ];
  var IMPORT_SCAN = { name: "健身房會員（範例）", short: "健身", mono: "健身", color: "brown", cat: "其他", fmt: "code128", value: "DEMOGYM000888" };
  var IMPORT_SHOT = { name: "咖啡集點（範例）", short: "咖啡", mono: "咖啡", color: "pink", cat: "其他", fmt: "qr", value: "DEMO-COFFEE-STAMP-0002" };

  var $ = function (id) { return document.getElementById(id); };
  var state = load();
  var view = "home";
  var filter = "全部";
  var query = "";
  var editingId = null;
  var confirmAction = null;
  var page = 0;
  var scanId = null;
  var pickedColor = "slate";

  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function defaults() { return { items: clone(SAMPLE), carrierId: "s1", selectedId: "s1", size: "L" }; }
  function findIn(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function normalizeItem(it, i) {
    if (!it.short) it.short = String(it.name || "").replace(/（範例）$/, "").slice(0, 6) || "條碼";
    if (!it.mono) it.mono = it.short.slice(0, 3);
    if (!it.color) it.color = COLORS[i % COLORS.length].id;
    return it;
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && Array.isArray(s.items)) {
          s.items = s.items.filter(function (it) { return it && it.id && it.fmt && typeof it.value === "string"; }).map(normalizeItem);
          if (!s.items.length) return defaults();
          if (!findIn(s.items, s.carrierId)) {
            var c = s.items.filter(function (it) { return it.cat === "載具"; })[0];
            s.carrierId = (c || s.items[0]).id;
          }
          if (s.size !== "S") s.size = "L";
          if (!findIn(s.items, s.selectedId)) s.selectedId = s.carrierId;
          return s;
        }
      }
    } catch (e) {}
    return defaults();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function idxOf(id) { for (var i = 0; i < state.items.length; i++) if (state.items[i].id === id) return i; return -1; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function carrier() { return findIn(state.items, state.carrierId) || state.items[0]; }

  function renderInto(el, item) {
    var r = Barcodes.svg(item.fmt, item.value);
    el.innerHTML = r.ok ? r.svg : '<span>無法產生條碼</span>';
    return r;
  }
  function monoHtml(it, size) {
    var c = colorOf(it.color);
    var m = it.mono || it.short;
    var len = m.length >= 4 ? " len4" : m.length === 3 ? " len3" : "";
    return '<span class="mono mono-' + size + len + '" style="--c:' + c.bg + ';--cf:' + c.fg + '">' + esc(m) + "</span>";
  }
  var CHECK = '<span class="tile-check" aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
  function tileHtml(it) {
    var on = it.id === state.selectedId;
    var c = colorOf(it.color);
    return '<button type="button" class="tile' + (on ? " is-on" : "") + '" role="option" data-pick="' + esc(it.id) + '" aria-selected="' + on + '" aria-label="顯示 ' + esc(it.name) + ' 條碼" style="--c:' + c.bg + '">' +
      (on ? CHECK : "") + monoHtml(it, "tile") + '<span class="tile-name">' + esc(it.short) + "</span></button>";
  }
  function selected() { return findIn(state.items, state.selectedId) || carrier(); }
  function perPage() { return state.size === "S" ? 4 : 8; }

  // ---------- 時鐘 ----------
  function tick() {
    var d = new Date();
    var hh = String(d.getHours()).padStart(2, "0"), mm = String(d.getMinutes()).padStart(2, "0");
    $("sbTime").textContent = hh + ":" + mm;
    $("clockTime").textContent = hh + ":" + mm;
    var wk = ["日", "一", "二", "三", "四", "五", "六"][d.getDay()];
    $("clockDate").textContent = (d.getMonth() + 1) + "月" + d.getDate() + "日 星期" + wk;
  }
  tick(); setInterval(tick, 20000);

  // ---------- 畫面切換 ----------
  function setView(v) {
    view = v;
    $("screen-home").hidden = v !== "home";
    $("screen-manage").hidden = v !== "manage";
    $("tab-home").setAttribute("aria-selected", v === "home");
    $("tab-manage").setAttribute("aria-selected", v === "manage");
    $("styleGroup").hidden = v !== "home";
    if (v === "manage") renderList();
    closeScan();
  }
  $("tab-home").addEventListener("click", function () { setView("home"); });
  $("tab-manage").addEventListener("click", function () { setView("manage"); });
  $("wManage").addEventListener("click", function () { setView("manage"); });
  $("mBack").addEventListener("click", function () { setView("home"); });

  function setSize(z) {
    state.size = z === "S" ? "S" : "L";
    save();
    $("widget").setAttribute("data-size", state.size);
    $("style-L").setAttribute("aria-checked", state.size === "L");
    $("style-S").setAttribute("aria-checked", state.size === "S");
    page = Math.floor(Math.max(0, idxOf(selected().id)) / perPage());
    renderWidget();
  }
  $("style-L").addEventListener("click", function () { setSize("L"); });
  $("style-S").addEventListener("click", function () { setSize("S"); });

  // ---------- 上方條碼 ----------
  function renderTop() {
    var it = selected();
    $("topMono").outerHTML = monoHtml(it, "sm").replace('class="mono', 'id="topMono" class="mono');
    $("topName").textContent = it.short;
    renderInto($("topSvg"), it);
    $("topText").textContent = it.value;
    $("topCode").setAttribute("data-fmt", it.fmt);
  }
  $("topCode").addEventListener("click", function () { openScan(selected().id); });

  // ---------- 下方 APP 磚 ----------
  function pageCount() { return Math.max(1, Math.ceil(state.items.length / perPage())); }
  function renderTiles() {
    var n = perPage();
    var pages = pageCount();
    if (page >= pages) page = pages - 1;
    if (page < 0) page = 0;
    var slice = state.items.slice(page * n, page * n + n);
    var html = slice.map(tileHtml).join("");
    for (var k = slice.length; k < n; k++) html += '<span class="tile tile-empty" aria-hidden="true"></span>';
    $("tileGrid").innerHTML = html;
    $("waPager").hidden = pages <= 1;
    $("pgPrev").disabled = page === 0;
    $("pgNext").disabled = page >= pages - 1;
    var dots = "";
    for (var p = 0; p < pages; p++) dots += '<span class="pg-dot' + (p === page ? " on" : "") + '"></span>';
    $("pgDots").innerHTML = dots;
  }
  function goPage(d) { page += d; renderTiles(); }
  $("pgPrev").addEventListener("click", function () { goPage(-1); });
  $("pgNext").addEventListener("click", function () { goPage(1); });

  function pick(id) {
    if (!findIn(state.items, id)) return;
    state.selectedId = id;
    save();
    renderWidget();
  }
  $("tileGrid").addEventListener("click", function (e) {
    var t = e.target.closest("[data-pick]");
    if (!t) return;
    if ($("widget").dataset.swiped) return;
    pick(t.getAttribute("data-pick"));
  });

  // 磚區左右滑動翻頁
  (function () {
    var el = $("widget"), sx = 0, sy = 0, active = false, fromTiles = false;
    el.addEventListener("pointerdown", function (e) { sx = e.clientX; sy = e.clientY; active = true; fromTiles = !!e.target.closest(".pk-bottom"); });
    el.addEventListener("pointerup", function (e) {
      if (!active) return; active = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (fromTiles && pageCount() > 1 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        el.dataset.swiped = "1";
        setTimeout(function () { delete el.dataset.swiped; }, 300);
        if (dx < 0 && page < pageCount() - 1) goPage(1);
        else if (dx > 0 && page > 0) goPage(-1);
      }
    });
    el.addEventListener("pointercancel", function () { active = false; });
  })();

  function renderWidget() { renderTop(); renderTiles(); if (state.pays) renderPayStrips(); }

  // ---------- 掃描模式 ----------
  function renderScan() {
    var it = findIn(state.items, scanId) || state.items[0];
    scanId = it.id;
    var c = colorOf(it.color);
    $("scanBrand").style.setProperty("--c", c.bg);
    $("scanMono").outerHTML = monoHtml(it, "lg").replace('class="mono', 'id="scanMono" class="mono');
    $("scanName").textContent = it.short;
    $("scanSub").textContent = it.name + "・" + FMT_LABEL[it.fmt] + "・範例資料";
    renderInto($("scanSvg"), it);
    $("scanText").textContent = it.value;
    var car = carrier();
    var html = "";
    if (car.id !== it.id) {
      html += '<button type="button" class="q-btn q-carrier" data-switch="' + esc(car.id) + '">' + monoHtml(car, "md") + "<span>切到" + esc(car.short) + "</span></button>";
    }
    var idx = idxOf(it.id);
    var near = [];
    for (var k = 1; k < state.items.length; k++) near.push(state.items[(idx + k) % state.items.length]);
    near.forEach(function (x) {
      if (x.id === it.id || x.id === car.id) return;
      html += '<button type="button" class="q-btn" data-switch="' + esc(x.id) + '">' + monoHtml(x, "md") + "<span>" + esc(x.short) + "</span></button>";
    });
    $("scanQuickRow").innerHTML = html;
    $("scanQuickRow").scrollLeft = 0;
    $("scanQuick").hidden = !html;
  }
  function openScan(id) { scanId = id; renderScan(); $("scan").hidden = false; }
  function closeScan() {
    if (!$("scan").hidden && scanId && findIn(state.items, scanId)) { state.selectedId = scanId; save(); renderWidget(); }
    $("scan").hidden = true;
  }
  $("scanQuickRow").addEventListener("click", function (e) {
    var b = e.target.closest("[data-switch]");
    if (!b) return;
    scanId = b.getAttribute("data-switch");
    state.selectedId = scanId;
    save();
    renderScan();
    renderWidget();
  });
  $("scanClose").addEventListener("click", closeScan);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (!$("confirmWrap").hidden) closeConfirm(); else if (!$("sheetWrap").hidden) closeSheet(); else closeScan(); }
  });

  // ---------- 管理清單 ----------
  function renderFilters() {
    var all = ["全部"].concat(CATS);
    $("mFilters").innerHTML = all.map(function (c) {
      return '<button type="button" class="f-chip" role="tab" data-cat="' + c + '" aria-selected="' + (c === filter) + '">' + c + "</button>";
    }).join("");
  }
  $("mFilters").addEventListener("click", function (e) {
    var b = e.target.closest("[data-cat]"); if (!b) return;
    filter = b.getAttribute("data-cat"); renderFilters(); renderList();
  });
  $("mSearch").addEventListener("input", function () { query = this.value.trim().toLowerCase(); renderList(); });

  var ICON_UP = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14l6-6 6 6"/></svg>';
  var ICON_DOWN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10l6 6 6-6"/></svg>';

  function renderList() {
    var n = state.items.length;
    $("mCount").textContent = "共 " + n + " 張・範例資料";
    var q = query;
    var shown = state.items.filter(function (it) {
      if (filter !== "全部" && it.cat !== filter) return false;
      if (q && (it.name + " " + it.short + " " + it.value).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var filtering = filter !== "全部" || !!q;
    var car = carrier();
    $("mList").innerHTML = shown.map(function (it) {
      var i = idxOf(it.id);
      var isCar = it.id === car.id;
      var r = Barcodes.svg(it.fmt, it.value);
      var pg = Math.floor(i / perPage()) + 1;
      return '<li class="item" data-id="' + esc(it.id) + '">' +
        '<div class="item-top">' +
          '<span class="item-pos">' + (i + 1) + "</span>" +
          monoHtml(it, "list") +
          '<div class="item-info">' +
            '<div class="item-name"><span class="nm">' + esc(it.name) + "</span>" + (isCar ? '<span class="default-mark">發票載具</span>' : "") + "</div>" +
            '<div class="item-meta"><span>磚：' + esc(it.short) + "</span><span>·</span><span>" + esc(it.cat) + "</span><span>·</span><span>" + FMT_LABEL[it.fmt] + '</span><span>·</span><span class="item-val">' + esc(it.value) + "</span>" + (n > perPage() ? '<span class="page-mark">第 ' + pg + " 頁</span>" : "") + "</div>" +
          "</div>" +
          '<div class="item-prev">' + (r.ok ? r.svg : "") + "</div>" +
        "</div>" +
        '<div class="item-actions">' +
          '<button type="button" class="a-btn" data-act="up" aria-label="上移 ' + esc(it.name) + '"' + (i === 0 || filtering ? " disabled" : "") + ">" + ICON_UP + "</button>" +
          '<button type="button" class="a-btn" data-act="down" aria-label="下移 ' + esc(it.name) + '"' + (i === n - 1 || filtering ? " disabled" : "") + ">" + ICON_DOWN + "</button>" +
          (isCar ? "" : '<button type="button" class="a-btn star" data-act="carrier">設為發票載具</button>') +
          '<span style="flex:1"></span>' +
          '<button type="button" class="a-btn" data-act="edit">編輯</button>' +
          '<button type="button" class="a-btn del" data-act="del">刪除</button>' +
        "</div>" +
      "</li>";
    }).join("");
    $("mEmpty").hidden = shown.length > 0;
    $("mList").hidden = shown.length === 0;
  }

  $("mList").addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
    var li = b.closest(".item"); var id = li.getAttribute("data-id");
    var act = b.getAttribute("data-act");
    var i = idxOf(id);
    if (act === "up" && i > 0) { var t = state.items[i - 1]; state.items[i - 1] = state.items[i]; state.items[i] = t; }
    else if (act === "down" && i < state.items.length - 1) { var t2 = state.items[i + 1]; state.items[i + 1] = state.items[i]; state.items[i] = t2; }
    else if (act === "carrier") { state.carrierId = id; toast("已設為發票載具"); }
    else if (act === "edit") { openSheet(id); return; }
    else if (act === "del") {
      if (state.items.length <= 1) { toast("至少要保留一張條碼"); return; }
      ask("要刪除「" + state.items[i].name + "」嗎？", "刪除", function () {
        state.items.splice(i, 1);
        if (state.carrierId === id) {
          var c = state.items.filter(function (it) { return it.cat === "載具"; })[0];
          state.carrierId = (c || state.items[0]).id;
        }
        if (state.selectedId === id) state.selectedId = state.carrierId;
        save(); renderList(); renderWidget(); toast("已刪除");
      });
      return;
    }
    save(); renderList(); renderWidget();
  });

  $("mReset").addEventListener("click", function () {
    ask("要把所有條碼重設成原本的範例資料嗎？", "重設", function () {
      state = defaults(); save(); filter = "全部"; query = ""; $("mSearch").value = ""; page = 0;
      ensurePays(); renderFilters(); renderList(); setSize(state.size); renderPayList(); renderPayStrips(); toast("已重設為範例資料");
    });
  });

  // ---------- 確認框 ----------
  function ask(text, yesLabel, fn) {
    $("confirmText").textContent = text;
    $("confirmYes").textContent = yesLabel;
    confirmAction = fn;
    $("confirmWrap").hidden = false;
  }
  function closeConfirm() { $("confirmWrap").hidden = true; confirmAction = null; }
  $("confirmNo").addEventListener("click", closeConfirm);
  $("confirmBackdrop").addEventListener("click", closeConfirm);
  $("confirmYes").addEventListener("click", function () { var fn = confirmAction; closeConfirm(); if (fn) fn(); });

  // ---------- 新增／編輯 ----------
  var HINTS = {
    code39: "Code 39：數字、大寫英文和 - . 空格 $ / + %，發票載具以 / 開頭",
    code128: "Code 128：英數字和半形符號",
    ean13: "EAN-13：12 位數字會自動補檢查碼，或直接輸入 13 位",
    qr: "QR Code：任何文字或網址都可以"
  };
  function renderSwatches() {
    $("fColors").innerHTML = COLORS.map(function (c) {
      return '<button type="button" class="swatch" role="radio" data-color="' + c.id + '" aria-checked="' + (c.id === pickedColor) + '" aria-label="' + c.name + '" title="' + c.name + '" style="--c:' + c.bg + '"></button>';
    }).join("");
  }
  $("fColors").addEventListener("click", function (e) {
    var b = e.target.closest("[data-color]"); if (!b) return;
    pickedColor = b.getAttribute("data-color"); renderSwatches(); updateTilePreview();
  });
  function autoShort() {
    var s = $("fShort").value.trim();
    if (s) return s;
    return $("fName").value.trim().replace(/（範例）$/, "").slice(0, 6) || "條碼";
  }
  function updateTilePreview() {
    var short = autoShort();
    var mono = $("fMono").value.trim() || short.slice(0, 3);
    $("tilePreview").innerHTML = monoHtml({ mono: mono, short: short, color: pickedColor }, "tile") + '<span class="tile-name">' + esc(short) + "</span>";
  }
  ["fShort", "fMono", "fName"].forEach(function (id) { $(id).addEventListener("input", updateTilePreview); });

  function openSheet(id) {
    editingId = id || null;
    $("sheetTitle").textContent = id ? "編輯條碼" : "新增條碼";
    $("impMsg").hidden = true;
    var it = id ? findIn(state.items, id) : null;
    $("fName").value = it ? it.name : "";
    $("fShort").value = it ? it.short : "";
    $("fMono").value = it ? it.mono : "";
    pickedColor = it ? it.color : COLORS[state.items.length % COLORS.length].id;
    $("fCat").value = it ? it.cat : "其他";
    $("fFmt").value = it ? it.fmt : "code128";
    $("fValue").value = it ? it.value : "";
    document.querySelector(".demo-import").hidden = !!id;
    renderSwatches(); updateTilePreview(); updatePreview();
    $("sheetWrap").hidden = false;
    $("sheet").querySelector(".sheet-body").scrollTop = 0;
  }
  function closeSheet() { $("sheetWrap").hidden = true; editingId = null; }
  $("mAdd").addEventListener("click", function () { openSheet(null); });
  $("sheetClose").addEventListener("click", closeSheet);
  $("sheetCancel").addEventListener("click", closeSheet);
  $("sheetBackdrop").addEventListener("click", closeSheet);

  function updatePreview() {
    var fmt = $("fFmt").value, val = $("fValue").value.trim();
    var hint = $("fHint"), pv = $("preview");
    if (!val) {
      $("previewSvg").innerHTML = ""; $("previewText").textContent = "";
      pv.classList.remove("is-invalid");
      hint.className = "hint"; hint.textContent = HINTS[fmt];
      return null;
    }
    var r = Barcodes.svg(fmt, val);
    if (r.ok) {
      $("previewSvg").innerHTML = r.svg;
      $("previewText").textContent = r.normalized;
      pv.classList.remove("is-invalid");
      hint.className = "hint ok"; hint.textContent = "可以產生 " + FMT_LABEL[fmt] + (r.note ? "，" + r.note : "");
      return r;
    }
    pv.classList.add("is-invalid");
    hint.className = "hint bad"; hint.textContent = r.error;
    return null;
  }
  ["fValue", "fFmt"].forEach(function (id) { $(id).addEventListener("input", updatePreview); });

  function fillImport(src, msg) {
    $("fName").value = src.name; $("fShort").value = src.short; $("fMono").value = src.mono; pickedColor = src.color;
    $("fCat").value = src.cat; $("fFmt").value = src.fmt; $("fValue").value = src.value;
    renderSwatches(); updateTilePreview(); updatePreview();
    $("impMsg").textContent = msg; $("impMsg").hidden = false;
  }
  $("impScan").addEventListener("click", function () { fillImport(IMPORT_SCAN, "DEMO：模擬相機掃描成功，已帶入範例條碼，可再修改"); });
  $("impShot").addEventListener("click", function () { fillImport(IMPORT_SHOT, "DEMO：模擬從截圖辨識成功，已帶入範例條碼，可再修改"); });

  $("sheet").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("fName").value.trim();
    var val = $("fValue").value.trim();
    var fmt = $("fFmt").value;
    if (!name) { $("fHint").className = "hint bad"; $("fHint").textContent = "請輸入名稱"; $("fName").focus(); return; }
    var r = updatePreview();
    if (!val || !r) { if (!val) { $("fHint").className = "hint bad"; $("fHint").textContent = "請輸入條碼內容"; } return; }
    var norm = r.normalized || val;
    var short = autoShort();
    var mono = $("fMono").value.trim() || short.slice(0, 3);
    if (editingId) {
      var it = findIn(state.items, editingId);
      it.name = name; it.short = short; it.mono = mono; it.color = pickedColor; it.cat = $("fCat").value; it.fmt = fmt; it.value = norm;
      toast("已更新「" + name + "」");
    } else {
      var id = "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      state.items.push({ id: id, name: name, short: short, mono: mono, color: pickedColor, cat: $("fCat").value, fmt: fmt, value: norm });
      page = Math.floor((state.items.length - 1) / perPage());
      filter = "全部"; query = ""; $("mSearch").value = ""; renderFilters();
      toast("已新增「" + short + "」，桌面磚已更新");
    }
    save(); closeSheet(); renderList(); renderWidget();
  });

  var toastTimer = null;
  function toast(msg) {
    var t = $("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 1800);
  }


  // ---------- 支付與外部 APP ----------
  var PAY_DEFAULTS = [
    { id: "p-line", name: "LINE Pay", short: "LINE Pay", mono: "LP", color: "green", action: "pay", payLink: "line://pay/generateQR", scanLink: "line://pay/scanQR", pinned: true, builtin: true },
    { id: "p-jko", name: "街口支付", short: "街口", mono: "街口", color: "red", action: "pay", payLink: "jkos://showQRCode", scanLink: "jkos://scanQRCode", pinned: true, builtin: true },
    { id: "p-px", name: "全支付", short: "全支付", mono: "全支", color: "blue", action: "pay", payLink: "com.pxpay.plus://zjdja", scanLink: "com.pxpay.plus://nlauluf", pinned: true, builtin: true },
    { id: "p-gpay", name: "Google 錢包", short: "G 錢包", mono: "G", color: "slate", action: "open", payLink: "", scanLink: "", pinned: true, builtin: true, note: "直接開啟 App，使用 NFC 付款" },
    { id: "p-easy", name: "悠遊付", short: "悠遊付", mono: "悠遊", color: "teal", action: "pay", payLink: "tw.com.easycard.easycardwallet://paymentCode", scanLink: "", pinned: false, builtin: true },
    { id: "p-twmp", name: "台灣 Pay", short: "台灣Pay", mono: "台", color: "orange", action: "pay", payLink: "twmpshortcut://?type=payment", scanLink: "twmpshortcut://?type=scan", pinned: false, builtin: true },
    { id: "p-open", name: "OPEN 錢包／icash Pay", short: "OPEN", mono: "OP", color: "navy", action: "pay", payLink: "openpointapp://pay/generateQR?from=SC", scanLink: "", pinned: false, builtin: true, note: "icash Pay 可用 icashpay:// 開啟" },
    { id: "p-fami", name: "全家 FamiPay", short: "FamiPay", mono: "FP", color: "green", action: "pay", payLink: "familymart://action.go/pay/barcode", scanLink: "", pinned: false, builtin: true }
  ];
  var PRESETS = [
    { name: "Pi 錢包", short: "Pi", mono: "Pi", color: "amber", action: "pay" },
    { name: "iPASS MONEY", short: "iPASS", mono: "iP", color: "orange", action: "pay" },
    { name: "全盈+PAY", short: "全盈+", mono: "全盈", color: "teal", action: "pay" },
    { name: "玉山 Wallet", short: "玉山", mono: "玉山", color: "green", action: "open" },
    { name: "台新 Pay", short: "台新", mono: "台新", color: "red", action: "pay" },
    { name: "星巴克", short: "星巴克", mono: "星", color: "green", action: "open" },
    { name: "momo 購物", short: "momo", mono: "mo", color: "pink", action: "open" }
  ];
  var ACTION_LABEL = { pay: "出示付款碼", scan: "開啟掃碼", open: "直接開啟 APP" };
  var manageTab = "codes";
  var editingPayId = null;
  var payColor = "slate";
  var jumpId = null, jumpAction = "pay";

  function payDefaults() { return clone(PAY_DEFAULTS); }
  function normalizePay(p) {
    if (!p.short) p.short = String(p.name || "APP").slice(0, 8);
    if (!p.mono) p.mono = p.short.slice(0, 2);
    if (!p.color) p.color = "slate";
    if (!p.action) p.action = "open";
    p.payLink = p.payLink || ""; p.scanLink = p.scanLink || "";
    p.pinned = !!p.pinned;
    return p;
  }
  function ensurePays() {
    if (!Array.isArray(state.pays) || !state.pays.length) state.pays = payDefaults();
    state.pays = state.pays.filter(function (p) { return p && p.id && p.name; }).map(normalizePay);
    if (!state.pays.length) state.pays = payDefaults();
  }
  function findPay(id) { return findIn(state.pays, id); }
  function payIdx(id) { for (var i = 0; i < state.pays.length; i++) if (state.pays[i].id === id) return i; return -1; }
  function pinnedPays() { return state.pays.filter(function (p) { return p.pinned; }); }
  function payMono(p, size) { return monoHtml({ mono: p.mono, short: p.short, color: p.color }, size); }

  function payChip(p, more) {
    if (more) return '<button type="button" class="pay-chip pay-more" data-more="1" aria-label="更多支付 APP"><span class="pay-chip-name">更多 ↗</span></button>';
    return '<button type="button" class="pay-chip" data-pay="' + esc(p.id) + '" aria-label="跳轉到 ' + esc(p.name) + '">' +
      '<span class="pay-chip-arrow" aria-hidden="true">↗</span>' + payMono(p, "pay") +
      '<span class="pay-chip-name">' + esc(p.short) + "</span></button>";
  }
  function renderPayStrips() {
    var pins = pinnedPays();
    var shown = pins.length > 4 ? pins.slice(0, 3) : pins.slice(0, 4);
    var html = shown.map(function (p) { return payChip(p); }).join("");
    if (pins.length > 4 || state.pays.length > pins.length) html += payChip(null, true);
    if (!html) html = '<button type="button" class="pay-chip pay-more" data-more="1"><span class="pay-chip-name">選擇支付 APP ↗</span></button>';
    $("pkPayRow").innerHTML = html;
    $("scanPayRow").innerHTML = html;
  }

  function openMore() {
    $("moreGrid").innerHTML = state.pays.map(function (p) {
      return '<button type="button" class="more-item" data-pay="' + esc(p.id) + '">' + payMono(p, "md") + '<span class="nm">' + esc(p.short) + '</span><span class="act">' + ACTION_LABEL[p.action] + " ↗</span></button>";
    }).join("");
    $("moreWrap").hidden = false;
  }
  function closeMore() { $("moreWrap").hidden = true; }
  $("moreClose").addEventListener("click", closeMore);
  $("moreBackdrop").addEventListener("click", closeMore);
  $("moreManage").addEventListener("click", function () { closeMore(); closeScan(); setManageTab("pays"); setView("manage"); });
  $("moreGrid").addEventListener("click", function (e) {
    var b = e.target.closest("[data-pay]"); if (!b) return;
    closeMore(); openJump(b.getAttribute("data-pay"));
  });

  document.addEventListener("click", function (e) {
    var m = e.target.closest("[data-more]");
    if (m) { openMore(); return; }
    var b = e.target.closest("[data-pay]");
    if (b && !b.closest("#moreGrid") && !b.closest("#payList")) openJump(b.getAttribute("data-pay"));
  });

  function supportedActions(p) {
    var a = [];
    if (p.payLink) a.push("pay");
    if (p.scanLink) a.push("scan");
    if (!a.length || p.action === "open") a.push("open");
    return a;
  }
  function renderJump() {
    var p = findPay(jumpId); if (!p) return;
    $("jumpMono").outerHTML = payMono(p, "lg").replace('class="mono', 'id="jumpMono" class="mono');
    $("jumpSimMono").outerHTML = payMono(p, "md").replace('class="mono', 'id="jumpSimMono" class="mono');
    $("jumpName").textContent = p.name;
    var acts = supportedActions(p);
    var tg = $("jumpToggle");
    if (acts.length > 1) {
      tg.hidden = false;
      tg.innerHTML = acts.map(function (a) { return '<button type="button" role="radio" data-jact="' + a + '" aria-checked="' + (a === jumpAction) + '">' + (a === "pay" ? "付款碼" : a === "scan" ? "掃碼" : "開啟 APP") + "</button>"; }).join("");
    } else { tg.hidden = true; tg.innerHTML = ""; }
    $("jumpAction").textContent = "動作：" + ACTION_LABEL[jumpAction];
    var link = jumpAction === "pay" ? p.payLink : jumpAction === "scan" ? p.scanLink : "";
    var strat;
    if (link) strat = '優先嘗試 Deep Link <code>' + esc(link) + "</code> → 若該 APP 版本不支援則自動退回直接開啟 APP";
    else strat = "直接開啟 APP" + (p.note ? "（" + esc(p.note) + "）" : "") + "，不使用 Deep Link";
    if (p.id === "p-open" && jumpAction === "pay") strat += "<br>icash Pay 可改用 <code>icashpay://</code> 開啟";
    $("jumpStrategy").innerHTML = strat;
    $("jumpSimText").textContent = "模擬畫面：" + p.name + "・" + ACTION_LABEL[jumpAction];
  }
  function openJump(id) {
    var p = findPay(id); if (!p) return;
    jumpId = id;
    var acts = supportedActions(p);
    jumpAction = acts.indexOf(p.action) >= 0 ? p.action : acts[0];
    renderJump();
    $("jump").hidden = false;
  }
  function closeJump() { $("jump").hidden = true; }
  $("jumpBack").addEventListener("click", closeJump);
  $("jumpToggle").addEventListener("click", function (e) {
    var b = e.target.closest("[data-jact]"); if (!b) return;
    jumpAction = b.getAttribute("data-jact"); renderJump();
  });

  function setManageTab(t) {
    manageTab = t === "pays" ? "pays" : "codes";
    $("mCodes").hidden = manageTab !== "codes";
    $("mPays").hidden = manageTab !== "pays";
    $("mtab-codes").setAttribute("aria-selected", manageTab === "codes");
    $("mtab-pays").setAttribute("aria-selected", manageTab === "pays");
    if (manageTab === "pays") renderPayList();
  }
  $("mtab-codes").addEventListener("click", function () { setManageTab("codes"); });
  $("mtab-pays").addEventListener("click", function () { setManageTab("pays"); });

  function renderPayList() {
    var n = state.pays.length;
    $("payList").innerHTML = state.pays.map(function (p, i) {
      var link = p.action === "scan" ? p.scanLink : p.payLink;
      return '<li class="item pay-item" data-pid="' + esc(p.id) + '">' +
        '<div class="item-top"><span class="item-pos">' + (i + 1) + "</span>" + payMono(p, "list") +
        '<div class="item-info"><div class="item-name"><span class="nm">' + esc(p.name) + "</span>" + (p.pinned ? '<span class="default-mark">已釘選</span>' : "") + "</div>" +
        '<div class="item-meta"><span>' + ACTION_LABEL[p.action] + "</span>" + (link ? '<span>·</span><span class="pay-meta-link">' + esc(link) + "</span>" : "") + "</div></div></div>" +
        '<div class="item-actions">' +
          '<button type="button" class="a-btn" data-pact="up" aria-label="上移 ' + esc(p.name) + '"' + (i === 0 ? " disabled" : "") + ">" + ICON_UP + "</button>" +
          '<button type="button" class="a-btn" data-pact="down" aria-label="下移 ' + esc(p.name) + '"' + (i === n - 1 ? " disabled" : "") + ">" + ICON_DOWN + "</button>" +
          '<button type="button" class="a-btn pin-btn" data-pact="pin" aria-pressed="' + p.pinned + '">' + (p.pinned ? "取消釘選" : "釘選") + "</button>" +
          '<span style="flex:1"></span>' +
          '<button type="button" class="a-btn" data-pact="edit">編輯</button>' +
          '<button type="button" class="a-btn del" data-pact="del">刪除</button>' +
        "</div></li>";
    }).join("");
  }
  $("payList").addEventListener("click", function (e) {
    var b = e.target.closest("[data-pact]"); if (!b || b.disabled) return;
    var id = b.closest(".pay-item").getAttribute("data-pid");
    var i = payIdx(id), act = b.getAttribute("data-pact");
    if (act === "up" && i > 0) { var t = state.pays[i - 1]; state.pays[i - 1] = state.pays[i]; state.pays[i] = t; }
    else if (act === "down" && i < state.pays.length - 1) { var t2 = state.pays[i + 1]; state.pays[i + 1] = state.pays[i]; state.pays[i] = t2; }
    else if (act === "pin") { state.pays[i].pinned = !state.pays[i].pinned; }
    else if (act === "edit") { openPaySheet(id); return; }
    else if (act === "del") {
      ask("要刪除「" + state.pays[i].name + "」嗎？", "刪除", function () {
        state.pays.splice(i, 1); save(); renderPayList(); renderPayStrips(); toast("已刪除");
      });
      return;
    }
    save(); renderPayList(); renderPayStrips();
  });

  function renderPaySwatches() {
    $("pColors").innerHTML = COLORS.map(function (c) {
      return '<button type="button" class="swatch" role="radio" data-pcolor="' + c.id + '" aria-checked="' + (c.id === payColor) + '" aria-label="' + c.name + '" style="--c:' + c.bg + '"></button>';
    }).join("");
  }
  $("pColors").addEventListener("click", function (e) {
    var b = e.target.closest("[data-pcolor]"); if (!b) return;
    payColor = b.getAttribute("data-pcolor"); renderPaySwatches();
  });
  function renderPresets() {
    $("presetRow").innerHTML = PRESETS.map(function (p, i) {
      var exists = state.pays.some(function (x) { return x.name === p.name; });
      return '<button type="button" class="preset" data-preset="' + i + '"' + (exists ? " disabled" : "") + ">" + monoHtml({ mono: p.mono, short: p.short, color: p.color }, "pay") + esc(p.name) + "</button>";
    }).join("");
  }
  $("presetRow").addEventListener("click", function (e) {
    var b = e.target.closest("[data-preset]"); if (!b || b.disabled) return;
    var p = PRESETS[+b.getAttribute("data-preset")];
    $("pName").value = p.name; $("pShort").value = p.short; $("pMono").value = p.mono; payColor = p.color; $("pAction").value = p.action;
    $("pPayLink").value = ""; $("pScanLink").value = "";
    renderPaySwatches();
  });
  $("customPick").addEventListener("click", function () {
    $("customNote").hidden = false;
    $("pName").value = ""; $("pShort").value = ""; $("pMono").value = ""; $("pPayLink").value = ""; $("pScanLink").value = "";
    $("pName").focus({ preventScroll: true });
  });
  function openPaySheet(id) {
    editingPayId = id || null;
    var p = id ? findPay(id) : null;
    $("paySheetTitle").textContent = id ? "編輯支付 APP" : "加入其他 APP";
    $("presetBox").hidden = !!id;
    $("customNote").hidden = true;
    $("pHint").hidden = true;
    $("pName").value = p ? p.name : "";
    $("pShort").value = p ? p.short : "";
    $("pMono").value = p ? p.mono : "";
    payColor = p ? p.color : "slate";
    $("pAction").value = p ? p.action : "pay";
    $("pPayLink").value = p ? p.payLink : "";
    $("pScanLink").value = p ? p.scanLink : "";
    renderPresets(); renderPaySwatches();
    $("paySheetWrap").hidden = false;
    $("paySheet").querySelector(".sheet-body").scrollTop = 0;
  }
  function closePaySheet() { $("paySheetWrap").hidden = true; editingPayId = null; }
  $("payAdd").addEventListener("click", function () { openPaySheet(null); });
  $("paySheetClose").addEventListener("click", closePaySheet);
  $("paySheetCancel").addEventListener("click", closePaySheet);
  $("paySheetBackdrop").addEventListener("click", closePaySheet);
  $("paySheet").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("pName").value.trim();
    if (!name) { $("pHint").hidden = false; $("pHint").textContent = "請輸入 APP 名稱"; return; }
    var short = $("pShort").value.trim() || name.slice(0, 6);
    var mono = $("pMono").value.trim() || short.slice(0, 2);
    var data = { name: name, short: short, mono: mono, color: payColor, action: $("pAction").value, payLink: $("pPayLink").value.trim(), scanLink: $("pScanLink").value.trim() };
    if (editingPayId) {
      var p = findPay(editingPayId);
      for (var k in data) p[k] = data[k];
      toast("已更新「" + name + "」");
    } else {
      data.id = "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      data.pinned = true; data.builtin = false;
      state.pays.push(data);
      toast("已加入「" + short + "」並釘選");
    }
    save(); closePaySheet(); renderPayList(); renderPayStrips();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!$("jump").hidden) closeJump();
    else if (!$("moreWrap").hidden) closeMore();
    else if (!$("paySheetWrap").hidden) closePaySheet();
  });

  // ---------- 啟動 ----------
  ensurePays();
  renderFilters();
  setSize(state.size);
  renderPayStrips();
  setManageTab("codes");
  setView("home");
  renderList();
  window.__demo = { getState: function () { return clone(state); }, key: KEY };
})();

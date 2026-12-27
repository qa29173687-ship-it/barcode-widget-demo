/* 條碼小工具 DEMO：APP 快捷磚邏輯 */
(function () {
  "use strict";
  var KEY = "barcode-widget-demo-v3";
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

  function renderWidget() { renderTop(); renderTiles(); }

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
      renderFilters(); renderList(); setSize(state.size); toast("已重設為範例資料");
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

  // ---------- 啟動 ----------
  renderFilters();
  setSize(state.size);
  setView("home");
  renderList();
  window.__demo = { getState: function () { return clone(state); }, key: KEY };
})();

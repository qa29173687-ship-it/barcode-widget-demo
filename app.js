/* 條碼切換小工具 DEMO：畫面邏輯 */
(function () {
  "use strict";
  var KEY = "barcode-widget-demo-v1";
  var CATS = ["載具", "超商", "量販", "其他"];
  var FMT_LABEL = { code39: "Code 39", code128: "Code 128", ean13: "EAN-13", qr: "QR Code" };

  // 全部為虛構的範例資料
  var SAMPLE = [
    { id: "s1", name: "發票載具（範例）", cat: "載具", fmt: "code39", value: "/AB12345" },
    { id: "s2", name: "7-11 會員（範例）", cat: "超商", fmt: "code128", value: "DEMO711000123" },
    { id: "s3", name: "全家會員（範例）", cat: "超商", fmt: "code128", value: "DEMOFAMI000456" },
    { id: "s4", name: "好市多會員（範例）", cat: "量販", fmt: "ean13", value: "2000000000015" },
    { id: "s5", name: "全聯會員（範例）", cat: "量販", fmt: "code128", value: "DEMOPX000789" },
    { id: "s6", name: "中油 VIP（範例）", cat: "其他", fmt: "code128", value: "DEMOCPC000321" },
    { id: "s7", name: "停車折抵 QR（範例）", cat: "其他", fmt: "qr", value: "https://example.com/demo-parking/SAMPLE-0001" }
  ];
  var IMPORT_SCAN = { name: "健身房會員（範例）", cat: "其他", fmt: "code128", value: "DEMOGYM000888" };
  var IMPORT_SHOT = { name: "咖啡集點（範例）", cat: "其他", fmt: "qr", value: "DEMO-COFFEE-STAMP-0002" };

  var $ = function (id) { return document.getElementById(id); };
  var state = load();
  var view = "home";
  var filter = "全部";
  var query = "";
  var editingId = null;
  var confirmAction = null;

  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function defaults() {
    return { items: clone(SAMPLE), defaultId: "s1", currentId: "s1", style: "A" };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && Array.isArray(s.items)) {
          s.items = s.items.filter(function (it) { return it && it.id && it.fmt && typeof it.value === "string"; });
          if (!s.items.length) return defaults();
          if (!findIn(s.items, s.defaultId)) s.defaultId = s.items[0].id;
          if (!findIn(s.items, s.currentId)) s.currentId = s.defaultId;
          if (s.style !== "B") s.style = "A";
          return s;
        }
      }
    } catch (e) {}
    return defaults();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function findIn(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function idxOf(id) { for (var i = 0; i < state.items.length; i++) if (state.items[i].id === id) return i; return -1; }
  function current() { var i = idxOf(state.currentId); return state.items[i < 0 ? 0 : i]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function renderInto(el, item, opts) {
    var r = Barcodes.svg(item.fmt, item.value, opts);
    el.innerHTML = r.ok ? r.svg : '<span class="bad-code">無法產生條碼</span>';
    return r;
  }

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

  function setStyle(s) {
    state.style = s === "B" ? "B" : "A";
    save();
    $("widget").setAttribute("data-style", state.style);
    $("style-A").setAttribute("aria-checked", state.style === "A");
    $("style-B").setAttribute("aria-checked", state.style === "B");
    renderWidget();
  }
  $("style-A").addEventListener("click", function () { setStyle("A"); });
  $("style-B").addEventListener("click", function () { setStyle("B"); });

  // ---------- 小工具 ----------
  function shortName(it) { return it.name.replace(/（範例）$/, ""); }

  function renderWidget() {
    var it = current();
    var i = idxOf(it.id), n = state.items.length;
    $("wName").textContent = it.name;
    $("wCat").textContent = it.cat;
    renderInto($("wSvg"), it);
    $("wText").textContent = it.fmt === "ean13" ? "" : it.value;
    $("wText").hidden = it.fmt === "ean13";
    $("wPage").textContent = (i + 1) + " / " + n;
    var chips = $("wChips");
    chips.innerHTML = state.items.map(function (x) {
      return '<button type="button" class="chip-q" role="tab" data-id="' + esc(x.id) + '" aria-selected="' + (x.id === it.id) + '">' + esc(shortName(x)) + "</button>";
    }).join("");
    var sel = chips.querySelector('[aria-selected="true"]');
    if (sel && state.style === "B") {
      var l = sel.offsetLeft, r = l + sel.offsetWidth;
      if (l < chips.scrollLeft) chips.scrollLeft = l - 4;
      else if (r > chips.scrollLeft + chips.clientWidth) chips.scrollLeft = r - chips.clientWidth + 4;
    }
    if (!$("scan").hidden) renderScan();
  }
  $("wChips").addEventListener("click", function (e) {
    var b = e.target.closest("[data-id]");
    if (!b) return;
    state.currentId = b.getAttribute("data-id"); save(); renderWidget();
  });

  function step(d) {
    var n = state.items.length;
    var i = idxOf(current().id);
    i = (i + d + n) % n;
    state.currentId = state.items[i].id; save(); renderWidget();
  }
  $("wPrev").addEventListener("click", function () { step(-1); });
  $("wNext").addEventListener("click", function () { step(1); });
  $("scanPrev").addEventListener("click", function () { step(-1); });
  $("scanNext").addEventListener("click", function () { step(1); });

  // 左右滑動
  function addSwipe(el, onTap) {
    var sx = 0, sy = 0, st = 0, active = false;
    el.addEventListener("pointerdown", function (e) { sx = e.clientX; sy = e.clientY; st = Date.now(); active = true; });
    el.addEventListener("pointerup", function (e) {
      if (!active) return; active = false;
      e.stopPropagation();
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { step(dx < 0 ? 1 : -1); return; }
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && onTap) onTap();
    });
    el.addEventListener("pointercancel", function () { active = false; });
  }
  addSwipe($("widget"), null);
  addSwipe($("wCode"), openScan);
  addSwipe($("scanCode"), null);
  $("wCode").addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openScan(); } });

  // ---------- 掃描模式 ----------
  function renderScan() {
    var it = current();
    var i = idxOf(it.id);
    $("scanName").textContent = it.name;
    $("scanCat").textContent = it.cat;
    renderInto($("scanSvg"), it);
    $("scanText").textContent = it.fmt === "ean13" ? "" : it.value;
    $("scanText").hidden = it.fmt === "ean13";
    $("scanPage").textContent = (i + 1) + " / " + state.items.length;
  }
  function openScan() { renderScan(); $("scan").hidden = false; }
  function closeScan() { $("scan").hidden = true; }
  $("scanClose").addEventListener("click", closeScan);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (!$("confirmWrap").hidden) closeConfirm(); else if (!$("sheetWrap").hidden) closeSheet(); else closeScan(); }
    if (!$("scan").hidden && $("sheetWrap").hidden) {
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    }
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
  var ICON_STAR = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8z"/></svg>';

  function renderList() {
    var n = state.items.length;
    $("mCount").textContent = "共 " + n + " 張・範例資料";
    var q = query;
    var shown = state.items.filter(function (it) {
      if (filter !== "全部" && it.cat !== filter) return false;
      if (q && (it.name + " " + it.value).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var filtering = filter !== "全部" || !!q;
    $("mList").innerHTML = shown.map(function (it) {
      var i = idxOf(it.id);
      var isDef = it.id === state.defaultId;
      var r = Barcodes.svg(it.fmt, it.value, { digits: true });
      return '<li class="item" data-id="' + esc(it.id) + '">' +
        '<div class="item-top">' +
          '<div class="item-prev">' + (r.ok ? r.svg : "") + "</div>" +
          '<div class="item-info">' +
            '<div class="item-name"><span class="nm">' + esc(it.name) + "</span>" + (isDef ? '<span class="default-mark">預設顯示</span>' : "") + "</div>" +
            '<div class="item-meta"><span>' + esc(it.cat) + "</span><span>·</span><span>" + FMT_LABEL[it.fmt] + '</span><span>·</span><span class="item-val">' + esc(it.value) + "</span></div>" +
          "</div>" +
        "</div>" +
        '<div class="item-actions">' +
          '<button type="button" class="a-btn" data-act="up" aria-label="上移 ' + esc(it.name) + '"' + (i === 0 || filtering ? " disabled" : "") + ">" + ICON_UP + "</button>" +
          '<button type="button" class="a-btn" data-act="down" aria-label="下移 ' + esc(it.name) + '"' + (i === n - 1 || filtering ? " disabled" : "") + ">" + ICON_DOWN + "</button>" +
          '<button type="button" class="a-btn star" data-act="star" aria-pressed="' + isDef + '" aria-label="設為預設顯示">' + ICON_STAR + "<span>" + (isDef ? "預設" : "設為預設") + "</span></button>" +
          '<span class="a-spacer"></span>' +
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
    else if (act === "star") { state.defaultId = id; state.currentId = id; toast("已設為預設顯示"); }
    else if (act === "edit") { openSheet(id); return; }
    else if (act === "del") {
      if (state.items.length <= 1) { toast("至少要保留一張條碼"); return; }
      ask("要刪除「" + state.items[i].name + "」嗎？", "刪除", function () {
        state.items.splice(i, 1);
        if (state.defaultId === id) state.defaultId = state.items[0].id;
        if (state.currentId === id) state.currentId = state.defaultId;
        save(); renderList(); renderWidget(); toast("已刪除");
      });
      return;
    }
    save(); renderList(); renderWidget();
  });

  $("mReset").addEventListener("click", function () {
    ask("要把所有條碼重設成原本的範例資料嗎？", "重設", function () {
      state = defaults(); save(); filter = "全部"; query = ""; $("mSearch").value = "";
      renderFilters(); renderList(); setStyle(state.style); toast("已重設為範例資料");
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
  function openSheet(id) {
    editingId = id || null;
    $("sheetTitle").textContent = id ? "編輯條碼" : "新增條碼";
    $("impMsg").hidden = true;
    var it = id ? findIn(state.items, id) : null;
    $("fName").value = it ? it.name : "";
    $("fCat").value = it ? it.cat : "其他";
    $("fFmt").value = it ? it.fmt : "code128";
    $("fValue").value = it ? it.value : "";
    document.querySelector(".demo-import").hidden = !!id;
    updatePreview();
    $("sheetWrap").hidden = false;
    setTimeout(function () { if (!id) $("fName").focus({ preventScroll: true }); }, 50);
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
      $("previewText").textContent = fmt === "ean13" ? "" : r.normalized;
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
    $("fName").value = src.name; $("fCat").value = src.cat; $("fFmt").value = src.fmt; $("fValue").value = src.value;
    updatePreview();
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
    if (editingId) {
      var it = findIn(state.items, editingId);
      it.name = name; it.cat = $("fCat").value; it.fmt = fmt; it.value = norm;
      toast("已更新「" + name + "」");
    } else {
      var id = "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      state.items.push({ id: id, name: name, cat: $("fCat").value, fmt: fmt, value: norm });
      state.currentId = id;
      filter = "全部"; query = ""; $("mSearch").value = ""; renderFilters();
      toast("已新增「" + name + "」");
    }
    save(); closeSheet(); renderList(); renderWidget();
  });

  // ---------- 提示 ----------
  var toastTimer = null;
  function toast(msg) {
    var t = $("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 1800);
  }

  // ---------- 啟動 ----------
  // 每次開啟時，小工具顯示預設的那張
  state.currentId = state.defaultId;
  renderFilters();
  setStyle(state.style);
  setView("home");
  renderList();

  // 測試用
  window.__demo = { getState: function () { return clone(state); } };
})();

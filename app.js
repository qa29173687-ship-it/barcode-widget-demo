(function () {
  "use strict";

  var KEY = "checkout-widget-demo-v6";
  var COLORS = [
    { id: "green", bg: "#0E9F6E" },
    { id: "red", bg: "#D64545" },
    { id: "blue", bg: "#2F6FED" },
    { id: "slate", bg: "#3F4754" },
    { id: "teal", bg: "#0F766E" },
    { id: "orange", bg: "#E07A2F" },
    { id: "navy", bg: "#1E3A5F" },
    { id: "amber", bg: "#C8962E" },
    { id: "brown", bg: "#8A5A3B" },
    { id: "pink", bg: "#C4517A" },
    { id: "black", bg: "#1F2933" },
    { id: "forest", bg: "#1F6B45" }
  ];

  var DEFAULTS = [
    { id: "line", name: "LINE Pay", short: "LINE Pay", mono: "LP", color: "green", installed: true, mode: "checkout", target: "pay", link: "" },
    { id: "jko", name: "街口支付", short: "街口", mono: "街口", color: "red", installed: true, mode: "checkout", target: "pay", link: "" },
    { id: "px", name: "全支付", short: "全支付", mono: "全支", color: "blue", installed: true, mode: "checkout", target: "pay", link: "" },
    { id: "gpay", name: "Google 錢包", short: "G 錢包", mono: "G", color: "slate", installed: true, mode: "home", target: "pay", link: "" },
    { id: "fami", name: "全家 FamiPay", short: "全家", mono: "全家", color: "forest", installed: true, mode: "checkout", target: "pay", link: "" },
    { id: "seven", name: "7-ELEVEN", short: "7-11", mono: "7-11", color: "orange", installed: true, mode: "home", target: "pay", link: "" },
    { id: "pxmart", name: "全聯", short: "全聯", mono: "PX", color: "navy", installed: true, mode: "home", target: "pay", link: "" },
    { id: "easy", name: "悠遊付", short: "悠遊付", mono: "悠遊", color: "teal", installed: true, mode: "checkout", target: "pay", link: "" },
    { id: "twmp", name: "台灣 Pay", short: "台灣Pay", mono: "台", color: "orange", installed: true, mode: "checkout", target: "pay", link: "" },
    { id: "costco", name: "好市多", short: "好市多", mono: "好市多", color: "red", installed: true, mode: "home", target: "pay", link: "" },
    { id: "sbux", name: "星巴克", short: "星巴克", mono: "星", color: "forest", installed: true, mode: "home", target: "pay", link: "" },
    { id: "cpc", name: "中油 Pay", short: "中油", mono: "中油", color: "blue", installed: false, mode: "checkout", target: "pay", link: "" },
    { id: "watson", name: "屈臣氏", short: "屈臣氏", mono: "屈臣氏", color: "teal", installed: false, mode: "home", target: "pay", link: "" },
    { id: "pi", name: "Pi 拍錢包", short: "Pi", mono: "Pi", color: "amber", installed: false, mode: "checkout", target: "pay", link: "" },
    { id: "open", name: "OPEN 錢包", short: "OPEN", mono: "OP", color: "navy", installed: true, mode: "checkout", target: "pay", link: "" },
    { id: "icash", name: "icash Pay", short: "icash", mono: "ic", color: "orange", installed: true, mode: "checkout", target: "pay", link: "" },
    { id: "ipass", name: "iPASS MONEY", short: "iPASS", mono: "iP", color: "amber", installed: false, mode: "checkout", target: "pay", link: "" },
    { id: "momo", name: "momo 購物", short: "momo", mono: "mo", color: "pink", installed: true, mode: "home", target: "pay", link: "" }
  ];

  var CATALOG = [
    { id: "open", name: "OPEN 錢包", short: "OPEN", mono: "OP", color: "navy", group: "common", mode: "checkout" },
    { id: "icash", name: "icash Pay", short: "icash", mono: "ic", color: "orange", group: "common", mode: "checkout" },
    { id: "ipass", name: "iPASS MONEY", short: "iPASS", mono: "iP", color: "orange", group: "common", mode: "checkout" },
    { id: "plus", name: "全盈+PAY", short: "全盈+", mono: "全盈", color: "teal", group: "common", mode: "checkout" },
    { id: "esun", name: "玉山 Wallet", short: "玉山", mono: "玉山", color: "green", group: "common", mode: "home" },
    { id: "taishin", name: "台新 Pay", short: "台新", mono: "台新", color: "red", group: "common", mode: "checkout" },
    { id: "momo", name: "momo 購物", short: "momo", mono: "mo", color: "pink", group: "common", mode: "home" },
    { id: "lineapp", name: "LINE", short: "LINE", mono: "L", color: "green", group: "other", mode: "home" },
    { id: "maps", name: "地圖", short: "地圖", mono: "地", color: "blue", group: "other", mode: "home" },
    { id: "camera", name: "相機", short: "相機", mono: "相", color: "slate", group: "other", mode: "home" },
    { id: "calc", name: "計算機", short: "計算", mono: "計", color: "brown", group: "other", mode: "home" }
  ];

  var PAGES = ["付款碼頁面", "掃碼頁面", "會員結帳頁"];

  function $(id) { return document.getElementById(id); }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function colorOf(id) {
    for (var i = 0; i < COLORS.length; i++) if (COLORS[i].id === id) return COLORS[i];
    return COLORS[3];
  }
  function lenClass(mono) {
    var n = String(mono || "").length;
    return n >= 4 ? " len4" : n === 3 ? " len3" : "";
  }
  function badge(item, size) {
    var mono = item.mono || item.short || "";
    return '<span class="badge badge-' + size + lenClass(mono) + '" style="--c:' + colorOf(item.color).bg + '">' + esc(mono) + "</span>";
  }
  function subtitle(item) {
    if (item.mode !== "checkout") return "直接開首頁";
    if (item.link) return "直達結帳頁";
    return item.target === "scan" ? "直達掃碼" : "直達付款碼";
  }
  function launchDetail(item) {
    if (item.mode !== "checkout") return "直接開啟 APP 首頁";
    if (item.link) return "直達結帳頁";
    return item.target === "scan" ? "直達掃碼頁" : "直達付款碼";
  }

  function defaults() {
    return { items: clone(DEFAULTS), size: "M", view: "home", autoFront: true };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.items)) return defaults();
      data.items = data.items.filter(function (it) { return it && it.id && it.name; });
      if (!data.items.length) data.items = clone(DEFAULTS);
      data.size = data.size === "S" || data.size === "L" ? data.size : "M";
      data.autoFront = data.autoFront !== false;
      data.view = data.view === "settings" ? "settings" : "home";
      return data;
    } catch (e) {
      return defaults();
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  var state = load();
  var filter = "all";
  var sorting = false;
  var editingId = null;
  var draft = null;
  var launchTimer = null;
  var toastTimer = null;
  var pendingRemove = null;

  function findItem(id) {
    for (var i = 0; i < state.items.length; i++) if (state.items[i].id === id) return state.items[i];
    return null;
  }
  function indexOf(id) {
    for (var i = 0; i < state.items.length; i++) if (state.items[i].id === id) return i;
    return -1;
  }

  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 1800);
  }

  function setView(view) {
    state.view = view === "settings" ? "settings" : "home";
    $("screenHome").hidden = state.view !== "home";
    $("screenSettings").hidden = state.view !== "settings";
    $("viewHome").setAttribute("aria-selected", state.view === "home");
    $("viewSettings").setAttribute("aria-selected", state.view === "settings");
    $("sizeGroup").hidden = state.view !== "home";
    save();
    if (state.view === "settings") renderSettings();
    else renderWidget();
  }

  function setSize(size) {
    state.size = size === "S" || size === "L" ? size : "M";
    $("widget").setAttribute("data-size", state.size);
    ["sizeS", "sizeM", "sizeL"].forEach(function (id) {
      $(id).setAttribute("aria-checked", $(id).getAttribute("data-size") === state.size);
    });
    document.querySelectorAll("#pinWrap [data-size]").forEach(function (b) {
      b.setAttribute("aria-checked", b.getAttribute("data-size") === state.size);
    });
    save();
    requestAnimationFrame(updateFade);
  }

  function renderWidget() {
    $("tileGrid").innerHTML = state.items.map(function (it) {
      return '<button type="button" class="tile" data-launch="' + esc(it.id) + '" aria-label="開啟 ' + esc(it.name) + '">' +
        badge(it, "tile") + '<span class="tile-name">' + esc(it.short) + "</span></button>";
    }).join("");
    $("widget").setAttribute("data-size", state.size);
    requestAnimationFrame(updateFade);
  }

  function updateFade() {
    var sc = $("widgetScroll");
    var w = $("widget");
    var more = sc.scrollHeight - sc.clientHeight > 4;
    var end = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4;
    w.classList.toggle("is-short", !more);
    w.classList.toggle("is-end", end);
  }

  function visibleItems() {
    if (filter !== "installed") return state.items;
    return state.items.filter(function (it) { return it.installed; });
  }

  function renderSettings() {
    var all = state.items.length;
    var installed = state.items.filter(function (it) { return it.installed; }).length;
    $("countAll").textContent = String(all);
    $("countInstalled").textContent = String(installed);
    $("filterAll").setAttribute("aria-selected", filter === "all");
    $("filterInstalled").setAttribute("aria-selected", filter === "installed");
    $("btnSort").setAttribute("aria-pressed", sorting);
    $("btnSort").textContent = sorting ? "完成" : "排序";
    $("mruToggle").setAttribute("aria-checked", state.autoFront ? "true" : "false");

    var list = visibleItems();
    if (!list.length) {
      $("rows").innerHTML = '<li class="empty">沒有符合的 APP</li>';
      return;
    }
    $("rows").innerHTML = list.map(function (it) {
      var i = indexOf(it.id);
      var sort = sorting
        ? '<div class="row-sort">' +
            '<button type="button" class="handle" data-drag="' + esc(it.id) + '" aria-label="拖曳排序 ' + esc(it.name) + '">' +
              '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="5" cy="4" r="1.3"/><circle cx="11" cy="4" r="1.3"/><circle cx="5" cy="8" r="1.3"/><circle cx="11" cy="8" r="1.3"/><circle cx="5" cy="12" r="1.3"/><circle cx="11" cy="12" r="1.3"/></svg>' +
            "</button>" +
            '<button type="button" class="move" data-move="up" data-id="' + esc(it.id) + '" aria-label="上移 ' + esc(it.name) + '"' + (i === 0 ? " disabled" : "") + ">↑</button>" +
            '<button type="button" class="move" data-move="down" data-id="' + esc(it.id) + '" aria-label="下移 ' + esc(it.name) + '"' + (i === state.items.length - 1 ? " disabled" : "") + ">↓</button>" +
          "</div>"
        : "";
      var side = sorting
        ? ""
        : '<div class="row-side">' +
            '<button type="button" class="ghost" data-test="' + esc(it.id) + '">測試</button>' +
            '<button type="button" class="chev-btn" data-edit="' + esc(it.id) + '" aria-label="設定 ' + esc(it.name) + '">›</button>' +
          "</div>";
      return '<li class="row" data-id="' + esc(it.id) + '">' + sort +
        '<button type="button" class="row-main" data-edit="' + esc(it.id) + '">' +
          badge(it, "row") +
          '<span class="row-text"><span class="row-name">' + esc(it.name) + '</span><span class="row-sub">' + esc(subtitle(it)) + (it.installed ? "" : " · 未安裝") + "</span></span>" +
        "</button>" + side + "</li>";
    }).join("");
  }

  function moveItem(id, dir) {
    var i = indexOf(id);
    var j = i + dir;
    if (i < 0 || j < 0 || j >= state.items.length) return;
    var t = state.items[i];
    state.items[i] = state.items[j];
    state.items[j] = t;
    save();
    renderSettings();
    renderWidget();
  }

  function promote(id) {
    if (!state.autoFront) return false;
    var i = indexOf(id);
    if (i <= 0) return i === 0;
    var item = state.items.splice(i, 1)[0];
    state.items.unshift(item);
    save();
    renderWidget();
    renderSettings();
    return true;
  }

  function openLaunch(id) {
    var it = findItem(id);
    if (!it) return;
    var moved = promote(id);
    it = findItem(id);
    $("launchBadge").outerHTML = badge(it, "lg").replace('class="badge', 'id="launchBadge" class="badge');
    $("launchTitle").textContent = "正在開啟 " + it.short + "…" + (moved ? "（已自動排到第 1 格）" : "");
    $("launchSub").textContent = launchDetail(it);
    $("launch").hidden = false;
    clearTimeout(launchTimer);
    launchTimer = setTimeout(function () { $("launch").hidden = true; }, 2600);
  }
  function closeLaunch() {
    clearTimeout(launchTimer);
    $("launch").hidden = true;
  }

  function renderSwatches() {
    $("editColors").innerHTML = COLORS.map(function (c) {
      return '<button type="button" class="swatch" role="radio" data-color="' + c.id + '" aria-checked="' + (draft.color === c.id) + '" aria-label="代表色" style="--c:' + c.bg + '"></button>';
    }).join("");
  }
  function renderEdit() {
    $("editBadge").outerHTML = badge(draft, "xl").replace('class="badge', 'id="editBadge" class="badge');
    $("editShort").value = draft.short;
    $("modeHome").setAttribute("aria-checked", draft.mode === "home");
    $("modeCheckout").setAttribute("aria-checked", draft.mode === "checkout");
    $("checkoutOpts").hidden = draft.mode !== "checkout";
    $("targetPay").setAttribute("aria-checked", draft.target !== "scan");
    $("targetScan").setAttribute("aria-checked", draft.target === "scan");
    $("editLink").value = draft.link || "";
    renderSwatches();
  }
  function openEdit(id) {
    var it = findItem(id);
    if (!it) return;
    editingId = id;
    draft = clone(it);
    $("advancedBox").hidden = true;
    $("advancedToggle").setAttribute("aria-expanded", "false");
    $("pageList").hidden = true;
    renderEdit();
    $("editWrap").hidden = false;
  }
  function closeEdit() {
    $("editWrap").hidden = true;
    editingId = null;
    draft = null;
  }
  function commitEdit() {
    if (!editingId || !draft) return;
    var it = findItem(editingId);
    if (!it) { closeEdit(); return; }
    var short = $("editShort").value.trim();
    it.short = short || it.name.slice(0, 6);
    it.mono = draft.mono;
    it.color = draft.color;
    it.mode = draft.mode;
    it.target = draft.target;
    it.link = $("editLink").value.trim();
    save();
    closeEdit();
    renderSettings();
    renderWidget();
    toast("已更新，桌面小工具已同步");
  }

  function catalogAvailable() {
    var used = {};
    state.items.forEach(function (it) { used[it.id] = true; used[it.name] = true; });
    return CATALOG.filter(function (c) { return !used[c.id] && !used[c.name]; });
  }
  function renderAdd() {
    var q = $("addSearch").value.trim().toLowerCase();
    var list = catalogAvailable().filter(function (c) {
      return !q || c.name.toLowerCase().indexOf(q) >= 0 || c.short.toLowerCase().indexOf(q) >= 0;
    });
    var common = list.filter(function (c) { return c.group === "common"; });
    var other = list.filter(function (c) { return c.group !== "common"; });
    function block(title, arr) {
      if (!arr.length) return "";
      return '<div class="add-group">' + title + "</div>" + arr.map(function (c) {
        return '<button type="button" class="add-item" data-add="' + esc(c.id) + '">' + badge(c, "row") +
          '<span class="nm">' + esc(c.name) + '</span><span class="st">點一下加入</span></button>';
      }).join("");
    }
    var html = block("常見支付與超商", common) + block("其他已安裝 APP", other);
    $("addList").innerHTML = html || '<p class="empty">沒有符合的 APP</p>';
  }
  function openAdd() {
    $("addSearch").value = "";
    renderAdd();
    $("addWrap").hidden = false;
  }
  function addFromCatalog(id) {
    var c = null;
    for (var i = 0; i < CATALOG.length; i++) if (CATALOG[i].id === id) c = CATALOG[i];
    if (!c) return;
    state.items.push({
      id: c.id, name: c.name, short: c.short, mono: c.mono, color: c.color,
      installed: true, mode: c.mode, target: "pay", link: ""
    });
    save();
    renderAdd();
    renderSettings();
    renderWidget();
    toast("已加入「" + c.short + "」");
  }

  function closeAllSheets() {
    $("editWrap").hidden = true;
    $("addWrap").hidden = true;
    $("pinWrap").hidden = true;
    $("confirmWrap").hidden = true;
    $("helpWrap").hidden = true;
  }

  $("viewHome").addEventListener("click", function () { setView("home"); });
  $("viewSettings").addEventListener("click", function () { setView("settings"); });
  $("sizeL").addEventListener("click", function () { setSize("L"); });
  $("sizeM").addEventListener("click", function () { setSize("M"); });
  $("sizeS").addEventListener("click", function () { setSize("S"); });
  $("pinWrap").addEventListener("click", function (e) {
    var b = e.target.closest("[data-size]");
    if (!b) return;
    setSize(b.getAttribute("data-size"));
  });

  $("tileGrid").addEventListener("click", function (e) {
    var b = e.target.closest("[data-launch]");
    if (!b) return;
    openLaunch(b.getAttribute("data-launch"));
  });
  $("launchClose").addEventListener("click", closeLaunch);
  $("widgetScroll").addEventListener("scroll", updateFade, { passive: true });

  $("filterAll").addEventListener("click", function () { filter = "all"; renderSettings(); });
  $("filterInstalled").addEventListener("click", function () { filter = "installed"; renderSettings(); });
  $("btnSort").addEventListener("click", function () {
    sorting = !sorting;
    if (sorting && state.autoFront) {
      state.autoFront = false;
      save();
      toast("已改為手動排序");
    }
    renderSettings();
  });
  $("mruToggle").addEventListener("click", function () {
    state.autoFront = !state.autoFront;
    save();
    renderSettings();
  });
  function openHelp() { $("helpWrap").hidden = false; }
  $("helpBtn").addEventListener("click", openHelp);
  $("helpBtnMru").addEventListener("click", openHelp);
  $("helpBtnEdit").addEventListener("click", openHelp);
  $("btnPin").addEventListener("click", function () { $("pinWrap").hidden = false; });
  $("btnAdd").addEventListener("click", openAdd);
  $("addSearch").addEventListener("input", renderAdd);
  $("addList").addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]");
    if (!b) return;
    addFromCatalog(b.getAttribute("data-add"));
  });

  $("rows").addEventListener("click", function (e) {
    var test = e.target.closest("[data-test]");
    if (test) { openLaunch(test.getAttribute("data-test")); return; }
    var mv = e.target.closest("[data-move]");
    if (mv && !mv.disabled) { moveItem(mv.getAttribute("data-id"), mv.getAttribute("data-move") === "up" ? -1 : 1); return; }
    if (e.target.closest("[data-drag]")) return;
    var edit = e.target.closest("[data-edit]");
    if (edit && !sorting) openEdit(edit.getAttribute("data-edit"));
  });

  $("editShort").addEventListener("input", function () {
    if (!draft) return;
    draft.short = $("editShort").value;
  });
  $("editColors").addEventListener("click", function (e) {
    var b = e.target.closest("[data-color]");
    if (!b || !draft) return;
    draft.color = b.getAttribute("data-color");
    renderEdit();
  });
  $("modeHome").addEventListener("click", function () { if (draft) { draft.mode = "home"; renderEdit(); } });
  $("modeCheckout").addEventListener("click", function () { if (draft) { draft.mode = "checkout"; renderEdit(); } });
  $("targetPay").addEventListener("click", function () { if (draft) { draft.target = "pay"; renderEdit(); } });
  $("targetScan").addEventListener("click", function () { if (draft) { draft.target = "scan"; renderEdit(); } });
  $("advancedToggle").addEventListener("click", function () {
    var open = $("advancedBox").hidden;
    $("advancedBox").hidden = !open;
    $("advancedToggle").setAttribute("aria-expanded", open ? "true" : "false");
  });
  $("btnScanPages").addEventListener("click", function () {
    $("pageList").hidden = false;
    $("pageList").innerHTML = PAGES.map(function (name) {
      return '<button type="button" class="page-opt" data-page="' + esc(name) + '">' + esc(name) + "</button>";
    }).join("");
  });
  $("pageList").addEventListener("click", function (e) {
    var b = e.target.closest("[data-page]");
    if (!b || !draft) return;
    draft.link = b.getAttribute("data-page");
    $("editLink").value = draft.link;
    toast("已選擇「" + draft.link + "」");
  });
  $("btnDone").addEventListener("click", commitEdit);
  $("btnRemove").addEventListener("click", function () {
    if (!editingId) return;
    var it = findItem(editingId);
    pendingRemove = editingId;
    $("confirmText").textContent = "要移除「" + (it ? it.name : "") + "」這張快捷嗎？";
    $("confirmWrap").hidden = false;
  });
  $("confirmYes").addEventListener("click", function () {
    var i = indexOf(pendingRemove);
    if (i >= 0) state.items.splice(i, 1);
    pendingRemove = null;
    $("confirmWrap").hidden = true;
    closeEdit();
    save();
    renderSettings();
    renderWidget();
    toast("已移除");
  });

  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-close]");
    if (!c) return;
    var which = c.getAttribute("data-close");
    if (which === "edit") closeEdit();
    if (which === "add") $("addWrap").hidden = true;
    if (which === "pin") $("pinWrap").hidden = true;
    if (which === "help") $("helpWrap").hidden = true;
    if (which === "confirm") { $("confirmWrap").hidden = true; pendingRemove = null; }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!$("confirmWrap").hidden) { $("confirmWrap").hidden = true; return; }
    if (!$("launch").hidden) { closeLaunch(); return; }
    closeAllSheets();
  });

  // 排序模式：拖曳把手
  (function () {
    var dragId = null;
    $("rows").addEventListener("pointerdown", function (e) {
      var h = e.target.closest("[data-drag]");
      if (!h || !sorting) return;
      dragId = h.getAttribute("data-drag");
      var row = h.closest(".row");
      if (row) row.classList.add("is-dragging");
      h.setPointerCapture(e.pointerId);
    });
    $("rows").addEventListener("pointermove", function (e) {
      if (!dragId) return;
      var el = document.elementFromPoint(e.clientX, e.clientY);
      var row = el && el.closest(".row");
      if (!row) return;
      var overId = row.getAttribute("data-id");
      if (!overId || overId === dragId) return;
      var from = indexOf(dragId);
      var to = indexOf(overId);
      if (from < 0 || to < 0) return;
      var item = state.items.splice(from, 1)[0];
      state.items.splice(to, 0, item);
      save();
      renderSettings();
      renderWidget();
      var again = $("rows").querySelector('.row[data-id="' + dragId + '"]');
      if (again) again.classList.add("is-dragging");
    });
    function endDrag() {
      dragId = null;
      var dragging = $("rows").querySelector(".is-dragging");
      if (dragging) dragging.classList.remove("is-dragging");
    }
    $("rows").addEventListener("pointerup", endDrag);
    $("rows").addEventListener("pointercancel", endDrag);
  })();

  function tick() {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, "0");
    var mm = String(now.getMinutes()).padStart(2, "0");
    $("sbTime").textContent = hh + ":" + mm;
    $("clockTime").textContent = hh + ":" + mm;
    var days = ["日", "一", "二", "三", "四", "五", "六"];
    $("clockDate").textContent = (now.getMonth() + 1) + "月" + now.getDate() + "日 星期" + days[now.getDay()];
  }
  tick();
  setInterval(tick, 30000);

  setSize(state.size);
  setView(state.view);
  renderWidget();
  renderSettings();

  window.__demo = {
    key: KEY,
    getState: function () { return clone(state); },
    reset: function () { state = defaults(); save(); filter = "all"; sorting = false; setSize(state.size); setView("home"); renderWidget(); renderSettings(); }
  };
})();

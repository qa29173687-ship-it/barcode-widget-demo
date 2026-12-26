/* 條碼產生器：Code 39、Code 128、EAN-13、QR Code（全部在本機產生，不需網路） */
(function (global) {
  "use strict";

  // ---------- Code 39 ----------
  var C39 = {
    "0": "nnnwwnwnn", "1": "wnnwnnnnw", "2": "nnwwnnnnw", "3": "wnwwnnnnn", "4": "nnnwwnnnw",
    "5": "wnnwwnnnn", "6": "nnwwwnnnn", "7": "nnnwnnwnw", "8": "wnnwnnwnn", "9": "nnwwnnwnn",
    "A": "wnnnnwnnw", "B": "nnwnnwnnw", "C": "wnwnnwnnn", "D": "nnnnwwnnw", "E": "wnnnwwnnn",
    "F": "nnwnwwnnn", "G": "nnnnnwwnw", "H": "wnnnnwwnn", "I": "nnwnnwwnn", "J": "nnnnwwwnn",
    "K": "wnnnnnnww", "L": "nnwnnnnww", "M": "wnwnnnnwn", "N": "nnnnwnnww", "O": "wnnnwnnwn",
    "P": "nnwnwnnwn", "Q": "nnnnnnwww", "R": "wnnnnnwwn", "S": "nnwnnnwwn", "T": "nnnnwnwwn",
    "U": "wwnnnnnnw", "V": "nwwnnnnnw", "W": "wwwnnnnnn", "X": "nwnnwnnnw", "Y": "wwnnwnnnn",
    "Z": "nwwnwnnnn", "-": "nwnnnnwnw", ".": "wwnnnnwnn", " ": "nwwnnnwnn", "$": "nwnwnwnnn",
    "/": "nwnwnnnwn", "+": "nwnnnwnwn", "%": "nnnwnwnwn", "*": "nwnnwnwnn"
  };

  function code39(text) {
    var t = String(text).toUpperCase();
    if (!t) return { ok: false, error: "請輸入條碼內容" };
    for (var i = 0; i < t.length; i++) {
      if (t[i] === "*" || !C39[t[i]]) return { ok: false, error: "Code 39 只能用數字、大寫英文和 - . 空格 $ / + %" };
    }
    var chars = ("*" + t + "*").split("");
    var bars = []; // {x, w}
    var x = 10; // 左靜區
    var WIDE = 3;
    chars.forEach(function (ch, ci) {
      var p = C39[ch];
      for (var k = 0; k < 9; k++) {
        var w = p[k] === "w" ? WIDE : 1;
        if (k % 2 === 0) bars.push({ x: x, w: w });
        x += w;
      }
      if (ci < chars.length - 1) x += 1; // 字元間隔
    });
    x += 10;
    return { ok: true, bars: bars, width: x, text: t, normalized: t };
  }

  // ---------- Code 128 ----------
  var C128 = [
    "212222","222122","222221","121223","121322","131222","122213","122312","132212","221213",
    "221312","231212","112232","122132","122231","113222","123122","123221","223211","221132",
    "221231","213212","223112","312131","311222","321122","321221","312212","322112","322211",
    "212123","212321","232121","111323","131123","131321","112313","132113","132311","211313",
    "231113","231311","112133","112331","132131","113123","113321","133121","313121","211331",
    "231131","213113","213311","213131","311123","311321","331121","312113","312311","332111",
    "314111","221411","431111","111224","111422","121124","121421","141122","141221","112214",
    "112412","122114","122411","142112","142211","241211","221114","413111","241112","134111",
    "111242","121142","121241","114212","124112","124211","411212","421112","421211","212141",
    "214121","412121","111143","111341","131141","114113","114311","411113","411311","113141",
    "114131","311141","411131","211412","211214","211232","2331112"
  ];

  function code128(text) {
    var t = String(text);
    if (!t) return { ok: false, error: "請輸入條碼內容" };
    for (var i = 0; i < t.length; i++) {
      var c = t.charCodeAt(i);
      if (c < 32 || c > 126) return { ok: false, error: "Code 128 只能用英數字和半形符號" };
    }
    var codes = [];
    var allDigits = /^\d+$/.test(t);
    if (allDigits && t.length >= 4 && t.length % 2 === 0) {
      codes.push(105); // Start C
      for (var j = 0; j < t.length; j += 2) codes.push(parseInt(t.substr(j, 2), 10));
    } else {
      codes.push(104); // Start B
      for (var k = 0; k < t.length; k++) codes.push(t.charCodeAt(k) - 32);
    }
    var sum = codes[0];
    for (var m = 1; m < codes.length; m++) sum += codes[m] * m;
    codes.push(sum % 103);
    codes.push(106);
    var bars = [];
    var x = 10;
    codes.forEach(function (code) {
      var p = C128[code];
      var pos = x;
      for (var n = 0; n < p.length; n++) {
        var w = +p[n];
        if (n % 2 === 0) bars.push({ x: pos, w: w });
        pos += w;
      }
      x = pos;
    });
    x += 10;
    return { ok: true, bars: bars, width: x, text: t, normalized: t };
  }

  // ---------- EAN-13 ----------
  var L = ["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"];
  var G = ["0100111","0110011","0011011","0100001","0011101","0111001","0000101","0010001","0001001","0010111"];
  var R = ["1110010","1100110","1101100","1000010","1011100","1001110","1010000","1000100","1001000","1110100"];
  var PAR = ["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];

  function ean13Check(d12) {
    var s = 0;
    for (var i = 0; i < 12; i++) s += (+d12[i]) * (i % 2 === 0 ? 1 : 3);
    return (10 - (s % 10)) % 10;
  }

  function ean13(text) {
    var t = String(text).replace(/\s/g, "");
    if (!t) return { ok: false, error: "請輸入條碼內容" };
    if (!/^\d+$/.test(t)) return { ok: false, error: "EAN-13 只能輸入數字" };
    if (t.length !== 12 && t.length !== 13) return { ok: false, error: "EAN-13 需要 12 或 13 位數字（目前 " + t.length + " 位）" };
    var chk = ean13Check(t.slice(0, 12));
    var note = "";
    if (t.length === 12) { t = t + chk; note = "已自動補上檢查碼 " + chk; }
    else if (+t[12] !== chk) return { ok: false, error: "檢查碼不正確，最後一位應為 " + chk };

    var bits = "101";
    var par = PAR[+t[0]];
    for (var i = 1; i <= 6; i++) bits += (par[i - 1] === "L" ? L : G)[+t[i]];
    bits += "01010";
    for (var j = 7; j <= 12; j++) bits += R[+t[j]];
    bits += "101";
    var bars = [];
    var left = 11; // 左側靜區（放第一碼數字）
    var k = 0;
    while (k < bits.length) {
      if (bits[k] === "1") {
        var s = k;
        while (k < bits.length && bits[k] === "1") k++;
        bars.push({ x: left + s, w: k - s });
      } else k++;
    }
    return { ok: true, bars: bars, width: left + 95 + 7, text: t, normalized: t, note: note, ean: true, left: left };
  }

  // ---------- QR Code ----------
  function qr(text) {
    var t = String(text);
    if (!t) return { ok: false, error: "請輸入條碼內容" };
    if (typeof qrcode !== "function") return { ok: false, error: "QR 產生器未載入" };
    try {
      if (qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs["UTF-8"]) qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
      var q = qrcode(0, "M");
      q.addData(t);
      q.make();
      var n = q.getModuleCount();
      var mods = [];
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) mods.push({ r: r, c: c });
      return { ok: true, qr: true, modules: mods, count: n, text: t, normalized: t };
    } catch (e) {
      return { ok: false, error: "內容太長，無法產生 QR Code" };
    }
  }

  function encode(format, value) {
    if (format === "code39") return code39(value);
    if (format === "code128") return code128(value);
    if (format === "ean13") return ean13(value);
    if (format === "qr") return qr(value);
    return { ok: false, error: "不支援的格式" };
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // 產生 SVG 字串。opts.digits: EAN-13 在條碼下方顯示數字（小預覽可關閉）
  function svg(format, value, opts) {
    opts = opts || {};
    var res = encode(format, value);
    if (!res.ok) return { ok: false, error: res.error, svg: "" };
    var out;
    if (res.qr) {
      var quiet = 4, size = res.count + quiet * 2;
      var d = res.modules.map(function (m) { return "M" + (m.c + quiet) + " " + (m.r + quiet) + "h1v1h-1z"; }).join("");
      out = '<svg class="qr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + " " + size + '" shape-rendering="crispEdges" role="img" aria-label="QR Code ' + esc(res.text) + '"><rect width="' + size + '" height="' + size + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
      return { ok: true, svg: out, normalized: res.normalized, modules: res.modules.length };
    }
    var H = 100;
    var showDigits = false; // 數字改由 HTML 顯示，避免條碼拉寬時數字變形
    var barH = showDigits ? 84 : H;
    var rects = res.bars.map(function (b) {
      var guard = false;
      if (showDigits) {
        // 起始、中間、結束的保護線較長
        var rel = b.x - res.left;
        guard = (rel < 3) || (rel >= 45 && rel < 50) || (rel >= 92);
      }
      return '<rect x="' + b.x + '" y="0" width="' + b.w + '" height="' + (guard ? 92 : barH) + '"/>';
    }).join("");
    var digits = "";
    if (showDigits) {
      var t = res.text;
      var fs = 13;
      digits += '<text x="' + (res.left - 2) + '" y="98" font-size="' + fs + '" text-anchor="end" font-family="ui-monospace, Menlo, Consolas, monospace">' + t[0] + "</text>";
      for (var i = 1; i <= 6; i++) digits += '<text x="' + (res.left + 3 + (i - 1) * 7 + 3.5) + '" y="98" font-size="' + fs + '" text-anchor="middle" font-family="ui-monospace, Menlo, Consolas, monospace">' + t[i] + "</text>";
      for (var j = 7; j <= 12; j++) digits += '<text x="' + (res.left + 50 + (j - 7) * 7 + 3.5) + '" y="98" font-size="' + fs + '" text-anchor="middle" font-family="ui-monospace, Menlo, Consolas, monospace">' + t[j] + "</text>";
    }
    out = '<svg class="linear" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + res.width + ' ' + H + '" preserveAspectRatio="' + (showDigits ? 'xMidYMid meet' : 'none') + '" shape-rendering="crispEdges" role="img" aria-label="barcode ' + esc(res.text) + '"><rect width="' + res.width + '" height="' + H + '" fill="#fff"/><g fill="#000">' + rects + '</g><g fill="#000">' + digits + '</g></svg>';
    return { ok: true, svg: out, normalized: res.normalized, note: res.note, bars: res.bars.length };
  }

  global.Barcodes = { encode: encode, svg: svg, ean13Check: ean13Check };
})(typeof window !== "undefined" ? window : globalThis);

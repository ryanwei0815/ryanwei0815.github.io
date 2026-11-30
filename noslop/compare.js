/* noslop before/after compare widget.
   Usage: <div class="nsc" data-nscompare data-base="noslop/shots/" data-start="3"></div>
   Builds brief tabs, a drag-to-compare phone and a one-click "noslop it" sweep.
   Labels are bilingual (.en / .zh spans) so the site's language toggle applies. */
(function () {
  var BRIEFS = [
    { id: 1, en: "Budget", zh: "记账", pen: "The home screen of a personal budgeting app that helps people control daily spending.", pzh: "一个帮人控制日常开销的个人记账 App 首页。", acc: ["Electric blue", "电光蓝"], hex: "#3D7BFF", reg: ["Dark", "深色"] },
    { id: 2, en: "Recipe", zh: "食谱", pen: "The recipe detail screen of a home-cooking app.", pzh: "家常菜 App 的菜谱详情页。", acc: ["Signal orange", "信号橙"], hex: "#FF6B1A", reg: ["Light", "浅色"] },
    { id: 3, en: "Film", zh: "胶片", pen: "The profile screen of a photo-sharing app for film photographers.", pzh: "胶片摄影师照片分享 App 的个人主页。", acc: ["Signal orange", "信号橙"], hex: "#FF6B1A", reg: ["Dark", "深色"] },
    { id: 4, en: "Home", zh: "家居", pen: "The living-room control screen of a smart home app.", pzh: "智能家居 App 的客厅控制页。", acc: ["Signal orange", "信号橙"], hex: "#FF6B1A", reg: ["Dark", "深色"] },
    { id: 5, en: "Shoe", zh: "跑鞋", pen: "The product detail screen for a running shoe in a store app.", pzh: "购物 App 里一双跑鞋的商品详情页。", acc: ["Signal orange", "信号橙"], hex: "#FF6B1A", reg: ["Light", "浅色"] },
    { id: 6, en: "Ring", zh: "戒指", pen: "The morning home screen of a smart-ring health app.", pzh: "智能戒指健康 App 的早晨首页。", acc: ["Lime", "青柠绿"], hex: "#C6F432", reg: ["Dark", "深色"] }
  ];
  var LIME = "#C6F432";

  var css = [
    ".nsc{background:var(--surface,#17171A);border-radius:24px;padding:16px;display:flex;flex-direction:column;gap:14px;box-shadow:inset 0 0 0 1px var(--hairline,#2A2A2E);color:var(--fg,#F5F5F7);font-family:var(--font,system-ui,sans-serif)}",
    ".nsc-tabs{display:flex;gap:4px;background:var(--canvas,#0E0E10);border-radius:999px;padding:4px;overflow-x:auto;scrollbar-width:none}",
    ".nsc-tabs::-webkit-scrollbar{display:none}",
    ".nsc-tab{flex:1 0 auto;height:30px;padding:0 12px;border:0;border-radius:999px;background:transparent;color:var(--muted,#8E8E93);font:500 13px var(--font,system-ui,sans-serif);cursor:pointer}",
    ".nsc-tab[aria-selected=true]{background:var(--surface-2,#1F1F23);color:var(--fg,#F5F5F7);box-shadow:inset 0 0 0 1px var(--hairline,#2A2A2E)}",
    ".nsc-prompt{font-size:13px;line-height:1.45;color:var(--muted,#8E8E93);min-height:38px;margin:0}",
    ".nsc-prompt b{font:500 10px/1 var(--mono,ui-monospace,monospace);letter-spacing:.08em;color:var(--faint,#5C5C63);margin-right:8px}",
    ".nsc-prompt q{color:var(--fg,#F5F5F7)}",
    ".nsc-stage{display:flex;justify-content:center}",
    ".nsc-col{width:min(100%,290px);display:flex;flex-direction:column;gap:8px}",
    ".nsc-sides{display:flex;justify-content:space-between}",
    ".nsc-chip{font:500 10px/1 var(--mono,ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase;padding:6px 8px;border-radius:6px;background:var(--surface-2,#1F1F23);color:var(--fg,#F5F5F7);transition:opacity .2s}",
    ".nsc-chip.r{background:" + LIME + ";color:#0B0B0D}",
    ".nsc-cmp{position:relative;width:100%;aspect-ratio:402/874;border-radius:32px;overflow:hidden;background:#000;box-shadow:0 0 0 1px var(--hairline,#2A2A2E),0 24px 50px -24px rgba(0,0,0,.8);touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:ew-resize}",
    ".nsc-cmp img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;max-width:none}",
    ".nsc-cmp .nsc-after{clip-path:inset(0 0 0 var(--x,50%))}",
    ".nsc-h{position:absolute;top:0;bottom:0;left:var(--x,50%);width:0;z-index:2}",
    ".nsc-h::before{content:'';position:absolute;top:0;bottom:0;left:-1px;width:2px;background:var(--fg,#F5F5F7)}",
    ".nsc-cmp.scan .nsc-h::before{background:" + LIME + ";box-shadow:0 0 16px 4px rgba(198,244,50,.55),0 0 2px rgba(198,244,50,1)}",
    ".nsc-grip{position:absolute;top:50%;left:0;transform:translate(-50%,-50%);width:34px;height:52px;border-radius:12px;background:var(--fg,#F5F5F7);border:0;padding:0;display:flex;align-items:center;justify-content:center;gap:4px;box-shadow:0 4px 14px rgba(0,0,0,.45);cursor:ew-resize}",
    ".nsc-grip i{width:2px;height:18px;border-radius:1px;background:#9A9AA0}",
    ".nsc-grip::after{content:'';position:absolute;bottom:-1px;left:50%;transform:translateX(-50%);width:14px;height:3px;border-radius:2px 2px 0 0;background:" + LIME + "}",
    ".nsc-grip:focus-visible{outline:2px solid " + LIME + ";outline-offset:3px}",
    ".nsc-ctl{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}",
    ".nsc-ro{display:flex;gap:16px;font:500 10px/1.4 var(--mono,ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--faint,#5C5C63)}",
    ".nsc-ro>span{display:flex;flex-direction:column;gap:3px}",
    ".nsc-ro b{font:500 13px var(--font,system-ui,sans-serif);letter-spacing:0;text-transform:none;color:var(--fg,#F5F5F7);display:flex;align-items:center;gap:6px}",
    ".nsc-sw{width:9px;height:9px;border-radius:3px;display:inline-block}",
    ".nsc-go{height:40px;padding:0 16px 0 12px;border-radius:999px;border:0;cursor:pointer;background:var(--surface-2,#1F1F23);color:var(--fg,#F5F5F7);font:500 14px var(--font,system-ui,sans-serif);display:inline-flex;align-items:center;gap:9px;box-shadow:inset 0 0 0 1px var(--hairline,#2A2A2E)}",
    ".nsc-go:hover{box-shadow:inset 0 0 0 1px var(--faint,#5C5C63)}",
    ".nsc-go:focus-visible,.nsc-tab:focus-visible{outline:2px solid " + LIME + ";outline-offset:2px}",
    ".nsc-led{width:8px;height:8px;border-radius:50%;background:#3A3A3E;transition:background .2s,box-shadow .2s}",
    ".nsc-go.on .nsc-led{background:" + LIME + ";box-shadow:0 0 8px rgba(198,244,50,.8)}",
    "@media (prefers-reduced-motion:reduce){.nsc *{transition:none!important}}"
  ].join("\n");

  function bi(en, zh) { return '<span class="en">' + en + '</span><span class="zh" lang="zh-CN">' + zh + "</span>"; }

  function build(root) {
    var base = root.getAttribute("data-base") || "noslop/shots/";
    var cur = Math.max(0, Math.min(5, parseInt(root.getAttribute("data-start") || "3", 10)));
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.innerHTML =
      '<div class="nsc-tabs" role="tablist" aria-label="Example brief"></div>' +
      '<p class="nsc-prompt"><b>PROMPT</b><q></q></p>' +
      '<div class="nsc-stage"><div class="nsc-col">' +
        '<div class="nsc-sides"><span class="nsc-chip l">' + bi("← Without", "← 不用") + '</span><span class="nsc-chip r">' + bi("With noslop →", "使用 noslop →") + "</span></div>" +
        '<div class="nsc-cmp" style="--x:50%"><img class="nsc-before" alt=""><img class="nsc-after" alt="">' +
          '<div class="nsc-h"><button class="nsc-grip" type="button" role="slider" aria-label="Compare without and with noslop" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><i></i><i></i></button></div>' +
        "</div>" +
      "</div></div>" +
      '<div class="nsc-ctl"><div class="nsc-ro" aria-live="polite"><span>' + bi("Accent", "强调色") + '<b class="nsc-acc"></b></span><span>' + bi("Register", "风格档") + '<b class="nsc-reg"></b></span></div>' +
      '<button class="nsc-go" type="button"><i class="nsc-led" aria-hidden="true"></i><span class="nsc-go-l"></span></button></div>';

    var tabs = root.querySelector(".nsc-tabs"), q = root.querySelector(".nsc-prompt q"),
        cmp = root.querySelector(".nsc-cmp"), grip = root.querySelector(".nsc-grip"),
        imB = root.querySelector(".nsc-before"), imA = root.querySelector(".nsc-after"),
        go = root.querySelector(".nsc-go"), goL = root.querySelector(".nsc-go-l"),
        chipL = root.querySelector(".nsc-chip.l"), chipR = root.querySelector(".nsc-chip.r"),
        acc = root.querySelector(".nsc-acc"), reg = root.querySelector(".nsc-reg");
    var x = 50, anim = null, dragging = false;

    function setX(v) {
      x = Math.max(0, Math.min(100, v));
      cmp.style.setProperty("--x", x + "%");
      grip.setAttribute("aria-valuenow", Math.round(x));
      grip.setAttribute("aria-valuetext", Math.round(100 - x) + "% with noslop");
      chipL.style.opacity = x < 8 ? 0.35 : 1;
      chipR.style.opacity = x > 92 ? 0.35 : 1;
      var on = x < 1;
      go.classList.toggle("on", on);
      goL.innerHTML = on ? bi("Show without", "看原版") : bi("noslop it", "一键 noslop");
    }
    function stop() { if (anim) { cancelAnimationFrame(anim); anim = null; } cmp.classList.remove("scan"); }
    function sweep(to) {
      stop();
      var from = x, dur = reduce ? 1 : 950, t0 = null;
      cmp.classList.add("scan");
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / dur), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        setX(from + (to - from) * e);
        if (p < 1) anim = requestAnimationFrame(step); else { anim = null; cmp.classList.remove("scan"); }
      }
      anim = requestAnimationFrame(step);
    }
    function load(i) {
      cur = i; var b = BRIEFS[i];
      imB.src = base + b.id + "-before.webp"; imB.alt = b.en + " screen made without noslop";
      imA.src = base + b.id + "-after.webp"; imA.alt = b.en + " screen made with noslop";
      q.innerHTML = bi(b.pen, b.pzh);
      acc.innerHTML = '<i class="nsc-sw" style="background:' + b.hex + '"></i>' + bi(b.acc[0], b.acc[1]);
      reg.innerHTML = bi(b.reg[0], b.reg[1]);
      Array.prototype.forEach.call(tabs.children, function (t, k) { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      stop(); setX(50);
    }

    BRIEFS.forEach(function (b, i) {
      var t = document.createElement("button");
      t.className = "nsc-tab"; t.type = "button"; t.setAttribute("role", "tab"); t.innerHTML = bi(b.en, b.zh);
      t.addEventListener("click", function () { load(i); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          var n = (i + (e.key === "ArrowRight" ? 1 : 5)) % 6; load(n); tabs.children[n].focus(); e.preventDefault();
        }
      });
      tabs.appendChild(t);
    });

    go.addEventListener("click", function () { sweep(x < 1 ? 100 : 0); });
    function fromEvent(e) { var r = cmp.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; }
    cmp.addEventListener("pointerdown", function (e) { dragging = true; stop(); cmp.setPointerCapture(e.pointerId); setX(fromEvent(e)); });
    cmp.addEventListener("pointermove", function (e) { if (dragging) setX(fromEvent(e)); });
    ["pointerup", "pointercancel"].forEach(function (n) { cmp.addEventListener(n, function () { dragging = false; }); });
    grip.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowLeft") setX(x - 5); else if (k === "ArrowRight") setX(x + 5);
      else if (k === "Home") setX(0); else if (k === "End") setX(100); else return;
      e.preventDefault();
    });
    load(cur);
  }

  function init() {
    var nodes = document.querySelectorAll("[data-nscompare]");
    if (!nodes.length) return;
    if (!document.getElementById("nsc-css")) {
      var st = document.createElement("style"); st.id = "nsc-css"; st.textContent = css; document.head.appendChild(st);
    }
    Array.prototype.forEach.call(nodes, build);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

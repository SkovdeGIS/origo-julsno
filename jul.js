(function () {
  'use strict';

  var now = new Date();
  var forced = /[?&]jul\b/.test(window.location.search);
  try { forced = forced || window.sessionStorage.getItem('jul') === '1'; } catch (e) { }
  var season = now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
  if (!season && !forced) return;
  if (window.__julStarted) return;
  window.__julStarted = true;

  var NS = 'http://www.w3.org/2000/svg';

  var CSS = [
    '.jul-sno{position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:2}',
    '.jul-drift{position:absolute;left:0;bottom:100%;margin-bottom:-6px;width:100%;height:70px;overflow:visible;pointer-events:none;z-index:2}',
    '.jul-snowman{pointer-events:auto;cursor:default}',
    '.jul-hat{transform-box:fill-box;transform-origin:15% 100%;transition:transform .4s cubic-bezier(.3,1.7,.5,1)}',
    '.jul-snowman:hover .jul-hat{transform:rotate(-14deg) translateY(-1px)}',
    '.jul-sparkle{animation:jul-twinkle 3.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center;opacity:0}',
    '@keyframes jul-twinkle{0%,72%,100%{opacity:0;transform:scale(.3)}82%{opacity:1;transform:scale(1)}}',
    '@media (prefers-reduced-motion: reduce){.jul-sparkle{animation:none;opacity:.8}.jul-hat{transition:none}}',
    '@media print{.jul-sno,.jul-drift{display:none}}'
  ].join('\n');

  var DEFS = '<linearGradient id="jul-snow" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f3f8fc"/><stop offset="1" stop-color="#c6d8e8"/></linearGradient>' +
    '<linearGradient id="jul-snowF" x1="0" y1="-20" x2="0" y2="4" gradientUnits="userSpaceOnUse">' +
    '<stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f3f8fc"/><stop offset=".88" stop-color="#d9e6f1"/><stop offset="1" stop-color="#b8cde0"/></linearGradient>' +
    '<radialGradient id="jul-ball" cx=".36" cy=".3" r=".78">' +
    '<stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f1f6fb"/><stop offset="1" stop-color="#c3d5e5"/></radialGradient>' +
    '<filter id="jul-lift" x="-20%" y="-60%" width="140%" height="220%">' +
    '<feDropShadow dx="0" dy="1.1" stdDeviation="1" flood-color="#2c4a63" flood-opacity=".28"/></filter>';

  function rng(seed) {
    return function () {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }

  function noise(seed, step) {
    var r = rng(seed);
    var knots = [];
    return function (s) {
      var i = Math.floor(s / step);
      var f = s / step - i;
      while (knots.length <= i + 1) knots.push(r());
      var t = (1 - Math.cos(f * Math.PI)) / 2;
      return knots[i] * (1 - t) + knots[i + 1] * t;
    };
  }

  function n1(v) { return v.toFixed(1); }

  function curve(p) {
    var d = 'M' + n1(p[0][0]) + ',' + n1(p[0][1]);
    for (var i = 1; i < p.length - 1; i++) {
      d += ' Q' + n1(p[i][0]) + ',' + n1(p[i][1]) + ' ' + n1((p[i][0] + p[i + 1][0]) / 2) + ',' + n1((p[i][1] + p[i + 1][1]) / 2);
    }
    var l = p[p.length - 1];
    return d + ' L' + n1(l[0]) + ',' + n1(l[1]);
  }

  function topEdge(w, h, R, spread) {
    var pts = [];
    var a;
    var sx;
    for (a = Math.PI + spread; a <= 1.5 * Math.PI + 1e-6; a += 0.12) pts.push([R + R * Math.cos(a), R + R * Math.sin(a), Math.cos(a), Math.sin(a)]);
    for (sx = R + 3; sx < w - R; sx += 3) pts.push([sx, 0, 0, -1]);
    for (a = 1.5 * Math.PI; a <= 2 * Math.PI - spread + 1e-6; a += 0.12) pts.push([w - R + R * Math.cos(a), R + R * Math.sin(a), Math.cos(a), Math.sin(a)]);
    var s = 0;
    for (var i = 0; i < pts.length; i++) {
      if (i) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      pts[i][4] = s;
    }
    return pts;
  }

  function spark(x, y, k) {
    var s = 2.4 + k * 1.2;
    var X = n1(+x);
    var Y = n1(+y);
    var x0 = n1(+x - s);
    var x1 = n1(+x + s);
    var y0 = n1(+y - s);
    var y1 = n1(+y + s);
    return '<path class="jul-sparkle" style="animation-delay:' + (k * 3.4).toFixed(2) + 's" d="M' + X + ',' + y0 +
      ' Q' + X + ',' + Y + ' ' + x1 + ',' + Y + ' Q' + X + ',' + Y + ' ' + X + ',' + y1 +
      ' Q' + X + ',' + Y + ' ' + x0 + ',' + Y + ' Q' + X + ',' + Y + ' ' + X + ',' + y0 +
      ' Z" fill="#fff" stroke="#b9d3e8" stroke-width=".3"/>';
  }

  function cap(w, h, R, o) {
    var pts = topEdge(w, h, R, o.spread);
    var len = pts[pts.length - 1][4];
    var bump = noise(o.seed, 7);
    var under = noise(o.seed + 17, 6);
    var r = rng(o.seed + 5);
    var drips = [];
    for (var k = 0; k < o.drips; k++) drips.push({ s: len * (0.25 + r() * 0.5), l: 2.5 + r() * 3.5 });
    function taper(s) { return Math.max(0.25, Math.min(1, s / 7, (len - s) / 7)); }
    var outer = pts.map(function (p) {
      var t = o.thick * (0.45 + bump(p[4]) * 1.05) * taper(p[4]);
      return [p[0] + p[2] * t, p[1] + p[3] * t];
    });
    var inner = pts.map(function (p) {
      var d = (1 + under(p[4]) * 1.6) * Math.max(0.2, taper(p[4]));
      drips.forEach(function (q) { d += q.l * Math.exp(-Math.pow(p[4] - q.s, 2) / 3.2); });
      return [p[0] - p[2] * d, p[1] - p[3] * d];
    }).reverse();
    var svg = '<path d="' + curve(outer) + ' L' + n1(inner[0][0]) + ',' + n1(inner[0][1]) + ' ' + curve(inner).slice(1) +
      ' Z" fill="url(#jul-snow)" stroke="#97afc4" stroke-width=".6" filter="url(#jul-lift)"/>';
    if (outer.length > 5) {
      svg += '<path d="' + curve(outer.slice(2, -2).map(function (p) { return [p[0], p[1] + 1]; })) +
        '" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".9"/>';
    }
    if (o.sparkle) {
      var sp = outer[Math.floor(outer.length * (0.3 + r() * 0.4))];
      svg += spark(n1(sp[0]), n1(sp[1] + 2), r());
    }
    return svg;
  }

  function ridge(W, base, vary, mounds, seed) {
    var r = rng(seed);
    var p = [];
    for (var x = -20; x <= W + 40;) {
      var h = base + r() * vary;
      mounds.forEach(function (m) { h += m.h * Math.exp(-Math.pow(x - m.x, 2) / (2 * m.s * m.s)); });
      p.push([x, -h]);
      x += 18 + r() * 34;
    }
    return p;
  }

  function lip(W, depth, seed) {
    var r = rng(seed);
    var d = '';
    for (var x = W + 40; x > -20;) {
      var nx = Math.max(-20, x - 16 - r() * 24);
      d += ' Q' + n1((x + nx) / 2) + ',' + n1(depth * (0.4 + r() * 0.8)) + ' ' + n1(nx) + ',0.5';
      x = nx;
    }
    return d;
  }

  function fir(x, h, seed) {
    var r = rng(seed);
    var w = h * 0.62;
    var s = '<g filter="url(#jul-lift)"><rect x="' + (x - 1.6) + '" y="' + (-h * 0.16) + '" width="3.2" height="' + (h * 0.16) + '" fill="#6b4a2e"/>';
    for (var i = 0; i < 3; i++) {
      var tw = w * (1 - i * 0.26);
      var ty = -h * 0.14 - i * h * 0.27;
      var top = ty - h * 0.4;
      s += '<path d="M' + (x - tw / 2) + ',' + ty + ' Q' + x + ',' + (ty + 2.5) + ' ' + (x + tw / 2) + ',' + ty + ' L' + (x + 1) + ',' + top +
        ' Q' + x + ',' + (top - 1) + ' ' + (x - 1) + ',' + top + ' Z" fill="' + (i % 2 ? '#1d6e5f' : '#16594d') + '"/>';
      s += '<path d="M' + (x - tw * 0.28) + ',' + (ty - h * 0.16) + ' Q' + (x - tw * 0.1) + ',' + (ty - h * 0.1 - 1.5 + r()) + ' ' + (x + tw * 0.05) + ',' + (ty - h * 0.15) +
        ' Q' + (x + tw * 0.2) + ',' + (ty - h * 0.09) + ' ' + (x + tw * 0.3) + ',' + (ty - h * 0.17) + ' L' + (x + 1) + ',' + (top + 1) + ' L' + (x - 1) + ',' + (top + 1) + ' Z" fill="#f6fafd"/>';
    }
    return s + '<circle cx="' + x + '" cy="' + (-h + 1) + '" r="1.8" fill="#f19f04"/></g>';
  }

  function snowman(x) {
    return '<g class="jul-snowman" transform="translate(' + x + ',-3)" filter="url(#jul-lift)"><title>God jul!</title>' +
      '<path d="M-11,-22 L-21,-31 M-17.5,-27.5 L-21.5,-26.3" stroke="#6b4a2e" stroke-width="1.5" stroke-linecap="round" fill="none"/>' +
      '<path d="M11,-22 L20,-33 M17.4,-29.6 L21.5,-29.5" stroke="#6b4a2e" stroke-width="1.5" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="0" cy="-12" rx="13" ry="12.5" fill="url(#jul-ball)" stroke="#a7bccf" stroke-width=".7"/>' +
      '<circle cx="0" cy="-17" r="1.15" fill="#262a2e"/><circle cx="0" cy="-11" r="1.15" fill="#262a2e"/>' +
      '<circle cx="0" cy="-34" r="11" fill="url(#jul-ball)" stroke="#a7bccf" stroke-width=".7"/>' +
      '<path d="M-9.3,-26.6 Q0,-22 9.3,-26.6 L9.8,-23.2 Q0,-18.8 -9.8,-23.2 Z" fill="#e4004b"/>' +
      '<path d="M3.8,-22.8 L6.4,-12.8 L10.1,-13.8 L7.6,-23.6 Z" fill="#c4003f"/>' +
      '<path d="M5.1,-15.4 L9.5,-16.5 M5.6,-13.9 L9.9,-15" stroke="#ff7aa2" stroke-width=".7"/>' +
      '<circle cx="-3.8" cy="-35.5" r="1.3" fill="#262a2e"/><circle cx="3.8" cy="-35.5" r="1.3" fill="#262a2e"/>' +
      '<circle cx="-3.4" cy="-35.95" r=".45" fill="#fff"/><circle cx="4.2" cy="-35.95" r=".45" fill="#fff"/>' +
      '<ellipse cx="-6.4" cy="-31.6" rx="2.1" ry="1.35" fill="#ff8fab" opacity=".55"/><ellipse cx="6.4" cy="-31.6" rx="2.1" ry="1.35" fill="#ff8fab" opacity=".55"/>' +
      '<path d="M-.6,-33.4 L7,-31.5 L-.6,-30.3 Z" fill="#f19f04"/>' +
      '<path d="M-2.1,-29.1 Q0,-27.7 2.1,-29.1" stroke="#262a2e" stroke-width=".75" fill="none" stroke-linecap="round"/>' +
      '<g class="jul-hat">' +
      '<path d="M-9.5,-41 Q-6.5,-55 4.5,-57.5 Q13.5,-58.5 17,-49.5 Q12,-52.5 7.5,-50.5 Q8.2,-45 9.5,-41 Z" fill="#d62839"/>' +
      '<path d="M-9.5,-41 Q-6.5,-55 4.5,-57.5 Q1.5,-50 1,-41 Z" fill="#a51a2b" opacity=".35"/>' +
      '<rect x="-11.2" y="-43.6" width="22.4" height="4.8" rx="2.4" fill="#fbfdff" stroke="#b6c9da" stroke-width=".5"/>' +
      '<circle cx="17.2" cy="-49" r="3" fill="#fbfdff" stroke="#b6c9da" stroke-width=".5"/>' +
      '</g></g>';
  }

  function sceneSpot(footer) {
    var fr = footer.getBoundingClientRect();
    var left = footer.querySelector('.o-footer-left');
    var mid = footer.querySelector('.o-footer-middle');
    if (!left || !mid) return null;
    var end = fr.left;
    Array.prototype.forEach.call(left.querySelectorAll('*'), function (el) {
      var r = el.getBoundingClientRect();
      if (r.width && r.height && r.top >= fr.top - 2 && r.bottom <= fr.bottom + 2) end = Math.max(end, r.right);
    });
    var start = mid.getBoundingClientRect().left;
    var midContent = mid.querySelector('img, p, span, a');
    if (midContent) start = Math.min(start, midContent.getBoundingClientRect().left);
    var gap = start - end;
    if (gap < 70) return null;
    return { x: Math.round((end + start) / 2 - fr.left), firs: gap >= 150 };
  }

  function drawDrift(footer, svg) {
    var W = footer.clientWidth;
    if (!W) return;
    var spot = sceneSpot(footer);
    var mounds = [{ x: W * 0.87, h: 3, s: 80 }, { x: 60, h: 1.5, s: 60 }];
    if (spot) mounds.push({ x: spot.x, h: 9, s: spot.firs ? 46 : 26 });
    var front = ridge(W, 4.5, 3, mounds, 29);
    var back = ridge(W, 7, 3, mounds.map(function (m) { return { x: m.x + 9, h: m.h * 0.9, s: m.s }; }), 40);
    function topAt(x) {
      for (var i = 1; i < front.length; i++) {
        if (front[i][0] >= x) {
          var a = front[i - 1];
          var b = front[i];
          return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
        }
      }
      return 0;
    }
    var s = '<path d="' + curve(back) + ' L' + (W + 40) + ',0.5 L-20,0.5 Z" fill="#d5e3ef" stroke="#a7bccf" stroke-width=".8" filter="url(#jul-lift)"/>' +
      '<path d="' + curve(front) + ' L' + (W + 40) + ',0.5' + lip(W, 2.2, 32) + ' Z" fill="url(#jul-snowF)" filter="url(#jul-lift)"/>' +
      '<path d="' + curve(front) + '" fill="none" stroke="#97afc4" stroke-width=".9"/>' +
      '<path d="' + curve(front.map(function (p) { return [p[0], p[1] + 1.3]; })) + '" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>';
    if (spot) {
      if (spot.firs) s += fir(spot.x - 43, 30, 3) + fir(spot.x + 43, 22, 8);
      s += snowman(spot.x + 1);
    }
    [0.11, 0.51, 0.64, 0.8].forEach(function (f, i) {
      var x = Math.round(W * f);
      if (!spot || Math.abs(x - spot.x) > 70) s += spark(x, n1(topAt(x) + 4), i / 4);
    });
    svg.setAttribute('viewBox', '0 -64 ' + W + ' 70');
    svg.innerHTML = s;
  }

  function radiusOf(el, w, h) {
    var br = getComputedStyle(el).borderTopLeftRadius;
    var v = br.indexOf('%') > -1 ? Math.min(w, h) * parseFloat(br) / 100 : parseFloat(br) || 0;
    return Math.max(2, Math.min(v, h / 2, w / 2));
  }

  var seedCounter = 100;
  var observed = new WeakMap();

  function makeSvg(cls) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', cls);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    return svg;
  }

  function hostFor(el) {
    if (getComputedStyle(el).overflow === 'visible') return el;
    var p = el.parentElement;
    if (!p) return null;
    var a = el.getBoundingClientRect();
    var b = p.getBoundingClientRect();
    if (Math.abs(a.left - b.left) < 3 && Math.abs(a.top - b.top) < 3 && Math.abs(a.width - b.width) < 3 && getComputedStyle(p).overflow === 'visible') return p;
    return null;
  }

  var ro = new ResizeObserver(function (entries) {
    entries.forEach(function (e) {
      var job = observed.get(e.target);
      if (job) job();
    });
  });

  function addCap(el, opts) {
    if (observed.has(el)) return;
    var host = hostFor(el);
    if (!host) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var svg = makeSvg('jul-sno');
    var seed = seedCounter += 7;
    var o = Object.assign({ seed: seed }, opts(seedCounter));
    function draw() {
      var w = el.offsetWidth;
      var h = el.offsetHeight;
      if (!w || !h) { svg.innerHTML = ''; return; }
      svg.setAttribute('width', w);
      svg.setAttribute('height', h);
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.innerHTML = cap(w, h, radiusOf(el, w, h), o);
    }
    host.appendChild(svg);
    observed.set(el, draw);
    ro.observe(el);
    draw();
  }

  function addDrift(footer) {
    if (observed.has(footer)) return;
    if (getComputedStyle(footer).position === 'static') footer.style.position = 'relative';
    var svg = makeSvg('jul-drift');
    svg.setAttribute('preserveAspectRatio', 'xMinYMax meet');
    footer.appendChild(svg);
    var draw = function () { drawDrift(footer, svg); };
    observed.set(footer, draw);
    ro.observe(footer);
    draw();
    setTimeout(draw, 1500);
    setTimeout(draw, 5000);
  }

  var TARGETS = [
    {
      sel: '.o-main button.round',
      ok: function (el) { return !el.closest('.o-legend, .o-footer, .o-popup, .o-modal, .o-search-wrapper') && el.offsetWidth >= 26 && el.offsetWidth <= 60 && getComputedStyle(el).backgroundColor !== 'rgba(0, 0, 0, 0)'; },
      opts: function (n) { return { thick: 4, drips: n % 4 === 1 ? 1 : 0, spread: 0.78, sparkle: n % 5 === 3 }; }
    },
    { sel: '.o-search-wrapper', opts: function () { return { thick: 4.5, drips: 3, spread: 0.45, sparkle: true }; } },
    { sel: '.o-legend', ok: function (el) { return el.offsetWidth > 120; }, opts: function () { return { thick: 5, drips: 4, spread: 0.9, sparkle: true }; } }
  ];

  function scan() {
    TARGETS.forEach(function (t) {
      Array.prototype.forEach.call(document.querySelectorAll(t.sel), function (el) {
        if (observed.has(el)) return;
        if (t.ok && !t.ok(el)) return;
        addCap(el, t.opts);
      });
    });
    var footer = document.querySelector('.o-footer');
    if (footer) addDrift(footer);
  }

  function start() {
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    var defs = document.createElementNS(NS, 'svg');
    defs.setAttribute('aria-hidden', 'true');
    defs.setAttribute('width', '0');
    defs.setAttribute('height', '0');
    defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    defs.innerHTML = '<defs>' + DEFS + '</defs>';
    document.body.appendChild(defs);
    var pending = 0;
    new MutationObserver(function () {
      if (pending) return;
      pending = setTimeout(function () { pending = 0; scan(); }, 300);
    }).observe(document.body, { childList: true, subtree: true });
    scan();
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
}());

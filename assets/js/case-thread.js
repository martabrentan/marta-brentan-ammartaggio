/* Il filo: una linea fucsia che parte dal gambo del cervello
   e attraversa la pagina dall'alto al basso, disegnandosi con lo scroll. */
(function () {
  var main = document.querySelector('main[data-thread]');
  if (!main) return;

  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(NS, 'svg');
  var path = document.createElementNS(NS, 'path');
  svg.setAttribute('class', 'case-thread');
  svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', '#E54A87');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(path);
  main.insertBefore(svg, main.firstChild);

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pts = [];
  var cum = [];
  var total = 0;

  function smooth(t) { return t * t * t * (t * (6 * t - 15) + 10); }

  /* tratto che passa da (xa, ya) a (xb, yb) con un cappio in mezzo */
  function cross(xa, ya, xb, yb, loop) {
    var s = xb > xa ? 1 : -1;
    var W = Math.abs(xb - xa);
    var h = yb - ya;
    var steps = 700;
    var t0 = 0.48;
    var t1 = 0.52;
    var fw = W * smooth(t1) - W * smooth(t0);
    var R = Math.min(Math.max(13, fw / (2 * Math.PI) * 1.4), h * 0.24);
    for (var i = 1; i <= steps; i++) {
      var t = i / steps;
      var x = xa + s * W * smooth(t);
      var y = ya + h * t;
      if (loop && t > t0 && t < t1) {
        var f = (t - t0) / (t1 - t0) * 2 * Math.PI;
        x += s * R * Math.sin(f);
        y += R * (1 - Math.cos(f));
      }
      pts.push([x, y]);
    }
  }

  function down(x, y0, y1) {
    var n = Math.max(2, Math.round((y1 - y0) / 14));
    for (var i = 1; i <= n; i++) {
      var y = y0 + (y1 - y0) * i / n;
      pts.push([x, y]);
    }
  }

  /* uncino finale, come il nodo del gambo nel logo */
  function curl(x, y, s) {
    var R = 16;
    for (var i = 1; i <= 40; i++) {
      var f = i / 40 * 1.5 * Math.PI;
      pts.push([x + s * R * (1 - Math.cos(f)), y + R * Math.sin(f)]);
    }
  }

  function build() {
    var m = main.getBoundingClientRect();
    var W = m.width;
    var H = m.height;
    var gut = W < 768 ? 7 : Math.min(26, (W - Math.min(W, 1140)) / 2 - 6 + 18);
    gut = Math.max(7, gut);
    var xR = W - gut;
    var xL = gut;

    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);

    var vid = main.querySelector('[data-thread-start]');
    var secs = main.querySelectorAll('[data-thread-section]');
    if (!vid || !secs.length) return;

    var v = vid.getBoundingClientRect();
    /* il filo ha lo spessore del gambo nel video */
    path.setAttribute('stroke-width', Math.max(2.5, 14 * v.width / 560 * 0.75).toFixed(1));
    var sx = v.left - m.left + v.width * 0.638;
    var sy = v.bottom - m.top - 3;

    pts = [[sx, sy - 6], [sx, sy]];

    var first = secs[0].getBoundingClientRect();
    var onRight = true;
    /* dal gambo verso il margine */
    cross(sx, sy, xR, Math.max(sy + 120, first.top - m.top - 20), false);
    var cx = xR;
    var cy = pts[pts.length - 1][1];

    for (var i = 0; i < secs.length; i++) {
      var r = secs[i].getBoundingClientRect();
      var bottom = r.bottom - m.top;
      down(cx, cy, bottom + 6);
      cy = bottom + 6;
      var next = secs[i + 1];
      var targetY = next ? next.getBoundingClientRect().top - m.top - 6 : H - 70;
      if (next) {
        var nx = onRight ? xL : xR;
        cross(cx, cy, nx, targetY, false);
        cx = nx;
        cy = targetY;
        onRight = !onRight;
      }
    }
    down(cx, cy, H - 40);
    curl(cx, H - 40, onRight ? -1 : 1);

    cum = [0];
    total = 0;
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var k = 1; k < pts.length; k++) {
      total += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
      cum.push(total);
      d += 'L' + pts[k][0].toFixed(1) + ' ' + pts[k][1].toFixed(1);
    }
    path.setAttribute('d', d);
    path.style.strokeDasharray = total;
    update();
  }

  function update() {
    if (!total) return;
    if (reduce) { path.style.strokeDashoffset = 0; return; }
    var m = main.getBoundingClientRect();
    var yView = window.innerHeight * 0.72 - m.top; /* punto della pagina a cui arriva il filo */
    var lo = 0;
    var hi = pts.length - 1;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (pts[mid][1] < yView) lo = mid + 1; else hi = mid;
    }
    var shown = yView >= pts[pts.length - 1][1] ? total : cum[lo];
    path.style.strokeDashoffset = total - shown;
  }

  var raf = 0;
  function onScroll() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; update(); });
  }

  var timer = 0;
  function rebuild() {
    clearTimeout(timer);
    timer = setTimeout(build, 120);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', rebuild);
  window.addEventListener('load', build);
  if ('ResizeObserver' in window) new ResizeObserver(rebuild).observe(main);
  build();
})();

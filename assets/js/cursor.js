(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var dot = document.createElement('div');
  var ring = document.createElement('div');
  var ringInner = document.createElement('span');

  dot.className = 'cursor-dot';
  ring.className = 'cursor-ring';
  ring.appendChild(ringInner);
  document.body.appendChild(ring);
  document.body.appendChild(dot);
  document.documentElement.classList.add('has-custom-cursor');

  var mx = -100;
  var my = -100;
  var rx = -100;
  var ry = -100;
  var ax = 0;
  var ay = 0;
  var timer = null;
  var onCard = false;

  var LINKS = 'a, button, [role="button"], input[type="submit"], label[for]';
  var CARDS = [
    'a[class*="-card"]',
    'a[class*="-tile"]',
    'button[class*="-tile"]',
    '.card'
  ].join(', ');

  document.addEventListener('mousemove', function (e) {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
    dot.classList.add('is-visible');
    ring.classList.add('is-visible');

    if (Math.abs(mx - ax) > 3 || Math.abs(my - ay) > 3) {
      ax = mx;
      ay = my;
      ring.classList.remove('is-still');
      clearTimeout(timer);
      if (onCard) {
        timer = setTimeout(function () {
          ring.classList.add('is-still');
        }, 250);
      }
    }
  });

  document.addEventListener('mouseover', function (e) {
    var t = e.target;
    var isCard = !!t.closest(CARDS);
    var isLink = !!t.closest(LINKS);

    onCard = isCard;
    ring.classList.toggle('is-link', isLink && !isCard);
    ring.classList.toggle('is-card', isCard);
    dot.classList.toggle('is-hidden', isCard);
    ring.classList.remove('is-still');
    clearTimeout(timer);

    if (isCard) {
      timer = setTimeout(function () {
        ring.classList.add('is-still');
      }, 250);
    }
  });

  document.addEventListener('mousedown', function () {
    ring.classList.add('is-down');
  });

  document.addEventListener('mouseup', function () {
    ring.classList.remove('is-down');
  });

  document.addEventListener('mouseleave', function () {
    dot.classList.remove('is-visible');
    ring.classList.remove('is-visible');
  });

  function loop() {
    rx += (mx - rx) * 0.22;
    ry += (my - ry) * 0.22;
    ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
    requestAnimationFrame(loop);
  }

  loop();
})();

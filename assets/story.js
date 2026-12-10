/* Divine Link: scroll-driven story. No dependencies. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (n, a, b) { return Math.min(b, Math.max(a, n)); };

  // ---- Hero device drift ----
  var hero = document.querySelector('.hero');
  var heroImg = document.querySelector('.hero .hero-image');

  // ---- Story ----
  var story = document.getElementById('story');
  var steps, scenes, shots, bars, device;
  if (story) {
    steps = story.querySelectorAll('.story-step');
    scenes = story.querySelectorAll('.story-scene');
    shots = story.querySelectorAll('.story-shots img');
    bars = story.querySelectorAll('.story-progress i');
    device = story.querySelector('.story-device');
    // Hide scene images that fail to load so the gradient shows instead.
    story.querySelectorAll('.story-scene img, .story-scene video').forEach(function (m) {
      m.addEventListener('error', function () { m.style.display = 'none'; });
    });
  }

  var current = -1;
  function setStep(i) {
    if (i === current) return;
    current = i;
    steps.forEach(function (el, k) { el.classList.toggle('on', k === i); });
    scenes.forEach(function (el, k) { el.classList.toggle('on', k === i); });
    shots.forEach(function (el, k) { el.classList.toggle('on', k === i); });
  }

  function frame() {
    var vh = window.innerHeight;
    if (hero && heroImg && !reduce) {
      var hp = clamp(window.scrollY / (vh * 0.9), 0, 1);
      heroImg.style.setProperty('--hy', (-hp * 80).toFixed(1) + 'px');
      heroImg.style.setProperty('--hs', (1 - hp * 0.08).toFixed(3));
      heroImg.style.setProperty('--ho', (1 - hp * 0.7).toFixed(3));
    }
    if (story && !reduce) {
      var r = story.getBoundingClientRect();
      var total = r.height - vh;
      var p = clamp(-r.top / total, 0, 1);
      var n = steps.length;
      var i = Math.min(n - 1, Math.floor(p * n));
      setStep(i);
      var local = clamp(p * n - i, 0, 1);
      bars.forEach(function (b, k) {
        b.style.setProperty('--p', (k < i ? 100 : k === i ? local * 100 : 0).toFixed(1) + '%');
      });
      // Device: rises and settles, then tilts slightly toward the end.
      var enter = clamp(p / 0.12, 0, 1);
      device.style.setProperty('--ty', ((1 - enter) * 60).toFixed(1) + 'px');
      device.style.setProperty('--sc', (0.92 + enter * 0.08 + p * 0.04).toFixed(3));
      device.style.setProperty('--rot', ((p - 0.5) * 2).toFixed(2) + 'deg');
      scenes.forEach(function (s) { s.style.setProperty('--zoom', (1.08 - p * 0.08).toFixed(3)); });
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; frame(); });
  }
  if (story && reduce) { setStep(0); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();
})();

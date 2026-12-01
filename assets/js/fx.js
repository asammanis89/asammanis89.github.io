/* Lottie loader: player (lottie_light.min.js) is fetched only when the first [data-lottie] scrolls into view.
   data-lottie="path.json"  data-loop="60" (optional: play 0..60 once, then loop 60..end).
   prefers-reduced-motion: shows the final frame, no playback. */
(function () {
  var els = [].slice.call(document.querySelectorAll('[data-lottie]'));
  if (!els.length || !('IntersectionObserver' in window)) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var me = document.currentScript && document.currentScript.src;
  var player = me ? me.replace(/fx\.js(\?.*)?$/, 'lottie_light.min.js') : 'assets/js/lottie_light.min.js';
  var loading, queue = [];

  function withPlayer(fn) {
    if (window.lottie) return fn();
    queue.push(fn);
    if (loading) return;
    loading = document.createElement('script');
    loading.src = player;
    loading.async = true;
    loading.onload = function () { queue.splice(0).forEach(function (f) { f(); }); };
    document.head.appendChild(loading);
  }

  function start(el) {
    if (el._a) { if (!reduce) el._a.play(); return; }
    withPlayer(function () {
      if (el._a) return;
      var a = el._a = window.lottie.loadAnimation({ container: el, renderer: 'svg', loop: true, autoplay: false, path: el.getAttribute('data-lottie') });
      a.addEventListener('DOMLoaded', function () {
        el.classList.add('lottie-on');
        if (reduce) return a.goToAndStop(a.totalFrames - 1, true);
        var from = +el.getAttribute('data-loop') || 0;
        if (from) a.playSegments([[0, from], [from, a.totalFrames]], true); else a.play();
        if (!el._vis) a.pause();
      });
    });
  }

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var el = e.target; el._vis = e.isIntersecting;
      if (e.isIntersecting) start(el); else if (el._a) el._a.pause();
    });
  }, { rootMargin: '120px' });
  els.forEach(function (el) { io.observe(el); });
})();

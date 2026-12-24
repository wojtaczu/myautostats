(function () {
  'use strict';
  var slots = document.querySelectorAll('.ad-slot ins.adsbygoogle[data-ad-slot]');
  if (!slots.length) return;
  window.adsbygoogle = window.adsbygoogle || [];
  for (var i = 0; i < slots.length; i++) {
    if (slots[i].getAttribute('data-ad-initialized') === '1') continue;
    slots[i].setAttribute('data-ad-initialized', '1');
    try {
      window.adsbygoogle.push({});
    } catch (_) {}
  }
})();

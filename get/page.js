(function () {
  'use strict';
  // 폰 종류(p/page.js 와 같은 판별): 맞는 스토어 버튼을 위에 둔다. 자동으로 보내지 않는다
  var ua = navigator.userAgent || '';
  var iPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(ua) || iPadOS) document.documentElement.setAttribute('data-os', 'ios');
  else if (/Android/.test(ua)) document.documentElement.setAttribute('data-os', 'android');
})();

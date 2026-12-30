// 기존 앱과 종이 카드용. 목적지는 고정하고 입력값이나 추적 매개변수는 넘기지 않는다.
(function () {
  'use strict';
  if (location.hostname !== 'heoyh94.github.io') return;
  var match = /^\/unhwa\/(get|newyear|pet|p)\/(?:index\.html)?$/.exec(location.pathname);
  if (!match) return;
  var page = match[1];
  var path = { get: 'today', newyear: '2027', pet: 'pet', p: 'p' }[page];
  var hash = location.hash;
  var pair = page === 'p' && /^#1-(?:[6-8][0-9]|9[0-7])-[fprw]-[bhcmsak]-[0-2]-[0-2]$/.test(hash);
  var install = page === 'get' && hash === '#install';
  location.replace('https://unhwa.pages.dev/' + path + '/' + (pair || install ? hash : ''));
})();

(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var yEl = $('y'), mEl = $('m'), dEl = $('d'), bEl = $('breed'), aEl = $('age');
  var INK = '#2A2430';
  var P = window.UnhwaPet;
  var score = null;

  function opt(v, t) { var o = document.createElement('option'); o.value = v; o.textContent = t; return o; }
  yEl.appendChild(opt('', '년'));
  for (var y = 2012; y >= 1930; y--) yEl.appendChild(opt(y, y + '년'));
  mEl.appendChild(opt('', '월'));
  for (var m = 1; m <= 12; m++) mEl.appendChild(opt(m, m + '월'));
  function fillDays() {
    var cur = dEl.value;
    dEl.innerHTML = '';
    dEl.appendChild(opt('', '일'));
    var max = 31;
    var cal = document.querySelector('input[name=cal]:checked').value;
    if (cal === 'lunar') max = 30;
    else if (yEl.value && mEl.value) max = new Date(+yEl.value, +mEl.value, 0).getDate();
    for (var d = 1; d <= max; d++) dEl.appendChild(opt(d, d + '일'));
    if (cur && +cur <= max) dEl.value = cur;
  }
  fillDays();
  function checked(name) { return document.querySelector('input[name=' + name + ']:checked').value; }
  // 앱의 반려동물 추가 화면과 같게: 믹스는 맨 끝의 "잘 모르겠어요", 나이는 0~30살 또는 모름
  function fillBreeds() {
    var sp = checked('species'), mix = P.defaultBreed[sp];
    bEl.innerHTML = '';
    bEl.appendChild(opt('', '품종을 골라 주세요'));
    P.breeds.forEach(function (b) { if (b.species === sp && b.id !== mix) bEl.appendChild(opt(b.id, b.name)); });
    P.breeds.forEach(function (b) { if (b.id === mix) bEl.appendChild(opt(b.id, b.name + ' · 잘 모르겠어요')); });
  }
  fillBreeds();
  aEl.appendChild(opt('', '나이를 골라 주세요'));
  aEl.appendChild(opt('unknown', '나이를 몰라요'));
  aEl.appendChild(opt(0, '1살 미만'));
  for (var a = 1; a <= 30; a++) aEl.appendChild(opt(a, a + '살'));
  // 입력을 바꾸면 앞의 결과를 접는다 (다른 아이의 점수가 공유되지 않게)
  $('form').addEventListener('change', function () { $('result').hidden = true; });
  document.querySelectorAll('input[name=species]').forEach(function (r) { r.addEventListener('change', fillBreeds); });
  [yEl, mEl].forEach(function (e) { e.addEventListener('change', fillDays); });
  document.querySelectorAll('input[name=cal]').forEach(function (r) {
    r.addEventListener('change', function () {
      $('leapWrap').hidden = r.value !== 'lunar' || !r.checked;
      if (r.value !== 'lunar') $('leap').checked = false;
      fillDays();
    });
  });

  // 앱의 InkScore(src/components/ink-score.tsx)와 같은 붓 동그라미
  function wobble(t, s) { return 0.07 * Math.sin(t * 19 + s) + 0.05 * Math.sin(t * 47 + s * 2.1) + 0.03 * Math.sin(t * 113 + s * 0.7); }
  function brush(size, p) {
    var START = -Math.PI / 2 - 0.42, maxW = size * 0.1, r = size / 2 - maxW * 0.62 - size * 0.02, c = size / 2;
    var sweep = p * Math.PI * 2, steps = Math.max(30, Math.round(120 * p));
    var widthAt = function (t) {
      var press = t < 0.08 ? 1.15 - (t / 0.08) * 0.2 : 0.95 - 0.35 * ((t - 0.08) / 0.77);
      var lift = t > 0.85 ? Math.pow(Math.max(0, 1 - (t - 0.85) / 0.15), 1.4) : 1;
      return maxW * Math.max(0.04, press * lift);
    };
    var pt = function (a, rad) { return (c + rad * Math.cos(a)).toFixed(2) + ' ' + (c + rad * Math.sin(a)).toFixed(2); };
    var radiusAt = function (t) { return r + (t > 0.9 ? (t - 0.9) * maxW * 1.2 : 0); };
    var band = function (grow, seed) {
      var o = [], n = [];
      for (var i = 0; i <= steps; i++) {
        var t = i / steps, a = START + sweep * t, w = widthAt(t) * (1 + grow), rad = radiusAt(t);
        o.push(pt(a, rad + (w / 2) * (1 + wobble(t, seed))));
        n.push(pt(a, rad - (w / 2) * (1 + wobble(t, seed + 3.3))));
      }
      var head = (widthAt(0) * (1 + grow)) / 2;
      return 'M ' + o[0] + ' ' + o.slice(1).map(function (q) { return 'L ' + q; }).join(' ') + ' ' +
        n.slice().reverse().map(function (q) { return 'L ' + q; }).join(' ') +
        ' A ' + head.toFixed(2) + ' ' + head.toFixed(2) + ' 0 0 1 ' + o[0] + ' Z';
    };
    var dryLine = function (off, from, to) {
      var pts = [], n = Math.max(8, Math.round(50 * (to - from) * p));
      for (var i = 0; i <= n; i++) { var t = from + ((to - from) * i) / n; pts.push(pt(START + sweep * t, radiusAt(t) + off * widthAt(t))); }
      return 'M ' + pts[0] + ' ' + pts.slice(1).map(function (q) { return 'L ' + q; }).join(' ');
    };
    return { r: r, body: band(0, 0.4), bleed: band(0.35, 1.7), dry: p > 0.2 ? [dryLine(0.7, 0.45, 0.9), dryLine(-0.66, 0.6, 0.97)] : [] };
  }
  function ring(score) {
    var size = 132, p = Math.min(1, Math.max(0, score / 100)), b = brush(size, p), s = Math.max(0.7, size * 0.007);
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="' + score + '점">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + b.r + '" stroke="' + INK + '" stroke-opacity=".07" stroke-width="2.2" fill="none"/>' +
      '<path d="' + b.bleed + '" fill="' + INK + '" fill-opacity=".14"/><path d="' + b.body + '" fill="' + INK + '" fill-opacity=".88"/>' +
      b.dry.map(function (d) { return '<path d="' + d + '" stroke="' + INK + '" stroke-opacity=".4" stroke-width="' + s + '" fill="none" stroke-linecap="round"/>'; }).join('') +
      '<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-size="' + Math.round(size * 0.34) + '" font-weight="700" fill="' + INK + '" font-family="inherit">' + score + '</text></svg>';
  }

  $('form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var err = $('err'); err.textContent = '';
    $('result').hidden = true;
    if (!yEl.value || !mEl.value || !dEl.value) { err.textContent = '생년월일을 모두 골라 주세요.'; return; }
    if (!bEl.value) { err.textContent = '품종을 골라 주세요.'; return; }
    if (!aEl.value) { err.textContent = '반려동물 나이를 골라 주세요.'; return; }
    var cal = checked('cal');
    var r;
    try {
      r = P.compute(
        { year: +yEl.value, month: +mEl.value, day: +dEl.value, calendar: cal, isLeapMonth: cal === 'lunar' && $('leap').checked, hour: null },
        { species: checked('species'), breed: bEl.value, age: aEl.value === 'unknown' ? null : +aEl.value }
      );
    } catch (e) {
      err.textContent = cal === 'lunar' ? '음력으로 존재하지 않는 날짜입니다. 날짜와 윤달 선택을 확인해 주세요.' : '존재하지 않는 날짜입니다. 날짜를 확인해 주세요.';
      return;
    }
    score = r.match.score;
    $('ring').innerHTML = ring(score);
    $('verdict').textContent = r.verdict;
    $('ownerLine').textContent = r.ownerLine;
    $('petLine').textContent = r.petLine;
    $('line').textContent = r.line;
    $('tips').innerHTML = '';
    r.tips.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; $('tips').appendChild(li); });
    $('notice').textContent = r.notice;
    $('shareMsg').textContent = '';
    $('result').hidden = false;
    $('result').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });

  var SHARE_URL = 'https://heoyh94.github.io/unhwa/pet/';
  $('share').addEventListener('click', function () {
    var msg = $('shareMsg'); msg.textContent = '';
    var body = '재미로 보는 반려동물 궁합 ' + score + '점';
    function copy() {
      var fail = function () { msg.textContent = '복사하지 못했습니다. 주소: ' + SHARE_URL; };
      if (!navigator.clipboard) { fail(); return; }
      navigator.clipboard.writeText(body + '\n' + SHARE_URL).then(function () { msg.textContent = '링크를 복사했습니다.'; }, fail);
    }
    if (!navigator.share) { copy(); return; }
    navigator.share({ text: body, url: SHARE_URL }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
  });
})();

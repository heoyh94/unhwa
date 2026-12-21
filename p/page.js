(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var INK = '#2A2430';
  var T = window.UNHWA_PAIRS;

  // 폰 종류: 아이폰·안드로이드면 맞는 스토어 버튼 하나만, 컴퓨터면 둘 다
  var ua = navigator.userAgent || '';
  var iPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(ua) || iPadOS) document.documentElement.setAttribute('data-os', 'ios');
  else if (/Android/.test(ua)) document.documentElement.setAttribute('data-os', 'android');

  // 앱의 InkScore(src/components/ink-score.tsx)와 같은 붓 동그라미 (신년운세 페이지와 같은 코드)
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
    var size = 140, p = Math.min(1, Math.max(0, score / 100)), b = brush(size, p), s = Math.max(0.7, size * 0.007);
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="' + score + '점">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + b.r + '" stroke="' + INK + '" stroke-opacity=".07" stroke-width="2.2" fill="none"/>' +
      '<path d="' + b.bleed + '" fill="' + INK + '" fill-opacity=".14"/><path d="' + b.body + '" fill="' + INK + '" fill-opacity=".88"/>' +
      b.dry.map(function (d) { return '<path d="' + d + '" stroke="' + INK + '" stroke-opacity=".4" stroke-width="' + s + '" fill="none" stroke-linecap="round"/>'; }).join('') +
      '<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-size="' + Math.round(size * 0.34) + '" font-weight="700" fill="' + INK + '" font-family="inherit">' + score + '</text></svg>';
  }

  // 앱 src/lib/pair-link.ts 의 parsePairLink 와 같은 규칙. 틀리면 null (엉뚱한 글을 만들지 않는다)
  var FRAGMENT = /^(\d{1,3})-(\d{2})-([fprw])-([bhcmsak])-([0-9])-([0-9])$/;
  function parse(hash) {
    if (!T) return null;
    var m = FRAGMENT.exec(String(hash || '').replace(/^#/, '').trim());
    if (!m) return null;
    if (Number(m[1]) !== T.version) return null;
    var score = Number(m[2]);
    if (score < T.scoreRange.min || score > T.scoreRange.max) return null;
    score = Math.min(100, Math.max(0, score));
    var rel = T.relations[m[3]], kind = T.kinds[m[4]];
    if (!rel || !kind) return null;
    var head = T.headlines[kind] && T.headlines[kind][Number(m[5])];
    var line = T.lines[rel.id] && T.lines[rel.id][kind] && T.lines[rel.id][kind][Number(m[6])];
    if (typeof head !== 'string' || typeof line !== 'string') return null;
    return { score: score, label: rel.label, head: head, line: line };
  }

  function render() {
    var r = null;
    try { r = parse(location.hash); } catch (e) { r = null; }
    $('result').hidden = !r;
    $('intro').hidden = !!r;
    if (!r) { document.title = '운화 · 궁합 결과가 도착했어요'; return; }
    var last = r.label.charCodeAt(r.label.length - 1) - 0xac00;
    var josa = last >= 0 && last % 28 !== 0 ? '이' : '가';
    $('kicker').textContent = r.label + josa + ' 보낸 두 분의 궁합';
    $('ring').innerHTML = ring(r.score);
    $('headline').textContent = r.head + '입니다';
    $('verdict').textContent = '두 분의 궁합은 ' + r.score + '점입니다.';
    $('rel').textContent = r.label;
    // 괄호 안 명리 용어는 첫 화면에 드러내지 않는다
    $('blur').textContent = r.line.replace(/\([^)]*\)/g, '');
    document.title = '두 분의 궁합 ' + r.score + '점 · 운화';
  }
  render();
  window.addEventListener('hashchange', render);
})();

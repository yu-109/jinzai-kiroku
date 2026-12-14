// 人材紹介の記録：入口のページ（GitHub Pages に置く）
// 画面をGoogleの外に置くことで、スマホにGoogleアカウントが2つ以上あっても開ける。
// 記録・表への書き込みは、今までどおり Apps Script（najicotech で公開）が行う。ここには名前・記録・合言葉を書かない。
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbxdVuSh265fChFpQP1tdjq4uGS-jvjQqv8D-EEhdTmt8IZemQcEWdXovbk2rmARxAcC/exec';
  var KEY = new URLSearchParams(location.search).get('k') || '';
  var box = document.getElementById('load');

  // Apps Script を呼ぶ（クッキーを送らないので、Googleアカウントがいくつあっても関係ない）
  function call(f, a, h) {
    return fetch(API, { method: 'POST', body: JSON.stringify({ f: f, a: a, h: h }), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', redirect: 'follow' })
      .then(function (r) { if (!r.ok) throw new Error('つながりませんでした'); return r.json(); })
      .then(function (j) { if (j.e) throw new Error(j.e); return j.v; });
  }

  // 画面の中の google.script.run を、上の call に置き換える（画面のプログラムは Googleの中のときと同じまま動く）
  function runner(ok, ng) {
    return new Proxy({}, { get: function (_, name) {
      if (name === 'withSuccessHandler') return function (f) { return runner(f, ng); };
      if (name === 'withFailureHandler') return function (f) { return runner(ok, f); };
      return function () {
        call(String(name), [].slice.call(arguments)).then(function (v) { if (ok) ok(v); }, function (e) { if (ng) ng(e); });
      };
    } });
  }
  window.google = { script: { run: runner() } };

  function store(k, v) { try { if (v == null) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function fail(t) {
    box.innerHTML = '<p>' + t + '</p><button onclick="location.reload()">もう一度読み込む</button>';
  }

  if (!KEY) return fail('リンクが違います。中澤GMに、本人専用のQRかリンクをもらってください。');
  var have = store('jz_h') || '';
  call('jzStart', [KEY], have).then(function (r) {
    var page = r.page || store('jz_page');
    if (!page) { store('jz_h', ''); return fail('画面を読み込めませんでした。もう一度読み込んでください。'); }
    if (r.page) { store('jz_page', r.page); store('jz_h', r.h); }
    var i = page.indexOf('<script>'), j = page.lastIndexOf('</script>');
    document.body.innerHTML = page.slice(0, i);
    var s = document.createElement('script');
    s.text = page.slice(i + 8, j).replace(/(['"])__JZK__\1/, JSON.stringify(KEY));
    document.body.appendChild(s);
  }, function (e) {
    var t = String(e && e.message || '');
    fail(/リンク/.test(t) ? t : 'つながりませんでした。電波のよい所で、もう一度読み込んでください。');
  });
})();

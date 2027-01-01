/* SP quiz: a small self-scored drill over the chapter bank.
   Reads window.__DATA_STORE__.bank.questions, which build_bank.py derives from the built
   chapters' exam questions. Mounts on the quiz page (#quiz-setup) and the exam page (#sim-box). */
(function () {
  'use strict';
  function bank() {
    var d = window.__DATA_STORE__ && window.__DATA_STORE__.bank;
    return (d && d.questions) || [];
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* The bank carries the chapter's Arabic title only, so in English mode the chip would show Arabic.
     These are the chapter pages' own English headers (the h1 of ch01..ch08); guard_header.py already
     holds each chapter's English header to its own chapter number and to no other chapter. */
  var CH_EN = {
    'ch-01': 'Introduction to C++ Programming',
    'ch-02': 'Elementary Programming',
    'ch-03': 'Selections',
    'ch-04': 'Mathematical Functions, Characters and Strings',
    'ch-05': 'Loops',
    'ch-06': 'Functions',
    'ch-07': 'Single-Dimensional Arrays and CStrings',
    'ch-08': 'Multidimensional Arrays'
  };
  function mount(host, title) {
    if (!host || host.getAttribute('data-sp-quiz')) return;
    var qs = bank();
    if (!qs.length) {
      host.innerHTML = '<p class="spq-empty">' +
        '<span class="ar">البنك فاضي دلوقتي: مفيش فصول مبنية فيها أسئلة امتحان.</span>' +
        '<span class="en">The bank is empty: no built chapter carries exam questions yet.</span></p>';
      return;
    }
    host.setAttribute('data-sp-quiz', '1');
    var total = Math.min(10, qs.length), pick = [], at = 0, known = 0, answered = false;

    function start() {
      pick = shuffle(qs.slice()).slice(0, total); at = 0; known = 0;
      draw();
    }
    function draw() {
      if (at >= pick.length) return done();
      answered = false;
      var q = pick[at];
      host.innerHTML =
        '<div class="spq"><div class="spq-bar">' +
        '<span class="spq-count" dir="ltr">' + '\u2066' + (at + 1) + ' / ' + pick.length + '\u2069' + '</span>' +
        '<span class="spq-ch"><span class="ar">' + esc(q.chAr) + '</span>' +
        '<span class="en">' + esc(CH_EN[q.ch] || q.ch) + '</span></span></div>' +
        '<p class="spq-q"><span class="ar">' + esc(q.qAr) + '</span><span class="en">' + esc(q.qEn) + '</span></p>' +
        '<div class="spq-a" hidden><span class="ar">' + esc(q.aAr) + '</span><span class="en">' + esc(q.aEn) + '</span></div>' +
        '<div class="spq-btns">' +
        '<button type="button" class="quiz-btn ghost" data-spq="show">' +
        '<span class="ar">أظهر الإجابة</span><span class="en">Show the answer</span></button>' +
        '<button type="button" class="quiz-btn" data-spq="yes" hidden>' +
        '<span class="ar">عرفتها</span><span class="en">I knew it</span></button>' +
        '<button type="button" class="quiz-btn ghost" data-spq="no" hidden>' +
        '<span class="ar">ما عرفتهاش</span><span class="en">I did not</span></button>' +
        '</div></div>';
    }
    function done() {
      host.innerHTML =
        '<div class="spq"><p class="spq-q"><span class="ar">نتيجتك: \u2066' + known + ' من ' + pick.length + '\u2069</span>' +
        '<span class="en">Your score: ' + known + ' of ' + pick.length + '</span></p>' +
        '<button type="button" class="quiz-btn" data-spq="again">' +
        '<span class="ar">جولة تانية</span><span class="en">Another round</span></button></div>';
    }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-spq]');
      if (!b) return;
      var act = b.getAttribute('data-spq');
      if (act === 'start' || act === 'again') return start();
      if (act === 'show') {
        host.querySelector('.spq-a').hidden = false;
        b.hidden = true;
        host.querySelector('[data-spq="yes"]').hidden = false;
        host.querySelector('[data-spq="no"]').hidden = false;
        return;
      }
      if (act === 'yes' || act === 'no') {
        if (act === 'yes') known++;
        at++;
        return draw();
      }
    });
    host.innerHTML = '<div class="spq"><p class="spq-q">' +
      '<span class="ar">' + title.ar + '</span><span class="en">' + title.en + '</span></p>' +
      '<button type="button" class="quiz-btn" data-spq="start">' +
      '<span class="ar">ابدأ</span><span class="en">Start</span></button></div>';
  }
  function boot() {
    // the drill names where its questions come from and how many there are, so the count on the page
    // is the bank's own count and not a number written by hand into the text.
    var n = bank().length, take = Math.min(10, n);
    // the number has to name what it counts: this is the exam-question bank, not every question on
    // the site, and the home page prints the site total a minute earlier.
    mount(document.getElementById('quiz-setup'), {
      ar: 'اختبار قصير: ' + take + ' أسئلة من أسئلة الامتحانات اللي في الموقع، وعددها ' + n + ' سؤال، تقيّم نفسك بعد كل إجابة.',
      en: 'A short drill: ' + take + ' questions from the exam-question bank on the site, which holds ' + n + ', self-scored as you go.'
    });
    mount(document.getElementById('sim-box'), {
      ar: 'محاكاة قصيرة: ' + take + ' أسئلة عشوائية من أسئلة الامتحانات اللي في الموقع، وعددها ' + n + ' سؤال، تقيّم نفسك بعد كل إجابة.',
      en: 'A short simulation: ' + take + ' random questions from the exam-question bank on the site, which holds ' + n + ', self-scored as you go.'
    });
  }
  /* the engine renders a page's markup on navigation, so mount after every go() */
  function afterNav() { setTimeout(boot, 80); setTimeout(boot, 400); }
  if (typeof window.go === 'function' && !window.go.__spq) {
    var _go = window.go;
    var wrapped = function () { var r = _go.apply(this, arguments); afterNav(); return r; };
    wrapped.__spq = 1;
    window.go = wrapped;
  }
  window.addEventListener('hashchange', afterNav);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { boot(); afterNav(); });
  else { boot(); afterNav(); }
})();

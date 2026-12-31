// Talks to PolitEMall (SCORM 1.2) so it can record completion and the quiz score.
// If the page is opened outside an LMS (no SCORM API found), this file does nothing.
(function () {
  'use strict';

  // Look up the window tree for the LMS "API" object.
  function findApi(win) {
    var tries = 0;
    try {
      while (win && !win.API && win.parent && win.parent !== win && tries < 20) {
        win = win.parent;
        tries++;
      }
      return win && win.API ? win.API : null;
    } catch (err) {
      return null; // a window from another website cannot be read
    }
  }
  var api = findApi(window);
  if (!api && window.opener) api = findApi(window.opener);
  if (!api) return;

  var started = false;
  var finished = false;
  var best = -1; // best score so far, as a percentage

  function set(key, value) { return api.LMSSetValue(key, String(value)); }

  function start() {
    if (started) return;
    var ok = api.LMSInitialize('');
    started = ok === 'true' || ok === true;
    if (!started) return;
    var status = api.LMSGetValue('cmi.core.lesson_status');
    // Do not downgrade a lesson that is already completed, passed or failed.
    if (!status || status === 'not attempted') set('cmi.core.lesson_status', 'incomplete');
    var old = parseFloat(api.LMSGetValue('cmi.core.score.raw'));
    if (!isNaN(old)) best = old;
    api.LMSCommit('');
  }

  function finish() {
    if (!started || finished) return;
    finished = true;
    api.LMSCommit('');
    api.LMSFinish('');
  }

  // Called when a student has pressed "Check answers" with every question answered.
  function reportQuiz(right, total) {
    if (!started) return;
    var pct = Math.round((right / total) * 100);
    if (pct > best) { // keep the best attempt
      best = pct;
      set('cmi.core.score.min', 0);
      set('cmi.core.score.max', 100);
      set('cmi.core.score.raw', pct);
    }
    // "completed" means the student did the lesson and the quiz (used for attendance).
    var status = api.LMSGetValue('cmi.core.lesson_status');
    if (status !== 'passed' && status !== 'failed') set('cmi.core.lesson_status', 'completed');
    api.LMSCommit('');
  }

  window.addEventListener('load', start);
  window.addEventListener('beforeunload', finish);
  window.addEventListener('unload', finish);

  // Listen for the quiz being checked. main.js shows the score text; we read the result from the page.
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form.classList || !form.classList.contains('quiz-form')) return;
    // Wait one moment so main.js has marked each question right or wrong.
    setTimeout(function () {
      var qs = form.querySelectorAll('.q');
      var answered = form.querySelectorAll('.q.right, .q.wrong').length;
      if (answered === qs.length) reportQuiz(form.querySelectorAll('.q.right').length, qs.length);
    }, 0);
  });
})();

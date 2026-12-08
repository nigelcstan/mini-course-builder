// Theme toggle: light by default, choice remembered on this device.
(function () {
  var root = document.documentElement;
  var button = document.getElementById('theme-toggle');

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    button.textContent = theme === 'dark' ? 'Light theme' : 'Dark theme';
    button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
  }

  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  apply(saved === 'dark' ? 'dark' : 'light');

  button.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
})();

// Copy buttons on code blocks.
document.querySelectorAll('.code .copy').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var text = btn.parentElement.querySelector('pre').innerText;
    function done(ok) {
      btn.textContent = ok ? 'Copied!' : 'Press Ctrl+C';
      setTimeout(function () { btn.textContent = 'Copy'; }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else {
      var range = document.createRange();
      range.selectNodeContents(btn.parentElement.querySelector('pre'));
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      done(false);
    }
  });
});

// Quizzes: check the chosen answers, show feedback and a score.
document.querySelectorAll('.quiz-form').forEach(function (form) {
  var questions = form.querySelectorAll('.q');
  var score = form.querySelector('.score');

  function clear() {
    questions.forEach(function (q) {
      q.classList.remove('right', 'wrong');
      q.querySelector('.feedback').hidden = true;
      q.querySelector('.why').hidden = true;
    });
    score.textContent = '';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var right = 0;
    var unanswered = 0;
    questions.forEach(function (q) {
      var picked = q.querySelector('input:checked');
      var fb = q.querySelector('.feedback');
      q.classList.remove('right', 'wrong');
      if (!picked) {
        unanswered++;
        fb.textContent = 'Not answered yet.';
        fb.hidden = false;
        q.querySelector('.why').hidden = true;
        return;
      }
      var ok = picked.value === q.getAttribute('data-correct');
      if (ok) right++;
      q.classList.add(ok ? 'right' : 'wrong');
      fb.textContent = ok ? '✓ Correct.' : '✗ Not quite.';
      fb.hidden = false;
      q.querySelector('.why').hidden = false;
    });
    score.textContent = unanswered
      ? 'You answered ' + (questions.length - unanswered) + ' of ' + questions.length + ' questions. Score so far: ' + right + ' out of ' + questions.length + '.'
      : 'You scored ' + right + ' out of ' + questions.length + (right === questions.length ? '. Well done!' : '. Read the explanations and try again.');
  });

  form.addEventListener('reset', clear);
});

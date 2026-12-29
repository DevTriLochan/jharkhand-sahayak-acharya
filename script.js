// Demo quiz engine — renders QUESTIONS, tracks progress, scores on submit
(function () {
  var form = document.getElementById('quiz');
  if (!form || typeof QUESTIONS === 'undefined') return;
  var prog = document.getElementById('progress');
  var fill = document.getElementById('progressFill');
  var total = QUESTIONS.length;

  QUESTIONS.forEach(function (q, i) {
    var d = document.createElement('div');
    d.className = 'q';
    d.id = 'q' + i;
    d.innerHTML = '<p>' + (i + 1) + '. ' + q.q + '</p>' +
      q.o.map(function (o, j) {
        return '<label><input type="radio" name="q' + i + '" value="' + j + '">' +
          'ABCD'[j] + ') ' + o + '</label>';
      }).join('');
    form.appendChild(d);
  });

  function updateProgress() {
    var done = form.querySelectorAll('input:checked').length;
    prog.textContent = done + '/' + total + ' हल किए';
    if (fill) fill.style.width = (done / total * 100) + '%';
  }

  form.addEventListener('change', function (e) {
    var qBox = e.target.closest('.q');
    if (qBox) {
      qBox.querySelectorAll('label').forEach(function (l) { l.classList.remove('selected'); });
      e.target.closest('label').classList.add('selected');
    }
    updateProgress();
  });
  updateProgress();

  var sec = 0;
  var tm = document.getElementById('timer');
  var iv = setInterval(function () {
    sec++;
    tm.textContent = '⏱ ' + String(Math.floor(sec / 60)).padStart(2, '0') +
      ':' + String(sec % 60).padStart(2, '0');
  }, 1000);

  document.getElementById('submitBtn').onclick = function () {
    clearInterval(iv);
    var score = 0, attempted = 0;
    QUESTIONS.forEach(function (q, i) {
      var sel = form.querySelector('input[name=q' + i + ']:checked');
      var labels = document.querySelectorAll('#q' + i + ' label');
      labels[q.a].classList.add('correct');
      if (sel) {
        attempted++;
        if (+sel.value === q.a) score++;
        else labels[+sel.value].classList.add('wrong');
      }
      form.querySelectorAll('input[name=q' + i + ']').forEach(function (r) { r.disabled = true; });
      var e = document.createElement('div');
      e.className = 'exp';
      e.innerHTML = '✅ सही जवाब: <strong>' + 'ABCD'[q.a] + ') ' + q.o[q.a] + '</strong><br>' + q.e;
      document.getElementById('q' + i).appendChild(e);
    });
    var pct = Math.round(score / total * 100);
    var msg = score >= 40 ? 'बहुत बढ़िया! आप सही दिशा में हैं। 🎉'
      : score >= 30 ? 'अच्छा है, थोड़ी और प्रैक्टिस करें।'
      : 'चैप्टर-वार टेस्ट से शुरुआत करें, सुधार ज़रूर होगा।';
    var r = document.getElementById('result');
    r.hidden = false;
    r.innerHTML = '<div class="score">' + score + '/' + total + '</div>' +
      '<p><strong>' + pct + '%</strong> · ' + msg + '</p>' +
      '<p>हल किए: ' + attempted + ' प्रश्न · समय: ' + tm.textContent.replace('⏱ ', '') + '</p>' +
      '<p>और फ्री टेस्ट के लिए <a href="index.html#test-series">टेस्ट सीरीज़ देखें</a> या <a href="bhasha-test.html">भाषा टेस्ट दें</a>।</p>';
    r.scrollIntoView({ behavior: 'smooth' });
    document.getElementById('submitBtn').disabled = true;
  };
})();

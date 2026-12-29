// Notification permission + daily live mock test reminder (7-8 PM IST, device local time)
(function () {
  var LIVE_START_H = 19, LIVE_END_H = 20; // 7 PM - 8 PM daily

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  function showBanner() {
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'default') return;
    if (localStorage.getItem('notifBannerClosed')) return;
    var b = document.createElement('div');
    b.id = 'notifBanner';
    b.innerHTML =
      '<div class="nb-text"><strong>🔔 सहायक आचार्य अपडेट पाएँ</strong>' +
      '<span>परीक्षा तिथि, एडमिट कार्ड की खबर और रोज़ शाम 7 बजे फ्री लाइव मॉक टेस्ट का रिमाइंडर सीधे आपके फोन पर।</span></div>' +
      '<div class="nb-btns"><button id="nbAllow" type="button">Allow करें</button>' +
      '<button id="nbClose" type="button" aria-label="बंद करें">✕</button></div>';
    document.body.appendChild(b);
    document.getElementById('nbClose').onclick = function () {
      localStorage.setItem('notifBannerClosed', '1');
      b.remove();
    };
    document.getElementById('nbAllow').onclick = function () {
      Notification.requestPermission().then(function (p) {
        b.remove();
        if (p === 'granted') {
          notify('✅ नोटिफिकेशन चालू हो गया',
            'सहायक आचार्य अपडेट और रोज़ शाम 7 बजे फ्री लाइव मॉक टेस्ट का रिमाइंडर मिलेगा।');
          scheduleReminder();
        } else {
          localStorage.setItem('notifBannerClosed', '1');
        }
      });
    };
  }

  function notify(title, body) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    if (navigator.serviceWorker && navigator.serviceWorker.ready) {
      navigator.serviceWorker.ready.then(function (reg) {
        reg.showNotification(title, {
          body: body,
          icon: 'og-image.png',
          badge: 'favicon.svg',
          tag: 'sahayak-acharya',
          data: { url: 'index.html#live' }
        });
      }).catch(function () { new Notification(title, { body: body }); });
    } else {
      new Notification(title, { body: body });
    }
  }

  function nextLive() {
    var now = new Date();
    var start = new Date(now); start.setHours(LIVE_START_H, 0, 0, 0);
    var end = new Date(now); end.setHours(LIVE_END_H, 0, 0, 0);
    if (now >= end) { start.setDate(start.getDate() + 1); end.setDate(end.getDate() + 1); }
    return { start: start, end: end, live: now >= start && now < end };
  }

  function scheduleReminder() {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    var n = nextLive();
    var ms = n.start - new Date();
    if (ms > 0 && ms < 12 * 60 * 60 * 1000) {
      setTimeout(function () {
        notify('🎯 फ्री लाइव मॉक टेस्ट शुरू हो गया!',
          'आज का सहायक आचार्य लाइव मॉक टेस्ट शाम 7-8 बजे तक उपलब्ध है। अभी दें!');
      }, ms);
    }
  }

  function pad(x) { return String(x).padStart(2, '0'); }

  function tickCountdown() {
    var el = document.getElementById('liveCountdown');
    var btn = document.getElementById('liveBtn');
    var status = document.getElementById('liveStatus');
    if (!el) return;
    var n = nextLive();
    var now = new Date();
    if (n.live) {
      var left = n.end - now;
      el.textContent = '🔴 LIVE चल रहा है — बचा समय ' +
        pad(Math.floor(left / 3600000)) + ':' + pad(Math.floor(left / 60000) % 60) + ':' + pad(Math.floor(left / 1000) % 60);
      if (status) status.textContent = 'आज का लाइव मॉक टेस्ट अभी उपलब्ध है (शाम 7–8 बजे)';
      if (btn) { btn.classList.remove('disabled'); btn.textContent = '🎯 लाइव मॉक टेस्ट अभी दें →'; }
    } else {
      var diff = n.start - now;
      el.textContent = 'अगला लाइव टेस्ट शुरू होने में ' +
        pad(Math.floor(diff / 3600000)) + ':' + pad(Math.floor(diff / 60000) % 60) + ':' + pad(Math.floor(diff / 1000) % 60);
      if (status) status.textContent = 'रोज़ शाम 7:00–8:00 बजे फ्री लाइव मॉक टेस्ट';
      if (btn) { btn.classList.add('disabled'); btn.textContent = '⏰ शाम 7 बजे शुरू होगा'; }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(showBanner, 1200); // entry par hi banner
    scheduleReminder();
    tickCountdown();
    setInterval(tickCountdown, 1000);
  });
})();

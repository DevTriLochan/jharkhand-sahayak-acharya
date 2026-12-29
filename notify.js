// Notification permission for Sahayak Acharya updates only
(function () {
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
      '<span>परीक्षा तिथि और एडमिट कार्ड की खबर सीधे आपके फोन पर।</span></div>' +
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
            'सहायक आचार्य की परीक्षा तिथि और एडमिट कार्ड की खबर आपको मिलेगी।');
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
          data: { url: 'updates.html' }
        });
      }).catch(function () { new Notification(title, { body: body }); });
    } else {
      new Notification(title, { body: body });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(showBanner, 1200);
  });
})();

// Старый WebView или браузер может не понять код игры. Тогда вместо вечной загрузки говорим, что делать.
addEventListener('error', function (e) {
  var t = document.getElementById('ltext'), own = !e.target || e.target === window || e.target.tagName === 'SCRIPT' && /main\.js/.test(e.target.src);
  if (t && own && !window.__game) t.textContent = 'Не удалось запустить игру. ' + (/iPhone|iPad|Mac/.test(navigator.userAgent) ? 'Обнови iOS: Настройки, Основные, Обновление ПО.' : 'Обнови Android System WebView или браузер.');
}, true);

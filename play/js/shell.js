// Оболочка для айфона: установка иконкой, работа без сети, звук, поворот экрана
(function () {
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), app = navigator.standalone || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  if ('serviceWorker' in navigator) addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  // без этого переключатель «без звука» сбоку айфона глушит и игру
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; var md = navigator.mediaDevices, gm = md && md.getUserMedia; if (gm && navigator.audioSession) md.getUserMedia = function (o) { if (o && o.audio) navigator.audioSession.type = 'play-and-record'; return gm.call(md, o); }; } catch (e) {}
  // после звонка или Siri айфон усыпляет звук: будим его первым касанием
  var AC = window.AudioContext, all = []; if (AC) { window.AudioContext = function (o) { var c = new AC(o); all.push(c); return c; }; window.AudioContext.prototype = AC.prototype; addEventListener('touchend', function () { all.forEach(function (c) { if (c.state === 'interrupted') c.resume(); }); }, true); }
  // щипок и двойное касание не должны увеличивать страницу
  ['gesturestart', 'gesturechange', 'gestureend', 'dblclick'].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });
  // после поворота Safari сообщает новый размер с опозданием
  addEventListener('orientationchange', function () { [120, 400, 900].forEach(function (t) { setTimeout(function () { dispatchEvent(new Event('resize')); scrollTo(0, 0); }, t); }); });
  var turn = document.createElement('div'); turn.id = 'gzturn'; turn.innerHTML = '<i></i><b>Поверни телефон</b><span>Игра рассчитана на горизонтальный экран. Если не поворачивается, выключи блокировку поворота в пункте управления.</span>'; document.body.append(turn);
  if (!ios || app) return;
  try { if (localStorage.getItem('gz.home')) return; } catch (e) {}
  var h = document.createElement('div'); h.id = 'addhome'; h.innerHTML = '<img src="icon-180.png" alt=""><div><b>Поставь игру на экран «Домой»</b><ol><li>Нажми «Поделиться» <svg viewBox="0 0 24 24"><path d="M12 15V3.500M8 7l4-4 4 4M7 10.500H5.500v10h13v-10H17"/></svg></li><li>Выбери «На экран „Домой“»</li><li>Запускай с иконки: без адресной строки</li></ol></div><button>Играть так</button>';
  h.querySelector('button').onclick = function () { h.remove(); try { localStorage.setItem('gz.home', 1); } catch (e) {} }; document.body.append(h);
})();

/* Navegação entre slides — sem rolagem suave, troca instantânea.
   - Roda do mouse / trackpad: um gesto = um slide
   - Teclado: setas, PageUp/PageDown, Espaço, Home, End
   - Toque: deslizar para cima/baixo
   - Endereço: index.html#slide-3 abre direto no slide 3                        */

(function () {
  "use strict";

  var deck = document.getElementById("deck");
  var slides = Array.prototype.slice.call(deck.querySelectorAll(".slide-frame"));
  var counter = document.getElementById("pager-count");
  var btnPrev = document.querySelector('[data-nav="prev"]');
  var btnNext = document.querySelector('[data-nav="next"]');
  var SLIDE_W = parseFloat(deck.dataset.slideWidth);
  var SLIDE_H = parseFloat(deck.dataset.slideHeight);
  var current = -1;

  /* Ajusta a escala para o slide inteiro caber na janela, sem distorcer */
  function fit() {
    var scale = Math.min(window.innerWidth / SLIDE_W, window.innerHeight / SLIDE_H);
    document.documentElement.style.setProperty("--escala", scale);
  }

  /* Carrega as imagens dos slides vizinhos para a troca ser instantânea */
  function preload(i) {
    [i - 1, i, i + 1].forEach(function (k) {
      if (!slides[k]) return;
      slides[k].querySelectorAll('img[loading="lazy"]').forEach(function (img) {
        img.loading = "eager";
      });
    });
  }

  function go(i, updateHash) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === current) return;
    if (slides[current]) slides[current].classList.remove("is-active");
    current = i;
    slides[current].classList.add("is-active");
    counter.textContent = (current + 1) + " / " + slides.length;
    btnPrev.disabled = current === 0;
    btnNext.disabled = current === slides.length - 1;
    preload(current);
    if (updateHash !== false) history.replaceState(null, "", "#slide-" + (current + 1));
  }

  function fromHash() {
    var m = /^#slide-(\d+)$/.exec(location.hash);
    return m ? parseInt(m[1], 10) - 1 : 0;
  }

  /* Roda do mouse: eventos seguidos (inércia do trackpad) contam como um só gesto */
  var lastWheel = 0;
  window.addEventListener("wheel", function (e) {
    e.preventDefault();
    var now = Date.now();
    var newGesture = now - lastWheel > 120;
    lastWheel = now;
    if (newGesture && Math.abs(e.deltaY) >= 4) go(current + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });

  window.addEventListener("keydown", function (e) {
    var k = e.key;
    if (k === "ArrowDown" || k === "ArrowRight" || k === "PageDown" || k === " ") go(current + 1);
    else if (k === "ArrowUp" || k === "ArrowLeft" || k === "PageUp") go(current - 1);
    else if (k === "Home") go(0);
    else if (k === "End") go(slides.length - 1);
    else return;
    e.preventDefault();
  });

  /* Toque: deslizar */
  var touchY = null;
  window.addEventListener("touchstart", function (e) { touchY = e.touches[0].clientY; }, { passive: true });
  window.addEventListener("touchend", function (e) {
    if (touchY === null) return;
    var dy = touchY - e.changedTouches[0].clientY;
    if (Math.abs(dy) > 50) go(current + (dy > 0 ? 1 : -1));
    touchY = null;
  }, { passive: true });

  /* Cliques em links:
     - href="#"        botão ainda sem destino: não faz nada
     - href="#slide-N" item do sumário: vai direto para o slide N                       */
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href");
    if (href === "#") { e.preventDefault(); return; }
    var m = /^#slide-(\d+)$/.exec(href);
    if (m) { e.preventDefault(); go(parseInt(m[1], 10) - 1); }
  });

  btnPrev.addEventListener("click", function () { go(current - 1); });
  btnNext.addEventListener("click", function () { go(current + 1); });
  window.addEventListener("resize", fit);
  window.addEventListener("hashchange", function () { go(fromHash(), false); });

  fit();
  go(fromHash(), false);
})();

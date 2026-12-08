// EV Moda Masculina Multimarcas — v1
// 1) Status "Aberto agora" conforme o horário da loja
// 2) Neve de Natal no hero
// 3) Reveal on scroll
// 4) Destaque do dia atual na tabela de horários
// 5) Carrossel de categorias no celular (setas + pontos)
// 6) Menu: rolagem suave e seção aparece com animação (sem corte seco)

(function () {
  'use strict';

  // ---------- 1) Horário: seg-sex 08:00-17:00, sáb 08:00-13:00, dom fechado ----------
  var HORARIOS = {
    0: null,              // domingo
    1: [8, 17], 2: [8, 17], 3: [8, 17], 4: [8, 17], 5: [8, 17],
    6: [8, 13]            // sábado
  };

  function atualizarStatus() {
    var agora = new Date();
    var dia = agora.getDay();
    var hora = agora.getHours() + agora.getMinutes() / 60;
    var hoje = HORARIOS[dia];
    var aberto = hoje !== null && hora >= hoje[0] && hora < hoje[1];

    var texto;
    if (aberto) {
      texto = 'Aberto agora · fecha às ' + String(hoje[1]).padStart(2, '0') + ':00';
    } else {
      texto = 'Fechado no momento · abre ' + proximoHorario(dia, hora);
    }

    ['status-loja', 'status-loja-2'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.textContent = texto;
      el.classList.toggle('aberto', aberto);
      el.classList.toggle('fechado', !aberto);
    });
  }

  function proximoHorario(dia, hora) {
    var nomes = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    // ainda hoje?
    var hoje = HORARIOS[dia];
    if (hoje !== null && hora < hoje[0]) {
      return 'hoje às ' + String(hoje[0]).padStart(2, '0') + ':00';
    }
    for (var i = 1; i <= 7; i++) {
      var d = (dia + i) % 7;
      var h = HORARIOS[d];
      if (h !== null) {
        var prefixo = i === 1 ? 'amanhã (' + nomes[d] + ')' : nomes[d];
        return prefixo + ' às ' + String(h[0]).padStart(2, '0') + ':00';
      }
    }
    return 'em breve';
  }

  atualizarStatus();
  setInterval(atualizarStatus, 60 * 1000);

  // ---------- 4) Destaque do dia na tabela ----------
  var linhaHoje = document.querySelector('.tabela-horario tr[data-dia="' + new Date().getDay() + '"]');
  if (linhaHoje) linhaHoje.classList.add('hoje');

  // ---------- 3) Reveal on scroll ----------
  var alvo = document.querySelectorAll('.secao, .info-rapida, .cta-final');
  if (!('IntersectionObserver' in window)) {
    alvo.forEach(function (el) { el.classList.add('visivel'); });
  } else {
    alvo.forEach(function (el) { el.classList.add('reveal'); });
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('visivel');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    alvo.forEach(function (el) { io.observe(el); });
    // Segurança: se o observer não disparar, mostra tudo após 1,6s
    setTimeout(function () {
      alvo.forEach(function (el) { el.classList.add('visivel'); });
    }, 1600);
  }

  // ---------- 5) Carrossel de categorias ----------
  var trilho = document.querySelector('.carrossel-trilho');
  if (trilho) {
    var esq = document.querySelector('.car-esq');
    var dir = document.querySelector('.car-dir');
    var dotsBox = document.querySelector('.carrossel-dots');
    var cardsCar = trilho.querySelectorAll('.card');

    function passoCarrossel() {
      var card = trilho.querySelector('.card');
      return card ? card.getBoundingClientRect().width + 16 : trilho.clientWidth * 0.82;
    }

    // Pontos de posição
    var dots = [];
    if (dotsBox) {
      for (var d = 0; d < cardsCar.length; d++) {
        var dot = document.createElement('span');
        dotsBox.appendChild(dot);
        dots.push(dot);
      }
    }

    function atualizarCarrossel() {
      if (esq) esq.disabled = trilho.scrollLeft <= 4;
      if (dir) dir.disabled = trilho.scrollLeft >= trilho.scrollWidth - trilho.clientWidth - 4;
      if (dots.length && cardsCar.length) {
        var passo = passoCarrossel();
        var ativo = Math.min(cardsCar.length - 1, Math.round(trilho.scrollLeft / passo));
        dots.forEach(function (dot, i) { dot.classList.toggle('ativo', i === ativo); });
      }
    }

    if (esq) esq.addEventListener('click', function () { trilho.scrollBy({ left: -passoCarrossel(), behavior: 'smooth' }); });
    if (dir) dir.addEventListener('click', function () { trilho.scrollBy({ left: passoCarrossel(), behavior: 'smooth' }); });
    trilho.addEventListener('scroll', atualizarCarrossel, { passive: true });
    window.addEventListener('resize', atualizarCarrossel);
    atualizarCarrossel();
  }

  // ---------- 6) Menu: sem corte seco, seção aparece com animação ----------
  var animPendente = null;
  var ioAnim = null;
  if ('IntersectionObserver' in window) {
    ioAnim = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting && animPendente && e.target === animPendente) {
          animPendente = null;
          ioAnim.unobserve(e.target);
          dispararAnimacao(e.target);
        }
      });
    }, { threshold: 0.15 });
  }

  function dispararAnimacao(el) {
    el.classList.add('visivel');
    el.classList.remove('anim-aparecer');
    void el.offsetWidth; // reinicia a animação
    el.classList.add('anim-aparecer');
  }

  // Rolagem animada feita em JS: não depende de scroll-behavior nem de
  // scrollIntoView({behavior:'smooth'}), que o Windows desliga quando
  // "reduzir movimento" está ativo (a regra dele é animação SEMPRE ativa).
  var quadroRolagem = null;
  function cancelarRolagem() {
    if (quadroRolagem !== null) {
      cancelAnimationFrame(quadroRolagem);
      quadroRolagem = null;
    }
  }
  window.addEventListener('wheel', cancelarRolagem, { passive: true });
  window.addEventListener('touchstart', cancelarRolagem, { passive: true });

  function rolarAte(el) {
    cancelarRolagem();
    var margem = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    var inicio = window.pageYOffset;
    var dist0 = el.getBoundingClientRect().top - margem;
    if (Math.abs(dist0) < 2) return;
    var dur = Math.min(1000, Math.max(500, Math.abs(dist0) * 0.55));
    var t0 = null;
    function suave(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      // Recalcula o alvo a cada quadro: imagens/fontes podem mudar a posição da seção
      var alvo = el.getBoundingClientRect().top + window.pageYOffset - margem;
      window.scrollTo(0, Math.round(inicio + (alvo - inicio) * suave(p)));
      if (p < 1) {
        quadroRolagem = requestAnimationFrame(frame);
      } else {
        quadroRolagem = null;
      }
    }
    quadroRolagem = requestAnimationFrame(frame);
  }

  var linksAncora = document.querySelectorAll('a[href^="#"]:not(.skip-link)');
  linksAncora.forEach(function (link) {
    link.addEventListener('click', function (ev) {
      var id = link.getAttribute('href');
      if (!id || id.length < 2) return;
      var destino = document.querySelector(id);
      if (!destino) return;
      ev.preventDefault();
      if (history.replaceState) history.replaceState(null, '', id);
      rolarAte(destino);
      if (ioAnim) {
        animPendente = destino;
        ioAnim.observe(destino);
        // segurança: se o observer não disparar, anima após 1,2s
        setTimeout(function () {
          if (animPendente === destino) {
            animPendente = null;
            ioAnim.unobserve(destino);
            dispararAnimacao(destino);
          }
        }, 1200);
      } else {
        setTimeout(function () { dispararAnimacao(destino); }, 500);
      }
    });
  });

  // ---------- 2) Neve no hero (cobre o hero inteiro) ----------
  var canvas = document.getElementById('neve');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  var flocos = [];
  var W = 0, H = 0;

  function medir() {
    var caixa = canvas.parentElement.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    W = Math.max(1, Math.round(caixa.width));
    H = Math.max(1, Math.round(caixa.height));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function novoFloco(inicial) {
    return {
      x: Math.random() * W,
      y: inicial ? Math.random() * H : -8,
      r: 1 + Math.random() * 2.4,
      v: 0.4 + Math.random() * 0.9,
      balanco: Math.random() * Math.PI * 2,
      op: 0.35 + Math.random() * 0.5
    };
  }

  function iniciar() {
    medir();
    flocos = [];
    var n = Math.max(70, Math.round((W * H) / 11000));
    for (var i = 0; i < n; i++) flocos.push(novoFloco(true));
  }

  function passo() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flocos.length; i++) {
      var f = flocos[i];
      f.y += f.v;
      f.balanco += 0.01;
      f.x += Math.sin(f.balanco) * 0.4;
      if (f.y > H + 8) flocos[i] = novoFloco(false);
      if (f.x > W + 8) f.x = -8;
      if (f.x < -8) f.x = W + 8;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255,' + f.op + ')';
      ctx.fill();
    }
    requestAnimationFrame(passo);
  }

  var timerResize;
  window.addEventListener('resize', function () {
    clearTimeout(timerResize);
    timerResize = setTimeout(iniciar, 150);
  });
  window.addEventListener('load', iniciar);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(iniciar);

  iniciar();
  // Remede logo em seguida para cobrir o carregamento de fontes/imagens
  setTimeout(iniciar, 400);
  setTimeout(iniciar, 1500);
  passo();
})();

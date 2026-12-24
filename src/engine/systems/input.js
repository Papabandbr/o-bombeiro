// Sistema genérico de entrada: teclado (PC) e toque (celular).
// Botões: direcionais, A, B e START. "apertou" vale só no quadro em que o botão desceu.

const Input = {
  up: false,
  down: false,
  left: false,
  right: false,
  a: false,
  b: false,
  start: false,
  apertos: {},
};

function pressionar(action) {
  if (!Input[action]) Input.apertos[action] = true;
  Input[action] = true;
}

function soltar(action) {
  Input[action] = false;
}

function apertou(action) {
  return !!Input.apertos[action];
}

function limparApertos() {
  Input.apertos = {};
}

function setupKeyboard() {
  const keyMap = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    Space: 'a', KeyZ: 'a', KeyJ: 'a',
    KeyX: 'b', KeyK: 'b', Backspace: 'b',
    Enter: 'start', Escape: 'start', KeyP: 'start',
  };

  window.addEventListener('keydown', (e) => {
    const action = keyMap[e.code];
    if (action) {
      if (!e.repeat) pressionar(action);
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', (e) => {
    const action = keyMap[e.code];
    if (action) {
      soltar(action);
      e.preventDefault();
    }
  });

  // ao perder o foco, nenhum botão pode ficar "preso"
  window.addEventListener('blur', () => {
    ['up', 'down', 'left', 'right', 'a', 'b', 'start'].forEach(soltar);
  });
}

// Toque: um botão fica apertado enquanto houver algum dedo nele (o navegador prende o dedo ao
// elemento em que ele desceu, então o "up" chega mesmo que o dedo escorregue para fora).
function bindHoldButton(el, action) {
  if (!el) return;
  const dedos = new Set();
  const start = (e) => {
    e.preventDefault();
    dedos.add(e.pointerId);
    el.classList.add('apertado');
    pressionar(action);
  };
  const end = (e) => {
    if (!dedos.delete(e.pointerId) || dedos.size) return;
    el.classList.remove('apertado');
    soltar(action);
  };

  el.addEventListener('pointerdown', start);
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('lostpointercapture', end);
}

// O direcional é uma peça só: a direção vem da posição do dedo em relação ao centro, e dá para
// deslizar de uma para outra sem levantar o polegar (nos cantos, as duas juntas: diagonal).
function bindDirecional(el) {
  if (!el) return;
  const DIRECOES = ['up', 'down', 'left', 'right'];
  const apertadas = new Set(); // só o que o dedo apertou (não solta o que vem do teclado)
  let dedo = null;

  function aplicar(novas) {
    DIRECOES.forEach((d) => {
      const quer = novas.includes(d);
      if (quer === apertadas.has(d)) return;
      if (quer) { apertadas.add(d); pressionar(d); } else { apertadas.delete(d); soltar(d); }
      document.getElementById(`btn-${d}`).classList.toggle('apertado', quer);
    });
  }

  function mirar(e) {
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const novas = [];
    if (Math.hypot(dx, dy) > r.width * 0.1) {
      if (Math.abs(dx) > Math.abs(dy) * 0.6) novas.push(dx < 0 ? 'left' : 'right');
      if (Math.abs(dy) > Math.abs(dx) * 0.6) novas.push(dy < 0 ? 'up' : 'down');
    }
    aplicar(novas);
  }

  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    dedo = e.pointerId;
    el.setPointerCapture(dedo);
    mirar(e);
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId === dedo) mirar(e);
  });
  const fim = (e) => {
    if (e.pointerId !== dedo) return;
    dedo = null;
    aplicar([]);
  };
  el.addEventListener('pointerup', fim);
  el.addEventListener('pointercancel', fim);
  el.addEventListener('lostpointercapture', fim);
}

// Os controles aparecem em tela de toque (celular, tablet). No PC ficam escondidos, a não ser
// que se toque na tela ou se abra com "?toque" no endereço (para testar).
function setupTouchControls() {
  const ligar = () => {
    if (document.body.classList.contains('toque')) return;
    document.body.classList.add('toque');
    window.dispatchEvent(new Event('resize')); // a tela do jogo se reajusta aos controles
  };
  if (window.matchMedia('(hover: none), (pointer: coarse)').matches || /[?&]toque\b/.test(window.location.search)) ligar();
  window.addEventListener('touchstart', ligar, { passive: true });

  bindDirecional(document.getElementById('direcional'));
  bindHoldButton(document.getElementById('btn-a'), 'a');
  bindHoldButton(document.getElementById('btn-b'), 'b');
  bindHoldButton(document.getElementById('btn-start'), 'start');
  // segurar o dedo não pode abrir o menu do navegador
  window.addEventListener('contextmenu', (e) => {
    if (document.body.classList.contains('toque')) e.preventDefault();
  });
}

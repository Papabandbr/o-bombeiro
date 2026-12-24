// Jogar sem internet: depois de carregar, o jogo inteiro fica guardado no aparelho (ver sw.js, na
// raiz do site). Quem quiser pode pôr o ícone na tela inicial; jogar pelo link segue igual.

window.addEventListener('load', () => {
  if (!('serviceWorker' in navigator)) return;

  // versão nova do jogo baixada: como esta página já carregou tudo, a troca é segura, e a
  // versão nova aparece na próxima vez que o jogo abrir
  const ativar = (sw) => {
    const pronto = () => { if (sw.state === 'installed') sw.postMessage('ativar'); };
    sw.addEventListener('statechange', pronto);
    pronto();
  };
  navigator.serviceWorker.register('../sw.js').then((r) => {
    if (r.waiting) ativar(r.waiting);
    if (r.installing) ativar(r.installing);
    r.addEventListener('updatefound', () => ativar(r.installing));
  }).catch(() => {}); // sem isso, o jogo segue funcionando com internet

  // no aplicativo instalado, pede ao navegador para não apagar os jogos salvos
  const instalado = navigator.standalone
    || window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  if (instalado && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
});

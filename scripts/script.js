const botao = document.getElementById('botao-tema');
const body = document.body;
let fimDaAnimacao;
let quadroDaRolagem;

// O site também pode ser aberto como arquivo local, onde o acesso ao storage pode falhar.
function lerTemaSalvo() {
  try { return localStorage.getItem('tema'); }
  catch { return null; }
}
function salvarTema(tema) {
  try { localStorage.setItem('tema', tema); }
  catch { /* O tema continua funcionando enquanto a página estiver aberta. */ }
}

function aplicarTema(tema, animar = false) {
  const claro = tema === 'claro';
  if (animar) {
    body.classList.add('theme-transition');
    window.clearTimeout(fimDaAnimacao);
    fimDaAnimacao = window.setTimeout(() => body.classList.remove('theme-transition'), 500);
  }

  body.classList.toggle('claro', claro);
  botao.innerHTML = claro
    ? '<i class="fa-solid fa-moon" aria-hidden="true"></i>'
    : '<i class="fa-solid fa-sun" aria-hidden="true"></i>';
  botao.setAttribute('aria-label', claro ? 'Ativar tema escuro' : 'Ativar tema claro');
  if (animar) botao.querySelector('i').classList.add('theme-icon-enter');
}

aplicarTema(lerTemaSalvo() || 'escuro');
botao.addEventListener('click', () => {
  const tema = body.classList.contains('claro') ? 'escuro' : 'claro';
  aplicarTema(tema, true);
  salvarTema(tema);
});

function rolarAte(alvo) {
  if (quadroDaRolagem) cancelAnimationFrame(quadroDaRolagem);

  const topoCabecalho = document.querySelector('.topbar').getBoundingClientRect().height;
  const inicio = window.scrollY;
  const destino = Math.max(0, alvo.getBoundingClientRect().top + inicio - topoCabecalho - 12);
  const duracao = 700;
  const inicioDoMovimento = performance.now();

  function animarRolagem(agora) {
    const progresso = Math.min((agora - inicioDoMovimento) / duracao, 1);
    const suavizado = progresso < 0.5
      ? 4 * progresso * progresso * progresso
      : 1 - Math.pow(-2 * progresso + 2, 3) / 2;
    window.scrollTo(0, inicio + (destino - inicio) * suavizado);
    if (progresso < 1) quadroDaRolagem = requestAnimationFrame(animarRolagem);
    else quadroDaRolagem = null;
  }

  quadroDaRolagem = requestAnimationFrame(animarRolagem);
}

document.querySelectorAll('.marca[href^="#"], #menu a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const alvo = document.querySelector(link.getAttribute('href'));
    if (!alvo) return;
    event.preventDefault();
    rolarAte(alvo);
    try { history.replaceState(null, '', link.getAttribute('href')); } catch { /* A rolagem também funciona em arquivo local. */ }
  });
});

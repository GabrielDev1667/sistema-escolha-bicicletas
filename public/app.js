// ============================================
// Sistema de Escolha de Bicicletas - Frontend
// ============================================

const API = 'http://localhost:3000/api';
let token = localStorage.getItem('token') || null;
let usuarioLogado = JSON.parse(localStorage.getItem('usuario') || 'null');

// ---------- Utilitários ----------
function mostrarAlerta(mensagem, tipo = 'success') {
  const area = document.getElementById('alertArea');
  const id = 'alert-' + Date.now();
  area.innerHTML = `
    <div id="${id}" class="alert alert-${tipo} alert-dismissible fade show shadow">
      ${mensagem}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>`;
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el) el.remove();
  }, 4000);
}

function getHeaders(comAuth = false) {
  const headers = { 'Content-Type': 'application/json' };
  if (comAuth && token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

function quadroIdeal(altura) {
  if (altura >= 1.50 && altura <= 1.65) return '15';
  if (altura > 1.65 && altura <= 1.75) return '17';
  if (altura > 1.75) return '18';
  return '?';
}

function atualizarUILogin() {
  const userInfo = document.getElementById('userInfo');
  const btnLogout = document.getElementById('btnLogout');

  if (token && usuarioLogado) {
    userInfo.textContent = `Olá, ${usuarioLogado.nome}`;
    btnLogout.classList.remove('d-none');
  } else {
    userInfo.textContent = '';
    btnLogout.classList.add('d-none');
  }
}

// ---------- Autenticação ----------
async function fazerLogin() {
  const email = document.getElementById('loginEmail').value;
  const senha = document.getElementById('loginSenha').value;

  try {
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, senha })
    });
    const data = await res.json();

    if (!res.ok) {
      mostrarAlerta(data.erro || 'Erro ao fazer login', 'danger');
      return;
    }

    token = data.token;
    usuarioLogado = data.usuario;
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuarioLogado));
    atualizarUILogin();
    mostrarAlerta(`Bem-vindo, ${usuarioLogado.nome}!`);
  } catch (err) {
    mostrarAlerta('Erro de conexão com a API', 'danger');
  }
}

function mostrarRegistro() {
  document.getElementById('cardRegistro').classList.toggle('d-none');
}

async function fazerRegistro() {
  const nome = document.getElementById('regNome').value;
  const email = document.getElementById('regEmail').value;
  const senha = document.getElementById('regSenha').value;

  try {
    const res = await fetch(`${API}/auth/registrar`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ nome, email, senha })
    });
    const data = await res.json();

    if (!res.ok) {
      mostrarAlerta(data.erro || 'Erro ao registrar', 'danger');
      return;
    }

    token = data.token;
    usuarioLogado = data.usuario;
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuarioLogado));
    atualizarUILogin();
    mostrarAlerta('Conta criada com sucesso!');
    document.getElementById('cardRegistro').classList.add('d-none');
  } catch (err) {
    mostrarAlerta('Erro de conexão com a API', 'danger');
  }
}

function logout() {
  token = null;
  usuarioLogado = null;
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  atualizarUILogin();
  mostrarAlerta('Você saiu do sistema', 'secondary');
}

// ---------- Bicicletas ----------
async function listarBicicletas() {
  try {
    const res = await fetch(`${API}/bicicletas`);
    const lista = await res.json();
    renderBicicletas(lista);
  } catch (err) {
    mostrarAlerta('Erro ao carregar bicicletas', 'danger');
  }
}

async function filtrarQuadro(quadro) {
  try {
    const res = await fetch(`${API}/bicicletas/quadro/${quadro}`);
    const data = await res.json();
    renderBicicletas(data.bicicletas || []);
    mostrarAlerta(`Filtro: quadro ${quadro}'' — ${data.quantidade} encontrada(s)`, 'info');
  } catch (err) {
    mostrarAlerta('Erro ao filtrar', 'danger');
  }
}

function renderBicicletas(lista) {
  const tbody = document.getElementById('tabelaBicicletas');
  if (!lista.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">Nenhuma bicicleta encontrada</td></tr>';
    return;
  }

  tbody.innerHTML = lista.map(b => `
    <tr>
      <td><strong>${b.codigoBicicleta}</strong></td>
      <td><span class="badge bg-primary badge-quadro">${b.quadroBicicleta}''</span></td>
      <td>${b.corBicicleta}</td>
      <td>
        ${b.disponivel 
          ? '<span class="badge bg-success">Disponível</span>' 
          : '<span class="badge bg-secondary">Indisponível</span>'}
      </td>
      <td>
        <button class="btn btn-sm btn-outline-danger" onclick="removerBicicleta('${b.codigoBicicleta}')" title="Excluir">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

async function criarBicicleta() {
  const codigoBicicleta = document.getElementById('bikeCodigo').value.trim();
  const quadroBicicleta = document.getElementById('bikeQuadro').value;
  const corBicicleta = document.getElementById('bikeCor').value.trim();

  if (!codigoBicicleta || !corBicicleta) {
    mostrarAlerta('Preencha código e cor', 'warning');
    return;
  }

  try {
    const res = await fetch(`${API}/bicicletas`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ codigoBicicleta, quadroBicicleta, corBicicleta })
    });
    const data = await res.json();

    if (!res.ok) {
      mostrarAlerta(data.erro || 'Erro ao cadastrar', 'danger');
      return;
    }

    mostrarAlerta('Bicicleta cadastrada!');
    document.getElementById('bikeCodigo').value = '';
    document.getElementById('bikeCor').value = '';
    listarBicicletas();
    carregarSelectsEscolha();
  } catch (err) {
    mostrarAlerta('Erro de conexão', 'danger');
  }
}

async function removerBicicleta(codigo) {
  if (!confirm(`Remover a bicicleta ${codigo}?`)) return;

  try {
    const res = await fetch(`${API}/bicicletas/${codigo}`, {
      method: 'DELETE',
      headers: getHeaders(true)
    });
    const data = await res.json();

    if (!res.ok) {
      mostrarAlerta(data.erro || 'Erro ao remover', 'danger');
      return;
    }

    mostrarAlerta('Bicicleta removida');
    listarBicicletas();
    carregarSelectsEscolha();
  } catch (err) {
    mostrarAlerta('Erro de conexão', 'danger');
  }
}

// ---------- Interessados ----------
async function listarInteressados() {
  try {
    const res = await fetch(`${API}/interessados`);
    const lista = await res.json();
    renderInteressados(lista);
  } catch (err) {
    mostrarAlerta('Erro ao carregar interessados', 'danger');
  }
}

function renderInteressados(lista) {
  const tbody = document.getElementById('tabelaInteressados');
  if (!lista.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Nenhum interessado encontrado</td></tr>';
    return;
  }

  tbody.innerHTML = lista.map(i => `
    <tr>
      <td>${i.idInteressado}</td>
      <td>${i.nome}</td>
      <td>${i.email}</td>
      <td>${i.altura.toFixed(2)} m</td>
      <td><span class="badge bg-info text-dark">${quadroIdeal(i.altura)}''</span></td>
      <td>
        <button class="btn btn-sm btn-outline-danger" onclick="removerInteressado(${i.idInteressado})" title="Excluir">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

async function criarInteressado() {
  const nome = document.getElementById('intNome').value.trim();
  const fone = document.getElementById('intFone').value.trim();
  const email = document.getElementById('intEmail').value.trim();
  const altura = parseFloat(document.getElementById('intAltura').value);

  if (!nome || !fone || !email || isNaN(altura)) {
    mostrarAlerta('Preencha todos os campos', 'warning');
    return;
  }

  try {
    const res = await fetch(`${API}/interessados`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ nome, fone, email, altura })
    });
    const data = await res.json();

    if (!res.ok) {
      mostrarAlerta(data.erro || 'Erro ao cadastrar', 'danger');
      return;
    }

    mostrarAlerta(`Interessado cadastrado! Quadro ideal: ${data.quadroIdeal}`);
    document.getElementById('intNome').value = '';
    document.getElementById('intFone').value = '';
    document.getElementById('intEmail').value = '';
    document.getElementById('intAltura').value = '';
    listarInteressados();
    carregarSelectsEscolha();
  } catch (err) {
    mostrarAlerta('Erro de conexão', 'danger');
  }
}

async function removerInteressado(id) {
  if (!confirm('Remover este interessado e todas as escolhas dele?')) return;

  try {
    const res = await fetch(`${API}/interessados/${id}`, {
      method: 'DELETE',
      headers: getHeaders(true)
    });
    const data = await res.json();

    if (!res.ok) {
      mostrarAlerta(data.erro || 'Erro ao remover', 'danger');
      return;
    }

    mostrarAlerta('Interessado removido');
    listarInteressados();
    listarEscolhas();
    carregarSelectsEscolha();
  } catch (err) {
    mostrarAlerta('Erro de conexão', 'danger');
  }
}

// ---------- Escolhas ----------
async function listarEscolhas() {
  try {
    const res = await fetch(`${API}/escolhas`);
    const lista = await res.json();
    renderEscolhas(lista);
  } catch (err) {
    mostrarAlerta('Erro ao carregar escolhas', 'danger');
  }
}

function renderEscolhas(lista) {
  const tbody = document.getElementById('tabelaEscolhas');
  if (!lista.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Nenhuma escolha registrada</td></tr>';
    return;
  }

  tbody.innerHTML = lista.map(e => `
    <tr>
      <td>${e.idEscolha}</td>
      <td>${e.interessado?.nome || '-'}</td>
      <td>${e.codigoBicicleta}</td>
      <td><span class="badge bg-primary">${e.bicicleta?.quadroBicicleta || ''}''</span></td>
      <td>${new Date(e.dataEscolha).toLocaleString('pt-BR')}</td>
      <td>
        <button class="btn btn-sm btn-outline-danger" onclick="removerEscolha(${e.idEscolha})" title="Excluir">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

async function carregarSelectsEscolha() {
  try {
    const [resInt, resBike] = await Promise.all([
      fetch(`${API}/interessados`),
      fetch(`${API}/bicicletas`)
    ]);
    const interessados = await resInt.json();
    const bicicletas = await resBike.json();

    const selInt = document.getElementById('escInteressado');
    const selBike = document.getElementById('escBicicleta');

    selInt.innerHTML = '<option value="">Selecione...</option>' +
      interessados.map(i => 
        `<option value="${i.idInteressado}">${i.nome} (${i.altura.toFixed(2)}m → ${quadroIdeal(i.altura)}'')</option>`
      ).join('');

    selBike.innerHTML = '<option value="">Selecione...</option>' +
      bicicletas.filter(b => b.disponivel).map(b => 
        `<option value="${b.codigoBicicleta}">${b.codigoBicicleta} - ${b.corBicicleta} (${b.quadroBicicleta}'')</option>`
      ).join('');
  } catch (err) {
    console.error(err);
  }
}

async function criarEscolha() {
  const idInteressado = document.getElementById('escInteressado').value;
  const codigoBicicleta = document.getElementById('escBicicleta').value;

  if (!idInteressado || !codigoBicicleta) {
    mostrarAlerta('Selecione o interessado e a bicicleta', 'warning');
    return;
  }

  try {
    const res = await fetch(`${API}/escolhas`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ 
        idInteressado: Number(idInteressado), 
        codigoBicicleta 
      })
    });
    const data = await res.json();

    if (!res.ok) {
      const msg = data.detalhe || data.erro || 'Erro ao registrar escolha';
      mostrarAlerta(msg, 'danger');
      return;
    }

    mostrarAlerta('Escolha registrada com sucesso!');
    listarEscolhas();
  } catch (err) {
    mostrarAlerta('Erro de conexão', 'danger');
  }
}

async function removerEscolha(id) {
  if (!confirm('Remover esta escolha?')) return;

  try {
    const res = await fetch(`${API}/escolhas/${id}`, {
      method: 'DELETE',
      headers: getHeaders(true)
    });
    const data = await res.json();

    if (!res.ok) {
      mostrarAlerta(data.erro || 'Erro ao remover', 'danger');
      return;
    }

    mostrarAlerta('Escolha removida');
    listarEscolhas();
  } catch (err) {
    mostrarAlerta('Erro de conexão', 'danger');
  }
}

// ---------- Inicialização ----------
document.addEventListener('DOMContentLoaded', () => {
  atualizarUILogin();
  listarBicicletas();
  listarInteressados();
  listarEscolhas();
  carregarSelectsEscolha();
});

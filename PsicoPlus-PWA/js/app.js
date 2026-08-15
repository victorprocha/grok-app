/* PsicoPlus PWA - App Logic */

const STORAGE = {
  pacientes: 'psicoplus_pacientes',
  agenda: 'psicoplus_agenda'
};

// Sample courses (replaceable / expandable)
const CURSOS = [
  {
    id: 'tcc',
    nome: 'Terapia Cognitivo Comportamental',
    descricao: 'Módulo introdutório de TCC. Técnicas, protocolos e casos práticos.',
    arquivos: [
      { nome: 'Aula_01.pdf', tipo: 'pdf' },
      { nome: 'Material_Complementar.docx', tipo: 'doc' },
      { nome: 'Casos_Praticos.pdf', tipo: 'pdf' }
    ]
  },
  {
    id: 'clinica',
    nome: 'Psicologia Clínica',
    descricao: 'Fundamentos da Psicologia Clínica, anamnese e manejo de pacientes.',
    arquivos: [
      { nome: 'Modulo_1.pdf', tipo: 'pdf' },
      { nome: 'Slides.pptx', tipo: 'ppt' }
    ]
  },
  {
    id: 'avaliacao',
    nome: 'Avaliação Psicológica',
    descricao: 'Instrumentos de avaliação psicológica e interpretação de resultados.',
    arquivos: [
      { nome: 'WISC_Guia.pdf', tipo: 'pdf' },
      { nome: 'Inventarios.pdf', tipo: 'pdf' }
    ]
  },
  {
    id: 'neuro',
    nome: 'Neuropsicologia',
    descricao: 'Avaliação e reabilitação neuropsicológica.',
    arquivos: [
      { nome: 'Introducao.mp4', tipo: 'video' },
      { nome: 'Protocolos.pdf', tipo: 'pdf' }
    ]
  }
];

// ---------- Storage helpers ----------
function load(key, def = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : def;
  } catch {
    return def;
  }
}

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// ---------- Toast ----------
function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2500);
}

// ---------- Navigation ----------
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const page = document.getElementById('page-' + id);
  if (page) page.classList.add('active');

  document.querySelectorAll('.nav-links a, .bottom-nav a').forEach(a => {
    a.classList.toggle('active', a.dataset.page === id);
  });

  // Refresh content
  if (id === 'dashboard') renderDashboard();
  if (id === 'cursos') renderCursos();
  if (id === 'pacientes') renderPacientes();
  if (id === 'agenda') renderAgenda();
}

// ---------- Dashboard ----------
function renderDashboard() {
  const pacientes = load(STORAGE.pacientes);
  const agenda = load(STORAGE.agenda);
  document.getElementById('stat-cursos').textContent = CURSOS.length;
  document.getElementById('stat-pacientes').textContent = pacientes.length;
  document.getElementById('stat-agenda').textContent = agenda.length;

  const list = document.getElementById('dash-cursos');
  list.innerHTML = CURSOS.slice(0, 4).map(c => `
    <a href="#" class="list-item" onclick="showCurso('${c.id}'); return false;">
      <div>
        <strong>${c.nome}</strong><br>
        <small style="color:var(--muted)">${c.descricao.slice(0, 70)}...</small>
      </div>
      <span class="badge">${c.arquivos.length} arq.</span>
    </a>
  `).join('');
}

// ---------- Cursos ----------
function renderCursos() {
  const el = document.getElementById('cursos-list');
  el.innerHTML = CURSOS.map(c => `
    <div class="card">
      <h2>${c.nome}</h2>
      <p style="color:var(--muted);font-size:0.9rem;margin:0.5rem 0">${c.descricao}</p>
      <span class="badge">${c.arquivos.length} arquivos</span>
      <div class="btn-group">
        <button class="btn btn-primary btn-sm" onclick="showCurso('${c.id}')">Abrir módulo</button>
      </div>
    </div>
  `).join('');
}

function showCurso(id) {
  const c = CURSOS.find(x => x.id === id);
  if (!c) return;
  document.getElementById('curso-titulo').textContent = c.nome;
  document.getElementById('curso-desc').textContent = c.descricao;
  document.getElementById('curso-arquivos').innerHTML = c.arquivos.map(a => {
    const icons = { pdf: '📄', doc: '📝', ppt: '📊', video: '🎬', default: '📁' };
    const icon = icons[a.tipo] || icons.default;
    return `
      <div class="arquivo">
        <span style="font-size:1.4rem">${icon}</span>
        <div style="flex:1">
          <div>${a.nome}</div>
        </div>
        <span class="ext">${a.tipo}</span>
      </div>
    `;
  }).join('');
  showPage('curso-detalhe');
}

// ---------- Pacientes ----------
function renderPacientes() {
  const list = load(STORAGE.pacientes);
  const el = document.getElementById('pacientes-table');
  if (!list.length) {
    el.innerHTML = `<div class="empty"><div class="icon">👥</div><p>Nenhum paciente cadastrado.</p>
      <button class="btn btn-primary" onclick="showPage('paciente-form')">Cadastrar primeiro</button></div>`;
    return;
  }
  el.innerHTML = `
    <div class="table-wrap"><table>
      <thead><tr><th>#</th><th>Nome</th><th>Telefone</th><th>E-mail</th><th></th></tr></thead>
      <tbody>
        ${list.map(p => `
          <tr>
            <td>${p.id}</td>
            <td><strong>${p.nome}</strong></td>
            <td>${p.telefone || '—'}</td>
            <td>${p.email || '—'}</td>
            <td>
              <button class="btn btn-outline btn-sm" onclick="editPaciente(${p.id})">✏️</button>
              <button class="btn btn-danger btn-sm" onclick="delPaciente(${p.id})">🗑️</button>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table></div>
  `;
}

function openPacienteForm(id = null) {
  document.getElementById('pac-id').value = id || '';
  document.getElementById('pac-nome').value = '';
  document.getElementById('pac-tel').value = '';
  document.getElementById('pac-email').value = '';
  document.getElementById('pac-obs').value = '';
  document.getElementById('pac-form-title').textContent = id ? 'Editar Paciente' : 'Novo Paciente';

  if (id) {
    const p = load(STORAGE.pacientes).find(x => x.id === id);
    if (p) {
      document.getElementById('pac-nome').value = p.nome || '';
      document.getElementById('pac-tel').value = p.telefone || '';
      document.getElementById('pac-email').value = p.email || '';
      document.getElementById('pac-obs').value = p.observacoes || '';
    }
  }
  showPage('paciente-form');
}

function editPaciente(id) { openPacienteForm(id); }

function savePaciente(e) {
  e.preventDefault();
  const id = document.getElementById('pac-id').value;
  const nome = document.getElementById('pac-nome').value.trim();
  if (!nome) { toast('Nome é obrigatório'); return; }

  let list = load(STORAGE.pacientes);
  if (id) {
    const idx = list.findIndex(x => x.id === +id);
    if (idx >= 0) {
      list[idx] = {
        ...list[idx],
        nome,
        telefone: document.getElementById('pac-tel').value.trim(),
        email: document.getElementById('pac-email').value.trim(),
        observacoes: document.getElementById('pac-obs').value.trim()
      };
    }
    toast('Paciente atualizado');
  } else {
    const newId = list.length ? Math.max(...list.map(x => x.id)) + 1 : 1;
    list.push({
      id: newId,
      nome,
      telefone: document.getElementById('pac-tel').value.trim(),
      email: document.getElementById('pac-email').value.trim(),
      observacoes: document.getElementById('pac-obs').value.trim(),
      criado_em: new Date().toISOString().slice(0, 10)
    });
    toast('Paciente cadastrado');
  }
  save(STORAGE.pacientes, list);
  showPage('pacientes');
}

function delPaciente(id) {
  if (!confirm('Excluir este paciente?')) return;
  let list = load(STORAGE.pacientes).filter(x => x.id !== id);
  save(STORAGE.pacientes, list);
  toast('Paciente removido');
  renderPacientes();
}

// ---------- Agenda ----------
function renderAgenda() {
  const list = load(STORAGE.agenda).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
  const hoje = new Date().toISOString().slice(0, 10);
  const el = document.getElementById('agenda-table');
  if (!list.length) {
    el.innerHTML = `<div class="empty"><div class="icon">📅</div><p>Nenhum compromisso.</p>
      <button class="btn btn-primary" onclick="showPage('agenda-form')">Agendar primeiro</button></div>`;
    return;
  }
  el.innerHTML = `
    <div class="table-wrap"><table>
      <thead><tr><th>Data</th><th>Hora</th><th>Título</th><th>Paciente</th><th>Tipo</th><th></th></tr></thead>
      <tbody>
        ${list.map(c => `
          <tr class="${c.data === hoje ? 'today' : ''}">
            <td>${c.data}</td>
            <td>${c.hora || '—'}</td>
            <td><strong>${c.titulo}</strong></td>
            <td>${c.paciente || '—'}</td>
            <td><span class="badge">${c.tipo}</span></td>
            <td><button class="btn btn-danger btn-sm" onclick="delAgenda(${c.id})">🗑️</button></td>
          </tr>
        `).join('')}
      </tbody>
    </table></div>
  `;
}

function saveAgenda(e) {
  e.preventDefault();
  const titulo = document.getElementById('ag-titulo').value.trim();
  const data = document.getElementById('ag-data').value;
  if (!titulo || !data) { toast('Título e data são obrigatórios'); return; }

  let list = load(STORAGE.agenda);
  const newId = list.length ? Math.max(...list.map(x => x.id)) + 1 : 1;
  list.push({
    id: newId,
    titulo,
    paciente: document.getElementById('ag-paciente').value.trim(),
    data,
    hora: document.getElementById('ag-hora').value,
    tipo: document.getElementById('ag-tipo').value,
    observacoes: document.getElementById('ag-obs').value.trim()
  });
  save(STORAGE.agenda, list);
  toast('Compromisso agendado');
  document.getElementById('form-agenda').reset();
  showPage('agenda');
}

function delAgenda(id) {
  if (!confirm('Remover este compromisso?')) return;
  let list = load(STORAGE.agenda).filter(x => x.id !== id);
  save(STORAGE.agenda, list);
  toast('Compromisso removido');
  renderAgenda();
}

// ---------- Init ----------
document.addEventListener('DOMContentLoaded', () => {
  // Nav clicks
  document.querySelectorAll('[data-page]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      showPage(a.dataset.page);
    });
  });

  document.getElementById('form-paciente')?.addEventListener('submit', savePaciente);
  document.getElementById('form-agenda')?.addEventListener('submit', saveAgenda);

  showPage('dashboard');

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
});

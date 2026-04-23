// ─── ESTADO GLOBAL ───────────────────────────────────────────────────────────
// S é o objeto central do app. Tudo que precisa persistir fica aqui.
let S = {
  entries:     [],  // array de sessões de estudo registradas
  skills:      [],  // array de skills do skill tree
  reflections: [],  // array de reflexões semanais
  mood:        '',  // humor selecionado na sessão atual (não persiste)
  stars:       0    // estrelas da sessão atual (não persiste)
};

// ─── DADOS PADRÃO ────────────────────────────────────────────────────────────
// Skills pré-carregadas na primeira vez que o app abre.
const DEFAULT_SKILLS = [
  // Fundamentos
  { id: 1,  name: 'Variáveis, tipos e operadores',          phase: 'Fundamentos',   priority: 'alta',  done: false },
  { id: 2,  name: 'Funções e escopo',                       phase: 'Fundamentos',   priority: 'alta',  done: false },
  { id: 3,  name: 'Arrays e métodos de array',              phase: 'Fundamentos',   priority: 'alta',  done: false },
  { id: 4,  name: 'Objetos e protótipos',                   phase: 'Fundamentos',   priority: 'alta',  done: false },
  { id: 5,  name: 'DOM manipulation',                       phase: 'Fundamentos',   priority: 'alta',  done: false },
  { id: 6,  name: 'Eventos e event listeners',              phase: 'Fundamentos',   priority: 'alta',  done: false },
  { id: 7,  name: 'Condicionais e loops',                   phase: 'Fundamentos',   priority: 'alta',  done: false },
  // Intermediário
  { id: 8,  name: 'Closures e hoisting',                    phase: 'Intermediário', priority: 'alta',  done: false },
  { id: 9,  name: 'Promises e async/await',                 phase: 'Intermediário', priority: 'alta',  done: false },
  { id: 10, name: 'Fetch API e REST',                       phase: 'Intermediário', priority: 'alta',  done: false },
  { id: 11, name: 'ES6+ (arrow fn, destructuring, modules)',phase: 'Intermediário', priority: 'alta',  done: false },
  { id: 12, name: 'Error handling e debugging',             phase: 'Intermediário', priority: 'media', done: false },
  { id: 13, name: 'LocalStorage e SessionStorage',          phase: 'Intermediário', priority: 'media', done: false },
  { id: 14, name: 'Classes e POO em JS',                    phase: 'Intermediário', priority: 'media', done: false },
  // Avançado
  { id: 15, name: 'Event loop e concorrência',              phase: 'Avançado',      priority: 'alta',  done: false },
  { id: 16, name: 'Design patterns (MVC, Observer...)',     phase: 'Avançado',      priority: 'media', done: false },
  { id: 17, name: 'WebSockets e comunicação em tempo real', phase: 'Avançado',      priority: 'media', done: false },
  { id: 18, name: 'Node.js básico',                         phase: 'Avançado',      priority: 'alta',  done: false },
  { id: 19, name: 'Segurança web: XSS, CSRF, injections',  phase: 'Avançado',      priority: 'alta',  done: false },
  { id: 20, name: 'Testing (Jest, unit tests)',             phase: 'Avançado',      priority: 'media', done: false },
  // Projetos
  { id: 21, name: 'Projeto: app de tarefas completo',       phase: 'Projetos',      priority: 'alta',  done: false },
  { id: 22, name: 'Projeto: consumir API pública',          phase: 'Projetos',      priority: 'alta',  done: false },
  { id: 23, name: 'Projeto: jogo simples (canvas/DOM)',     phase: 'Projetos',      priority: 'media', done: false },
  { id: 24, name: 'Projeto: clone de UI famosa',            phase: 'Projetos',      priority: 'media', done: false },
];

// Dados estáticos do roadmap (não editável pelo usuário)
const ROADMAP = [
  {
    id: 'fund', title: 'Fase 1 — Fundamentos JS', active: true,
    desc: 'Tipos de dados, variáveis, funções, arrays, objetos, DOM, eventos. Base de tudo — sem atalhos aqui. Recursos: MDN, Eloquent JavaScript, javascript.info.',
    tag: 'Fase atual', cur: true
  },
  {
    id: 'inter', title: 'Fase 2 — JS Intermediário', active: false,
    desc: 'Closures, Promises, async/await, ES6+, Fetch API, manipulação avançada de arrays, POO. Você começa a construir coisas reais.',
    tag: 'Próxima fase', cur: false
  },
  {
    id: 'avanc', title: 'Fase 3 — JS Avançado + Node.js', active: false,
    desc: 'Event loop, design patterns, WebSockets, Node.js, segurança web básica (XSS, CSRF). Aqui o caminho para Cybersec começa a aparecer.',
    tag: 'Futuro', cur: false
  },
  {
    id: 'proj', title: 'Fase 4 — Projetos reais', active: false,
    desc: 'Consolide com projetos completos: APIs, autenticação, deploy, GitHub. Portfólio sólido.',
    tag: 'Futuro', cur: false
  },
  {
    id: 'sec1', title: 'Fase 5 — Fundamentos de Cybersecurity', active: false,
    desc: 'Redes, protocolos (HTTP, TCP/IP, DNS), Linux básico, criptografia. Plataformas: TryHackMe, HackTheBox. Agora seu JS vai fazer sentido aqui.',
    tag: 'Longo prazo', cur: false
  },
  {
    id: 'sec2', title: 'Fase 6 — Web Application Security', active: false,
    desc: 'OWASP Top 10, Burp Suite, pentest web, análise de JS em apps — aqui tudo converge. Seu background em JS é uma vantagem real.',
    tag: 'Longo prazo', cur: false
  },
];

// ─── PERSISTÊNCIA (localStorage) ─────────────────────────────────────────────
// Na versão online usamos window.storage (Claude artifact API).
// Localmente, usamos localStorage — mesma interface, funciona offline.

function load() {
  try {
    const raw = localStorage.getItem('jsec_v2');
    if (raw) {
      const parsed = JSON.parse(raw);
      S = { ...S, ...parsed };
    }
    // Se não há skills salvas, carrega as padrão
    if (!S.skills.length) {
      S.skills = JSON.parse(JSON.stringify(DEFAULT_SKILLS));
    }
  } catch (e) {
    S.skills = JSON.parse(JSON.stringify(DEFAULT_SKILLS));
  }
}

function save() {
  try {
    localStorage.setItem('jsec_v2', JSON.stringify(S));
  } catch (e) {
    console.error('Erro ao salvar:', e);
  }
}

// ─── NAVEGAÇÃO POR ABAS ───────────────────────────────────────────────────────
function switchTab(id) {
  const tabIds = ['dashboard', 'registro', 'roadmap', 'skills', 'reflexao', 'historico'];

  // Atualiza visual dos botões
  document.querySelectorAll('.nav-tab').forEach((tab, i) => {
    tab.classList.toggle('active', tabIds[i] === id);
  });

  // Mostra apenas o panel correspondente
  document.querySelectorAll('.panel').forEach(panel => panel.classList.remove('active'));
  document.getElementById('panel-' + id).classList.add('active');

  // Renderiza o conteúdo da aba ao abrir
  if (id === 'dashboard') renderDashboard();
  if (id === 'skills')    renderSkills();
  if (id === 'roadmap')   renderRoadmap();
  if (id === 'historico') renderHistory();
  if (id === 'reflexao')  renderReflPrompts();
}

// ─── UTILITÁRIOS ─────────────────────────────────────────────────────────────

// Retorna a data de hoje no formato YYYY-MM-DD
function today() {
  return new Date().toISOString().slice(0, 10);
}

// Formata uma data ISO para exibição em pt-BR
function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

// Calcula o streak atual (dias consecutivos com pelo menos 1 entrada)
function getStreak() {
  if (!S.entries.length) return 0;

  // Pega datas únicas em ordem decrescente
  const dates = [...new Set(S.entries.map(e => e.date.slice(0, 10)))].sort().reverse();

  let streak = 0;
  let cur = new Date();
  cur.setHours(0, 0, 0, 0);

  for (const d of dates) {
    const dd = new Date(d);
    dd.setHours(0, 0, 0, 0);
    const diff = Math.round((cur - dd) / 86400000);
    if (diff === 0 || diff === streak) {
      streak++;
      cur = new Date(dd);
      cur.setDate(cur.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

// Soma total de minutos estudados
function totalMins() {
  return S.entries.reduce((acc, e) => acc + (e.time || 0), 0);
}

// Retorna o label legível de uma categoria
function catLabel(cat) {
  const map = {
    'js-fundamentos':  'JS Fund.',
    'js-intermediario':'JS Inter.',
    'js-avancado':     'JS Avançado',
    'js-projetos':     'JS Projetos',
    'sec-intro':       'Cybersec',
    'outros':          'Outros'
  };
  return map[cat] || cat;
}

// Retorna a classe CSS de tag correspondente à categoria
function catTagClass(cat) {
  if (cat?.startsWith('js'))  return 'tag-js';
  if (cat?.startsWith('sec')) return 'tag-sec';
  return 'tag-gen';
}

// Exibe um toast (notificação temporária) na tela
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 300);
  }, 2200);
}

// ─── HEADER ──────────────────────────────────────────────────────────────────
function renderHeader() {
  const now = new Date();
  document.getElementById('headerDate').innerHTML = `
    <div style="font-size:10px;letter-spacing:0.1em;">
      ${now.toLocaleDateString('pt-BR', { weekday: 'long' }).toUpperCase()}
    </div>
    <strong>${now.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</strong>
  `;
}

// ─── STREAK BAR ───────────────────────────────────────────────────────────────
function renderStreak() {
  const streak = getStreak();
  const mins   = totalMins();

  document.getElementById('streakNum').textContent = streak;
  document.getElementById('totalHrs').textContent  =
    `${Math.floor(mins / 60)}h${String(mins % 60).padStart(2, '0')}m`;

  const msg =
    streak === 0 ? 'Registre uma sessão hoje para começar!' :
    streak === 1 ? 'Começo de streak! Mantenha amanhã.'     :
    streak < 7   ? `${streak} dias! Continue assim.`        :
                   `${streak} dias seguidos! Você é imparável. 🔥`;

  document.getElementById('streakMsg').textContent = msg;
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
function renderDashboard() {
  renderMetrics();
  renderWeekStrip();
  renderHeatmap();
  renderRecentList();
  renderJsProgress();
}

function renderMetrics() {
  const total = S.entries.length;
  const mins  = totalMins();
  const done  = S.skills.filter(s => s.done).length;
  const pct   = S.skills.length ? Math.round(done / S.skills.length * 100) : 0;
  const avg   = total ? Math.round(mins / total) : 0;
  const exer  = S.entries.reduce((a, e) => a + (e.exer || 0), 0);

  document.getElementById('metricsRow').innerHTML = `
    <div class="metric-card">
      <div class="metric-label">Sessões</div>
      <div class="metric-val">${total}</div>
      <div class="metric-sub">registradas</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Média/sessão</div>
      <div class="metric-val" style="color:var(--accent2);">${avg}m</div>
      <div class="metric-sub">por registro</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Skills JS</div>
      <div class="metric-val">${done}<span style="font-size:16px;color:var(--muted);">/${S.skills.length}</span></div>
      <div class="metric-sub">${pct}% concluído</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Exercícios</div>
      <div class="metric-val" style="color:var(--warn);">${exer}</div>
      <div class="metric-sub">realizados</div>
    </div>
  `;
}

function renderWeekStrip() {
  const todayStr = today();
  const td = new Date();
  td.setHours(0, 0, 0, 0);
  const dow = td.getDay();

  // Gera as 7 datas da semana atual (Dom → Sáb)
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(td);
    d.setDate(td.getDate() - dow + i);
    return d.toISOString().slice(0, 10);
  });

  const studied = new Set(S.entries.map(e => e.date.slice(0, 10)));

  document.getElementById('weekStrip').innerHTML = dates.map(d => {
    const isToday = d === todayStr;
    const hasSt   = studied.has(d);
    const cls = isToday ? 'wday-cell today-cell' : hasSt ? 'wday-cell studied' : 'wday-cell';
    return `<div class="${cls}">${new Date(d).getDate()}</div>`;
  }).join('');
}

function renderHeatmap() {
  // Agrupa minutos por dia
  const map = {};
  S.entries.forEach(e => {
    const k = e.date.slice(0, 10);
    map[k] = (map[k] || 0) + (e.time || 0);
  });

  const td = new Date();
  td.setHours(0, 0, 0, 0);
  let html = '';

  // 42 células = 6 semanas
  for (let i = 41; i >= 0; i--) {
    const d = new Date(td);
    d.setDate(td.getDate() - i);
    const k    = d.toISOString().slice(0, 10);
    const mins = map[k] || 0;
    // Define intensidade: 0=nenhum, 1=<30min, 2=<60min, 3=<120min, 4=120+min
    const lvl  = mins === 0 ? 0 : mins < 30 ? 1 : mins < 60 ? 2 : mins < 120 ? 3 : 4;
    html += `<div class="heat-cell h${lvl}" title="${k}: ${mins}min"></div>`;
  }

  document.getElementById('heatmap').innerHTML = html;
  const activeDays = Object.keys(map).length;
  document.getElementById('heatTotal').textContent = `${activeDays} dias ativos`;
}

function renderRecentList() {
  const recent = S.entries.slice(0, 5);
  const el = document.getElementById('recentList');

  if (!recent.length) {
    el.innerHTML = `
      <div class="empty">
        <div class="empty-icon">⟨/⟩</div>
        Nenhuma sessão registrada ainda.<br>Clique em "Registrar" para começar.
      </div>`;
    return;
  }
  el.innerHTML = recent.map(e => buildEntryCard(e)).join('');
}

function renderJsProgress() {
  const phases = ['Fundamentos', 'Intermediário', 'Avançado', 'Projetos'];
  document.getElementById('jsProgressList').innerHTML = phases.map(ph => {
    const all  = S.skills.filter(s => s.phase === ph);
    const done = all.filter(s => s.done).length;
    const pct  = all.length ? Math.round(done / all.length * 100) : 0;
    return `
      <div style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
          <span style="color:var(--muted);">${ph}</span>
          <span style="color:var(--accent);font-weight:700;">${done}/${all.length}</span>
        </div>
        <div class="progress-wrap">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
      </div>`;
  }).join('');
}

// ─── SKILL TREE ───────────────────────────────────────────────────────────────
function renderSkills() {
  const filter = document.getElementById('phaseFilter')?.value || '';
  const skills = filter ? S.skills.filter(s => s.phase === filter) : S.skills;

  const done = S.skills.filter(s => s.done).length;
  const pct  = S.skills.length ? Math.round(done / S.skills.length * 100) : 0;

  document.getElementById('overallBar').style.width  = pct + '%';
  document.getElementById('overallPct').textContent  = pct + '%';

  const phases = ['Fundamentos', 'Intermediário', 'Avançado', 'Projetos'];
  let html = '';

  phases.forEach(ph => {
    const items = skills.filter(s => s.phase === ph);
    if (!items.length) return;
    html += `<div class="section-title" style="margin-top:16px;">${ph}</div>`;
    html += items.map(s => `
      <div class="skill-item ${s.done ? 'done' : ''}" onclick="toggleSkill(${s.id})">
        <div class="skill-status">${s.done ? '✓' : ''}</div>
        <div class="skill-name">${s.name}</div>
        <span class="priority-badge p-${s.priority}">${s.priority}</span>
        <button
          class="btn btn-sm btn-danger"
          style="padding:3px 8px;font-size:9px;"
          onclick="event.stopPropagation(); removeSkill(${s.id})"
        >✕</button>
      </div>
    `).join('');
  });

  document.getElementById('skillTree').innerHTML = html || '<div class="empty">Nenhuma skill encontrada.</div>';
}

function toggleSkill(id) {
  S.skills = S.skills.map(s => s.id === id ? { ...s, done: !s.done } : s);
  save();
  renderSkills();
  renderDashboard();
}

function removeSkill(id) {
  S.skills = S.skills.filter(s => s.id !== id);
  save();
  renderSkills();
}

function addSkill() {
  const name = document.getElementById('sk-name').value.trim();
  if (!name) return;

  S.skills.push({
    id:       Date.now(),
    name,
    phase:    document.getElementById('sk-phase').value,
    priority: document.getElementById('sk-prio').value,
    done:     false
  });

  document.getElementById('sk-name').value = '';
  save();
  renderSkills();
  toast('Skill adicionada!');
}

// ─── ROADMAP ──────────────────────────────────────────────────────────────────
function renderRoadmap() {
  document.getElementById('roadmapEl').innerHTML = ROADMAP.map((ph, i) => `
    <div class="phase ${ph.active ? 'active' : ''}">
      <div class="phase-line">
        <div class="phase-dot"></div>
        ${i < ROADMAP.length - 1 ? '<div class="phase-connector"></div>' : ''}
      </div>
      <div class="phase-body">
        <div class="phase-title">${ph.title}</div>
        <div class="phase-desc">${ph.desc}</div>
        <span class="phase-tag ${ph.cur ? 'cur' : 'fut'}">${ph.tag}</span>
      </div>
    </div>
  `).join('');
}

// ─── FORMULÁRIO DE ENTRADA ────────────────────────────────────────────────────
function pickMood(btn, mood) {
  document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  S.mood = mood;
}

function setStar(n) {
  S.stars = n;
  document.querySelectorAll('.star').forEach((s, i) => s.classList.toggle('active', i < n));
}

function saveEntry() {
  const topic   = document.getElementById('r-topic').value.trim();
  const learned = document.getElementById('r-learned').value.trim();

  if (!topic || !learned) {
    toast('Preencha o tópico e o que aprendeu!');
    return;
  }

  // Cria o objeto da sessão
  const entry = {
    id:       Date.now(),
    date:     new Date().toISOString(),
    topic,
    cat:      document.getElementById('r-cat').value,
    time:     parseInt(document.getElementById('r-time').value)     || 0,
    diff:     parseInt(document.getElementById('r-diff').value)     || 0,
    exer:     parseInt(document.getElementById('r-exer').value)     || 0,
    learned,
    doubt:    document.getElementById('r-doubt').value,
    next:     document.getElementById('r-next').value,
    resource: document.getElementById('r-resource').value,
    mood:     S.mood,
    stars:    S.stars
  };

  S.entries.unshift(entry); // insere no início (ordem cronológica reversa)
  save();

  // Reseta o formulário
  S.mood = '';
  S.stars = 0;
  ['r-topic', 'r-learned', 'r-doubt', 'r-next', 'r-resource'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('r-time').value = '';
  document.getElementById('r-diff').value = '';
  document.getElementById('r-exer').value = '';
  document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
  setStar(0);
  document.getElementById('aiTipBox').style.display = 'none';

  renderStreak();
  renderDashboard();
  toast('Sessão salva! 🔥');
}

// ─── INTEGRAÇÃO COM IA ────────────────────────────────────────────────────────
// IMPORTANTE: Para funcionar localmente, você precisa de um backend que faça
// a chamada para a API da Anthropic, pois a chave de API não deve ficar exposta
// no frontend. A versão online usa o Claude artifact API que já tem a chave.
// Exemplo com backend Express: POST /api/mentor { topic, learned }

async function aiTip() {
  const topic   = document.getElementById('r-topic').value;
  const learned = document.getElementById('r-learned').value;

  if (!topic && !learned) {
    toast('Preencha o tópico primeiro.');
    return;
  }

  const box = document.getElementById('aiTipBox');
  box.style.display = 'block';
  box.innerHTML = '<div class="ai-box ai-loading">✦ Consultando mentor...</div>';

  const prompt = `Sou um estudante iniciante em JavaScript com objetivo de longo prazo em Cybersecurity.
Hoje estudei: "${topic}". O que aprendi: "${learned}".
Dê-me:
1. Uma dica prática específica para esse tópico
2. Um mini-exercício para fixar agora
3. Como esse tópico se conecta com Cybersecurity no futuro
Seja direto, técnico e motivador. Responda em português.`;

  try {
    // Localmente: substitua esta URL pelo seu endpoint de backend
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model:      'claude-sonnet-4-20250514',
        max_tokens: 800,
        messages:   [{ role: 'user', content: prompt }]
      })
    });
    const data = await res.json();
    const text = data.content?.map(c => c.text || '').join('') || 'Sem resposta.';
    box.innerHTML = '<div class="ai-box">' + text.replace(/\n/g, '<br>') + '</div>';
  } catch (e) {
    box.innerHTML = '<div class="ai-box" style="color:var(--warn);">Erro ao conectar. Tente novamente.</div>';
  }
}

async function aiWeekAnalysis() {
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const weekEntries = S.entries.filter(e => (Date.now() - new Date(e.date)) < weekMs);

  const rf1 = document.getElementById('rf-1').value;
  const rf3 = document.getElementById('rf-3').value;

  const box = document.getElementById('aiWeekBox');
  box.style.display = 'block';
  box.innerHTML = '<div class="ai-box ai-loading">✦ Analisando sua semana...</div>';

  const totalMinsSemana = weekEntries.reduce((a, e) => a + (e.time || 0), 0);
  const topicos = [...new Set(weekEntries.map(e => e.topic))].join(', ');

  const prompt = `Sou estudante de JavaScript (caminho para Cybersecurity).
Esta semana: ${weekEntries.length} sessões, ${totalMinsSemana} minutos.
Conquista: "${rf1}". Desafio: "${rf3}".
Tópicos: ${topicos}.
Analise minha semana e dê 3 sugestões estratégicas específicas para a próxima. Responda em português.`;

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model:      'claude-sonnet-4-20250514',
        max_tokens: 800,
        messages:   [{ role: 'user', content: prompt }]
      })
    });
    const data = await res.json();
    const text = data.content?.map(c => c.text || '').join('') || 'Sem resposta.';
    box.innerHTML = '<div class="ai-box">' + text.replace(/\n/g, '<br>') + '</div>';
  } catch (e) {
    box.innerHTML = '<div class="ai-box" style="color:var(--warn);">Erro ao conectar.</div>';
  }
}

// ─── REFLEXÃO SEMANAL ─────────────────────────────────────────────────────────
function renderReflPrompts() {
  const prompts = [
    'Qual conceito JS clicou na sua cabeça esta semana?',
    'Em que momento você se sentiu mais no flow?',
    'Se você fosse ensinar alguém o que aprendeu, por onde começaria?'
  ];
  document.getElementById('reflPrompts').innerHTML = prompts
    .map(p => `<div class="refl-prompt">${p}</div>`)
    .join('');
}

function saveReflection() {
  S.reflections.unshift({
    id:   Date.now(),
    date: new Date().toISOString(),
    r1:   document.getElementById('rf-1').value,
    r2:   document.getElementById('rf-2').value,
    r3:   document.getElementById('rf-3').value,
    goal: document.getElementById('rf-goal').value,
    sat:  document.getElementById('rfRange').value
  });
  save();
  toast('Reflexão salva!');
}

// ─── HISTÓRICO ────────────────────────────────────────────────────────────────

// Constrói o HTML de um card de entrada
function buildEntryCard(e) {
  const stars = e.stars ? `<span style="color:#ffd700;font-size:12px;">${'★'.repeat(e.stars)}</span>` : '';
  return `
    <div class="entry-card">
      <div class="entry-card-header">
        <div>
          <div class="entry-topic">${e.topic}</div>
          <div class="entry-meta">${fmtDate(e.date)} ${e.mood || ''} ${stars}</div>
        </div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
          ${e.cat  ? `<span class="tag ${catTagClass(e.cat)}">${catLabel(e.cat)}</span>` : ''}
          ${e.time ? `<span class="tag tag-time">${e.time}min</span>` : ''}
          <button
            class="btn btn-sm btn-danger"
            onclick="delEntry(${e.id})"
            style="padding:3px 8px;font-size:9px;"
          >✕</button>
        </div>
      </div>
      <div class="entry-body">${e.learned}</div>
      ${e.next     ? `<div style="margin-top:6px;font-size:11px;color:var(--muted);">→ ${e.next}</div>` : ''}
      ${e.resource ? `<div style="margin-top:2px;font-size:11px;color:var(--accent2);">📖 ${e.resource}</div>` : ''}
    </div>`;
}

function renderHistory() {
  const q   = (document.getElementById('h-search')?.value || '').toLowerCase();
  const cat = document.getElementById('h-filter')?.value || '';

  let entries = S.entries;
  if (q)   entries = entries.filter(e => e.topic.toLowerCase().includes(q) || (e.resource || '').toLowerCase().includes(q));
  if (cat) entries = entries.filter(e => e.cat === cat);

  document.getElementById('histCount').textContent = `${entries.length} entradas`;

  const el = document.getElementById('histList');
  el.innerHTML = entries.length
    ? entries.map(e => buildEntryCard(e)).join('')
    : `<div class="empty"><div class="empty-icon">⟨/⟩</div>Nenhuma entrada encontrada.</div>`;
}

function delEntry(id) {
  S.entries = S.entries.filter(e => e.id !== id);
  save();
  renderStreak();
  renderDashboard();
  renderHistory();
}

// ─── INICIALIZAÇÃO ────────────────────────────────────────────────────────────
// Ponto de entrada: carrega dados e renderiza tudo.
function init() {
  load();
  renderHeader();
  renderStreak();
  renderDashboard();
  renderRoadmap();
}

// Aguarda o DOM estar pronto antes de inicializar
document.addEventListener('DOMContentLoaded', init);
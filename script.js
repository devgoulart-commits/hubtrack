// Elo CRM — lógica da tela de login
// Front-end apenas: valida o formulário e simula a chamada de autenticação.
// Troque a função fakeLogin() por uma chamada real à sua API quando integrar o backend.

const form = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const errEmail = document.getElementById('err-email');
const errPassword = document.getElementById('err-password');
const submitBtn = document.getElementById('submit-btn');
const submitLabel = document.getElementById('submit-label');
const formAlert = document.getElementById('form-alert');
const toast = document.getElementById('toast');

const pwToggle = document.getElementById('pw-toggle');
const pwIcon = document.getElementById('pw-icon');

const EYE_OPEN = '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"></path><circle cx="12" cy="12" r="3"></circle>';
const EYE_CLOSED = '<path d="M17.94 17.94A10.9 10.9 0 0 1 12 20c-7 0-11-8-11-8a19.6 19.6 0 0 1 5.06-6.06M9.9 4.24A10.6 10.6 0 0 1 12 4c7 0 11 8 11 8a19.6 19.6 0 0 1-3.22 4.44M14.12 14.12a3 3 0 1 1-4.24-4.24"></path><path d="M1 1l22 22"></path>';

function isValidEmail(value){
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function setFieldError(input, errorEl, hasError){
  input.classList.toggle('invalid', hasError);
  errorEl.classList.toggle('show', hasError);
}

function showAlert(message, type){
  formAlert.textContent = message;
  formAlert.className = 'form-alert show' + (type === 'error' ? ' error' : '');
}
function hideAlert(){
  formAlert.classList.remove('show');
}

function showToast(message){
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(()=> toast.classList.remove('show'), 2600);
}

// Mostrar/ocultar senha
pwToggle.addEventListener('click', () => {
  const isPassword = passwordInput.type === 'password';
  passwordInput.type = isPassword ? 'text' : 'password';
  pwIcon.innerHTML = isPassword ? EYE_CLOSED : EYE_OPEN;
  pwToggle.setAttribute('aria-label', isPassword ? 'Ocultar senha' : 'Mostrar senha');
});

// Limpa o erro assim que o usuário volta a digitar
emailInput.addEventListener('input', () => setFieldError(emailInput, errEmail, false));
passwordInput.addEventListener('input', () => setFieldError(passwordInput, errPassword, false));

// Contas cadastradas (mock local — troque por uma verificação real no backend)
const REGISTERED_USERS = [
  { email: 'demo@elo.com', password: 'demo123', name: 'Conta demo' },
  { email: 'ana.martins@elo.com', password: 'elo2026', name: 'Ana Martins' },
];

// Simula uma chamada de autenticação (troque por fetch('/api/login', ...) no backend real)
function fakeLogin(email, password){
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = REGISTERED_USERS.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      if(!user){
        reject(new Error('E-mail ou senha inválidos.'));
      }else{
        resolve(user);
      }
    }, 900);
  });
}

function setLoading(isLoading){
  submitBtn.disabled = isLoading;
  submitLabel.textContent = isLoading ? 'Entrando…' : 'Entrar';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAlert();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  const emailValid = isValidEmail(email);
  const passwordValid = password.length >= 6;

  setFieldError(emailInput, errEmail, !emailValid);
  setFieldError(passwordInput, errPassword, !passwordValid);

  if(!emailValid || !passwordValid){
    if(!emailValid) emailInput.focus();
    else passwordInput.focus();
    return;
  }

  setLoading(true);
  try{
    const remember = document.getElementById('remember').checked;
    const user = await fakeLogin(email, password);
    showAlert(`Bem-vindo de volta${remember ? ', sessão será mantida' : ''}. Redirecionando…`, 'ok');
    goToDashboard(user);
  }catch(err){
    showAlert(err.message || 'Não foi possível entrar. Tente novamente.', 'error');
    setLoading(false);
  }
});

// Leva o usuário ao painel após um login bem-sucedido (normal ou demonstração)
let dashboardStarted = false;
function goToDashboard(user){
  setTimeout(() => {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('app-screen').style.display = 'flex';
    const userStatus = document.getElementById('user-status');
    if(userStatus) userStatus.textContent = user && user.name ? `Conectado como ${user.name}` : '';
    if(!dashboardStarted){
      dashboardStarted = true;
      loadData(); // inicializa o painel (definida no bloco do dashboard abaixo)
    }
  }, 700);
}

function backToLogin(){
  document.getElementById('app-screen').style.display = 'none';
  document.getElementById('login-screen').style.display = 'grid';
  document.getElementById('user-status').textContent = '';
  loginForm_reset();
}
function loginForm_reset(){
  form.reset();
  setFieldError(emailInput, errEmail, false);
  setFieldError(passwordInput, errPassword, false);
  hideAlert();
}

// Login de demonstração — preenche as credenciais fixas e autentica direto
const demoBtn = document.getElementById('demo-btn');
const DEMO_EMAIL = 'demo@elo.com';
const DEMO_PASSWORD = 'demo123';

demoBtn.addEventListener('click', async () => {
  hideAlert();
  emailInput.value = DEMO_EMAIL;
  passwordInput.value = DEMO_PASSWORD;
  setFieldError(emailInput, errEmail, false);
  setFieldError(passwordInput, errPassword, false);

  demoBtn.disabled = true;
  submitBtn.disabled = true;
  submitLabel.textContent = 'Entrando…';

  try{
    const user = await fakeLogin(DEMO_EMAIL, DEMO_PASSWORD);
    showAlert('Conta de demonstração conectada. Redirecionando…', 'ok');
    showToast('Login de demonstração realizado.');
    goToDashboard(user);
  }catch(err){
    showAlert('Não foi possível carregar a demonstração. Tente novamente.', 'error');
    demoBtn.disabled = false;
    setLoading(false);
  }
});

document.querySelectorAll('.btn-sso').forEach(btn => {
  btn.addEventListener('click', () => {
    showToast(`Conectando com ${btn.dataset.provider}…`);
  });
});

document.getElementById('forgot-link').addEventListener('click', (e) => {
  e.preventDefault();
  showToast('Um link de redefinição seria enviado ao seu e-mail.');
});

document.getElementById('signup-link').addEventListener('click', (e) => {
  e.preventDefault();
  showToast('Entre em contato com o time comercial para criar sua conta.');
});

document.getElementById('logout-btn').addEventListener('click', () => {
  backToLogin();
  showToast('Sessão encerrada.');
});

// ==================== Painel (dashboard) — carregado após o login ====================
const STAGES = [
  { id:'lead', label:'Lead', color:'#9498A6' },
  { id:'qualificacao', label:'Qualificação', color:'#3454D1' },
  { id:'proposta', label:'Proposta', color:'#E8871E' },
  { id:'negociacao', label:'Negociação', color:'#B5651D' },
  { id:'ganho', label:'Fechado (ganho)', color:'#1F9D55' },
  { id:'perdido', label:'Perdido', color:'#D64545' },
];

let deals = [];
let contacts = [];
let activity = [];

function uid(){ return Math.random().toString(36).slice(2,10); }
function fmtMoney(n){ return 'R$ ' + Number(n||0).toLocaleString('pt-BR'); }
function fmtDate(iso){
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day:'2-digit', month:'short' });
}
function daysSince(iso){ return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000); }
function temperature(iso){
  const d = daysSince(iso);
  if(d <= 3) return 'hot';
  if(d <= 10) return 'warm';
  return 'cold';
}
function initials(name){
  return (name||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
}

async function loadData(){
  const status = document.getElementById('sync-status');
  try{
    const d = await window.storage.get('hublink:deals', false).catch(()=>null);
    const c = await window.storage.get('hublink:contacts', false).catch(()=>null);
    const a = await window.storage.get('hublink:activity', false).catch(()=>null);
    deals = d ? JSON.parse(d.value) : seedDeals();
    contacts = c ? JSON.parse(c.value) : seedContacts();
    activity = a ? JSON.parse(a.value) : seedActivity();
    if(!d || !c) await persistAll();
    status.textContent = 'Dados salvos neste dispositivo';
  }catch(e){
    deals = seedDeals(); contacts = seedContacts(); activity = seedActivity();
    status.textContent = 'Modo local (sem sincronização)';
  }
  renderAll();
}

async function persistAll(){
  try{
    await window.storage.set('hublink:deals', JSON.stringify(deals), false);
    await window.storage.set('hublink:contacts', JSON.stringify(contacts), false);
    await window.storage.set('hublink:activity', JSON.stringify(activity.slice(0,40)), false);
  }catch(e){}
}

function seedContacts(){
  return [
    { id:uid(), name:'Marina Souza', company:'Grupo Alfa', email:'marina@grupoalfa.com', phone:'(11) 98221-4400', status:'cliente' },
    { id:uid(), name:'Rafael Nogueira', company:'Fazenda Boa Vista', email:'rafael@fbvista.com', phone:'(35) 99110-2200', status:'prospect' },
    { id:uid(), name:'Juliana Prado', company:'Prado Distribuidora', email:'juliana@prado.com.br', phone:'(19) 98844-1120', status:'lead' },
  ];
}
function seedDeals(){
  const c = contacts.length ? contacts : seedContacts();
  const now = Date.now();
  return [
    { id:uid(), company:'Grupo Alfa — expansão', contactId:c[0].id, value:48000, stage:'negociacao', updatedAt:new Date(now-2*86400000).toISOString() },
    { id:uid(), company:'Fazenda Boa Vista — safra 2027', contactId:c[1].id, value:132000, stage:'proposta', updatedAt:new Date(now-5*86400000).toISOString() },
    { id:uid(), company:'Prado Distribuidora — piloto', contactId:c[2].id, value:15000, stage:'lead', updatedAt:new Date(now-1*86400000).toISOString() },
    { id:uid(), company:'Grupo Alfa — renovação', contactId:c[0].id, value:22000, stage:'ganho', updatedAt:new Date(now-9*86400000).toISOString() },
  ];
}
function seedActivity(){
  return [
    { id:uid(), text:'Negócio "Grupo Alfa — expansão" avançou para Negociação.', ts:new Date(Date.now()-2*86400000).toISOString(), type:'move' },
    { id:uid(), text:'Novo contato Juliana Prado adicionado.', ts:new Date(Date.now()-3*86400000).toISOString(), type:'contact' },
    { id:uid(), text:'Negócio "Grupo Alfa — renovação" marcado como ganho.', ts:new Date(Date.now()-9*86400000).toISOString(), type:'win' },
  ];
}
function logActivity(text, type){
  activity.unshift({ id:uid(), text, ts:new Date().toISOString(), type });
}

/* ---------- Navigation ---------- */
document.querySelectorAll('.nav-item').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.nav-item').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    ['dashboard','pipeline','contacts'].forEach(v=>{
      document.getElementById('view-'+v).style.display = (v===btn.dataset.view) ? '' : 'none';
    });
  });
});

/* ---------- Render: dashboard ---------- */
function renderDashboard(){
  const open = deals.filter(d=>d.stage!=='ganho' && d.stage!=='perdido');
  const won = deals.filter(d=>d.stage==='ganho');
  const openValue = open.reduce((s,d)=>s+Number(d.value||0),0);
  const wonValue = won.reduce((s,d)=>s+Number(d.value||0),0);
  const closedCount = won.length + deals.filter(d=>d.stage==='perdido').length;
  const winRate = closedCount ? Math.round((won.length/closedCount)*100) : 0;

  document.getElementById('metric-grid').innerHTML = `
    <div class="metric-card"><p class="label">Pipeline em aberto</p><p class="value mono">${fmtMoney(openValue)}</p><p class="sub flat">${open.length} negócios ativos</p></div>
    <div class="metric-card"><p class="label">Fechado (ganho)</p><p class="value mono">${fmtMoney(wonValue)}</p><p class="sub up">${won.length} negócios</p></div>
    <div class="metric-card"><p class="label">Taxa de conversão</p><p class="value">${winRate}%</p><p class="sub flat">sobre negócios encerrados</p></div>
    <div class="metric-card"><p class="label">Contatos</p><p class="value">${contacts.length}</p><p class="sub flat">${contacts.filter(c=>c.status==='cliente').length} clientes ativos</p></div>
  `;

  const maxVal = Math.max(1, ...STAGES.map(s=>deals.filter(d=>d.stage===s.id).reduce((a,d)=>a+Number(d.value||0),0)));
  document.getElementById('funnel-total').textContent = fmtMoney(deals.reduce((s,d)=>s+Number(d.value||0),0)) + ' no total';
  document.getElementById('funnel').innerHTML = STAGES.map(s=>{
    const v = deals.filter(d=>d.stage===s.id).reduce((a,d)=>a+Number(d.value||0),0);
    const pct = Math.round((v/maxVal)*100);
    return `<div class="funnel-row">
      <div class="funnel-label">${s.label}</div>
      <div class="funnel-track"><div class="funnel-fill" style="width:${pct}%; background:${s.color};"></div></div>
      <div class="funnel-value mono">${fmtMoney(v)}</div>
    </div>`;
  }).join('');

  const dotColor = { move:'#3454D1', contact:'#9498A6', win:'#1F9D55', lost:'#D64545' };
  document.getElementById('activity-list').innerHTML = activity.slice(0,7).map(a=>`
    <div class="activity-item">
      <div class="activity-dot" style="background:${dotColor[a.type]||'#9498A6'}"></div>
      <div><p>${a.text}</p><p class="t">${fmtDate(a.ts)}</p></div>
    </div>
  `).join('') || `<p style="font-size:12.5px; color:var(--ink-faint); padding:8px 0;">Sem atividade recente.</p>`;
}

/* ---------- Render: pipeline / kanban ---------- */
function renderPipeline(){
  const total = deals.reduce((s,d)=>s+Number(d.value||0),0);
  document.getElementById('pipeline-summary').innerHTML = STAGES.map(s=>{
    const items = deals.filter(d=>d.stage===s.id);
    const v = items.reduce((a,d)=>a+Number(d.value||0),0);
    return `<div class="chip"><span class="sw" style="background:${s.color}"></span>${s.label} <b>${items.length}</b> · <span class="mono">${fmtMoney(v)}</span></div>`;
  }).join('') + `<div class="chip" style="background:var(--accent-bg); border-color:transparent;"><b style="color:var(--accent-ink);">Total ${fmtMoney(total)}</b></div>`;

  const maxVal = Math.max(1, ...STAGES.map(s=>deals.filter(d=>d.stage===s.id).reduce((a,d)=>a+Number(d.value||0),0)));

  document.getElementById('board').innerHTML = STAGES.map(s=>{
    const items = deals.filter(d=>d.stage===s.id).sort((a,b)=>new Date(b.updatedAt)-new Date(a.updatedAt));
    const stageValue = items.reduce((a,d)=>a+Number(d.value||0),0);
    const loadPct = Math.round((stageValue/maxVal)*100);
    const cardsHtml = items.length ? items.map(d=>{
      const c = contacts.find(x=>x.id===d.contactId);
      const temp = temperature(d.updatedAt);
      return `<div class="card temp-${temp}" draggable="true" data-id="${d.id}" onclick="openDealModal('${d.id}')">
        <div class="card-top"><div class="card-co">${escapeHtml(d.company)}</div></div>
        <div class="card-contact">${c ? escapeHtml(c.name) : 'Sem contato vinculado'}</div>
        <div class="card-value mono">${fmtMoney(d.value)}</div>
        <div class="card-foot">
          <span class="badge ${temp}">${temp==='hot'?'Quente':temp==='warm'?'Morno':'Frio'}</span>
          <span class="card-date">${fmtDate(d.updatedAt)}</span>
        </div>
      </div>`;
    }).join('') : `<div class="empty-col">Nenhum negócio aqui.<br>Arraste um cartão ou crie um novo.</div>`;

    return `<div class="column" data-stage="${s.id}">
      <div class="col-head">
        <div class="col-head-top"><h4>${s.label}<span class="count">${items.length}</span></h4></div>
        <div class="col-load"><div class="col-load-fill" style="width:${loadPct}%; background:${s.color};"></div></div>
        <div class="col-total mono">${fmtMoney(stageValue)}</div>
      </div>
      <div class="cards" data-stage="${s.id}">${cardsHtml}</div>
    </div>`;
  }).join('');

  attachDnD();
}

function attachDnD(){
  document.querySelectorAll('.card').forEach(card=>{
    card.addEventListener('dragstart', e=>{
      card.classList.add('dragging');
      e.dataTransfer.setData('text/plain', card.dataset.id);
    });
    card.addEventListener('dragend', ()=> card.classList.remove('dragging'));
  });
  document.querySelectorAll('.column').forEach(col=>{
    col.addEventListener('dragover', e=>{ e.preventDefault(); col.classList.add('drag-over'); });
    col.addEventListener('dragleave', ()=> col.classList.remove('drag-over'));
    col.addEventListener('drop', e=>{
      e.preventDefault();
      col.classList.remove('drag-over');
      const id = e.dataTransfer.getData('text/plain');
      const newStage = col.dataset.stage;
      const deal = deals.find(d=>d.id===id);
      if(deal && deal.stage !== newStage){
        deal.stage = newStage;
        deal.updatedAt = new Date().toISOString();
        const stageLabel = STAGES.find(s=>s.id===newStage).label;
        logActivity(`Negócio "${deal.company}" movido para ${stageLabel}.`, newStage==='ganho'?'win':(newStage==='perdido'?'lost':'move'));
        persistAll();
        renderAll();
      }
    });
  });
}

/* ---------- Render: contacts ---------- */
function renderContacts(){
  const q = (document.getElementById('contact-search')?.value || '').toLowerCase();
  const filtered = contacts.filter(c =>
    c.name.toLowerCase().includes(q) || (c.company||'').toLowerCase().includes(q) || (c.email||'').toLowerCase().includes(q)
  );
  const tbody = document.getElementById('contacts-tbody');
  const emptyEl = document.getElementById('contacts-empty');

  if(!filtered.length){
    tbody.innerHTML = '';
    emptyEl.style.display = '';
    emptyEl.innerHTML = `<div class="empty-state"><h3>Nenhum contato encontrado</h3><p>Tente outro termo de busca ou adicione um novo contato.</p></div>`;
    return;
  }
  emptyEl.style.display = 'none';

  tbody.innerHTML = filtered.map(c=>{
    const dealCount = deals.filter(d=>d.contactId===c.id).length;
    return `<tr onclick="openContactModal('${c.id}')" style="cursor:pointer;">
      <td><div class="name-cell"><div class="avatar">${initials(c.name)}</div><div><div class="nm">${escapeHtml(c.name)}</div><div class="co">${escapeHtml(c.company||'')}</div></div></div></td>
      <td>${escapeHtml(c.email||'—')}</td>
      <td>${escapeHtml(c.phone||'—')}</td>
      <td><span class="status-pill ${c.status}">${c.status==='cliente'?'Cliente':c.status==='prospect'?'Prospect':'Lead'}</span></td>
      <td>${dealCount}</td>
    </tr>`;
  }).join('');
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

function renderAll(){ renderDashboard(); renderPipeline(); renderContacts(); }

/* ---------- Deal modal ---------- */
function openDealModal(id){
  const stageSel = document.getElementById('deal-stage');
  stageSel.innerHTML = STAGES.map(s=>`<option value="${s.id}">${s.label}</option>`).join('');
  const contactSel = document.getElementById('deal-contact');
  contactSel.innerHTML = `<option value="">Sem contato</option>` + contacts.map(c=>`<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');

  document.getElementById('err-deal-company').classList.remove('show');
  document.getElementById('err-deal-value').classList.remove('show');

  if(id){
    const d = deals.find(x=>x.id===id);
    document.getElementById('deal-modal-title').textContent = 'Editar negócio';
    document.getElementById('deal-id').value = d.id;
    document.getElementById('deal-company').value = d.company;
    document.getElementById('deal-contact').value = d.contactId || '';
    document.getElementById('deal-value').value = d.value;
    document.getElementById('deal-stage').value = d.stage;
    document.getElementById('deal-delete-btn').style.display = '';
  }else{
    document.getElementById('deal-modal-title').textContent = 'Novo negócio';
    document.getElementById('deal-id').value = '';
    document.getElementById('deal-company').value = '';
    document.getElementById('deal-contact').value = '';
    document.getElementById('deal-value').value = '';
    document.getElementById('deal-stage').value = 'lead';
    document.getElementById('deal-delete-btn').style.display = 'none';
  }
  document.getElementById('deal-overlay').classList.add('open');
}
function saveDeal(){
  const company = document.getElementById('deal-company').value.trim();
  const value = document.getElementById('deal-value').value;
  let valid = true;
  if(!company){ document.getElementById('err-deal-company').classList.add('show'); valid=false; }
  else document.getElementById('err-deal-company').classList.remove('show');
  if(value === '' || Number(value) < 0){ document.getElementById('err-deal-value').classList.add('show'); valid=false; }
  else document.getElementById('err-deal-value').classList.remove('show');
  if(!valid) return;

  const id = document.getElementById('deal-id').value;
  const contactId = document.getElementById('deal-contact').value;
  const stage = document.getElementById('deal-stage').value;

  if(id){
    const d = deals.find(x=>x.id===id);
    d.company = company; d.contactId = contactId; d.value = Number(value); d.stage = stage; d.updatedAt = new Date().toISOString();
    logActivity(`Negócio "${company}" atualizado.`, 'move');
  }else{
    deals.push({ id:uid(), company, contactId, value:Number(value), stage, updatedAt:new Date().toISOString() });
    logActivity(`Novo negócio "${company}" criado.`, 'move');
  }
  persistAll();
  closeModal('deal-overlay');
  renderAll();
}
function deleteDeal(){
  const id = document.getElementById('deal-id').value;
  const d = deals.find(x=>x.id===id);
  deals = deals.filter(x=>x.id!==id);
  if(d) logActivity(`Negócio "${d.company}" excluído.`, 'lost');
  persistAll();
  closeModal('deal-overlay');
  renderAll();
}

/* ---------- Contact modal ---------- */
function openContactModal(id){
  document.getElementById('err-contact-name').classList.remove('show');
  if(id){
    const c = contacts.find(x=>x.id===id);
    document.querySelector('#contact-overlay h2').textContent = 'Editar contato';
    document.getElementById('contact-id').value = c.id;
    document.getElementById('contact-name').value = c.name;
    document.getElementById('contact-company').value = c.company || '';
    document.getElementById('contact-email').value = c.email || '';
    document.getElementById('contact-phone').value = c.phone || '';
    document.getElementById('contact-status').value = c.status;
  }else{
    document.querySelector('#contact-overlay h2').textContent = 'Novo contato';
    document.getElementById('contact-id').value = '';
    document.getElementById('contact-name').value = '';
    document.getElementById('contact-company').value = '';
    document.getElementById('contact-email').value = '';
    document.getElementById('contact-phone').value = '';
    document.getElementById('contact-status').value = 'lead';
  }
  document.getElementById('contact-overlay').classList.add('open');
}
function saveContact(){
  const name = document.getElementById('contact-name').value.trim();
  if(!name){ document.getElementById('err-contact-name').classList.add('show'); return; }
  document.getElementById('err-contact-name').classList.remove('show');

  const id = document.getElementById('contact-id').value;
  const payload = {
    name,
    company: document.getElementById('contact-company').value.trim(),
    email: document.getElementById('contact-email').value.trim(),
    phone: document.getElementById('contact-phone').value.trim(),
    status: document.getElementById('contact-status').value,
  };
  if(id){
    Object.assign(contacts.find(x=>x.id===id), payload);
    logActivity(`Contato ${name} atualizado.`, 'contact');
  }else{
    contacts.push({ id:uid(), ...payload });
    logActivity(`Novo contato ${name} adicionado.`, 'contact');
  }
  persistAll();
  closeModal('contact-overlay');
  renderAll();
}

function closeModal(overlayId){ document.getElementById(overlayId).classList.remove('open'); }
document.querySelectorAll('.overlay').forEach(ov=>{
  ov.addEventListener('click', e=>{ if(e.target === ov) ov.classList.remove('open'); });
});

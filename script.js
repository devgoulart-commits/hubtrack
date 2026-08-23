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

// Simula uma chamada de autenticação (troque por fetch('/api/login', ...) no backend real)
function fakeLogin(email, password){
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if(password.length < 6){
        reject(new Error('E-mail ou senha inválidos.'));
      }else{
        resolve({ email });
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
    await fakeLogin(email, password);
    showAlert(`Bem-vindo de volta${remember ? ', sessão será mantida' : ''}. Redirecionando…`, 'ok');
    setTimeout(() => showToast('Login realizado com sucesso.'), 150);
  }catch(err){
    showAlert(err.message || 'Não foi possível entrar. Tente novamente.', 'error');
  }finally{
    setLoading(false);
  }
});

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
    await fakeLogin(DEMO_EMAIL, DEMO_PASSWORD);
    showAlert('Conta de demonstração conectada. Redirecionando…', 'ok');
    showToast('Login de demonstração realizado.');
  }catch(err){
    showAlert('Não foi possível carregar a demonstração. Tente novamente.', 'error');
  }finally{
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

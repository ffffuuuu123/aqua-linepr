// Впишите HTTPS-адрес обработчика заявок. Пока пусто — заявки НЕ отправляются.
const FORM_ENDPOINT = '';

const nav = document.getElementById('nav');
const burger = document.querySelector('.burger');
const toggle = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.addEventListener('click', () => toggle(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });

window.addEventListener('load', () => {
  if (!document.querySelector('.gallery img')) document.querySelector('.empty').hidden = false;
});

const form = document.getElementById('form');
const status = document.getElementById('status');
document.querySelectorAll('[data-service]').forEach(a => a.addEventListener('click', () => {
  if (!form.message.value) form.message.value = a.dataset.service + ': ';
}));

const rules = {
  name: v => v.length >= 2 ? '' : 'Введите имя (от 2 букв)',
  phone: v => /^[\d\s()+-]+$/.test(v) && /^[78]?\d{10}$/.test(v.replace(/\D/g, '')) ? '' : 'Введите номер, например +7 900 000-00-00',
  message: v => v.length >= 10 ? '' : 'Опишите проблему (от 10 символов)'
};

form.addEventListener('submit', async e => {
  e.preventDefault();
  const data = {};
  let firstBad;
  for (const [key, check] of Object.entries(rules)) {
    const field = form.elements[key];
    data[key] = field.value.trim();
    const error = check(data[key]);
    field.setAttribute('aria-invalid', Boolean(error));
    field.parentElement.querySelector('small').textContent = error;
    if (error) firstBad ||= field;
  }
  if (firstBad) { status.textContent = ''; firstBad.focus(); return; }
  const fallback = 'Позвоните по номеру +7 989 242-61-09 или напишите в MAX.';
  if (!FORM_ENDPOINT) { status.textContent = 'Заявка не отправлена: приём заявок через сайт пока не подключён. ' + fallback; return; }
  const button = form.querySelector('button');
  button.disabled = true;
  status.textContent = 'Отправляем…';
  try {
    const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    status.textContent = 'Заявка отправлена.';
  } catch {
    status.textContent = 'Заявка не отправлена. ' + fallback;
  } finally {
    button.disabled = false;
  }
});

// Стояк слева показывает, сколько страницы прочитано
const riser = document.querySelector('.riser');
const fill = () => riser.style.setProperty('--p', Math.min(1, scrollY / (document.documentElement.scrollHeight - innerHeight || 1)));
addEventListener('scroll', fill, { passive: true });
fill();

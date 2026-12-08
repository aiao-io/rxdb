const element = id => document.getElementById(id);
const login = element('login');
const panel = element('panel');
const message = element('message');
const tokenInput = element('token');
const config = element('config');
const pairing = element('pairing');
const code = element('code');
const issue = element('issue');
const revoke = element('revoke');
let token = '';
let expiry;
let locked = false;

async function api(path, method = 'GET', body) {
  const response = await fetch(`/api/${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!response.ok) {
    if (response.status === 401) logout();
    const { error } = await response.json().catch(() => ({}));
    throw new Error(error ?? `请求失败（${response.status}）`);
  }
  return response.status === 204 ? undefined : response.json();
}

function render(status) {
  const ready = status.phase === 'ready';
  element('status').textContent =
    ready ? '已就绪'
    : status.phase === 'error' ? '启动失败'
    : '等待模型凭据';
  element('details').textContent = status.endpoint ?? status.problem ?? '请在服务环境中配置模型凭据，然后重启服务。';
  element('credential').textContent = status.modelConfigured ? '模型凭据已配置' : '模型凭据未就绪';
  config.reset();
  for (const [key, value] of Object.entries(status.config)) config.elements.namedItem(key).value = value;
  element('pending').hidden = !status.restartRequired;
  issue.disabled = !ready || status.restartRequired;
  revoke.disabled = !ready;
}

function clearPairing() {
  clearTimeout(expiry);
  code.textContent = '';
  pairing.hidden = true;
}

function logout() {
  token = '';
  config.reset();
  clearPairing();
  panel.hidden = true;
  login.hidden = false;
  tokenInput.focus();
}

async function run(button, action) {
  if (locked) return;
  locked = true;
  button.disabled = true;
  element('logout').disabled = true;
  message.textContent = '';
  try {
    await action();
  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = false;
    element('logout').disabled = false;
    locked = false;
  }
}

login.addEventListener('submit', event => {
  event.preventDefault();
  if (locked) return;
  token = tokenInput.value.trim();
  tokenInput.value = '';
  void run(event.submitter, async () => {
    render(await api('status'));
    login.hidden = true;
    panel.hidden = false;
    element('origin').focus();
  });
});
config.addEventListener('submit', event => {
  event.preventDefault();
  void run(event.submitter, async () => {
    await api('config', 'PUT', Object.fromEntries(new FormData(config)));
    render(await api('status'));
    message.textContent = '配置已保存。';
  });
});
issue.addEventListener(
  'click',
  () =>
    void run(issue, async () => {
      const result = await api('pairing', 'POST');
      clearPairing();
      code.textContent = result.code;
      pairing.hidden = false;
      element('pairing-expiry').textContent =
        result.expiresIn === null ? '可重复使用，直到撤销' : `有效期 ${result.expiresIn} 秒，仅可使用一次`;
      expiry = setTimeout(clearPairing, (result.expiresIn ?? 60) * 1000);
    })
);
revoke.addEventListener(
  'click',
  () =>
    void run(revoke, async () => {
      await api('pairing', 'DELETE');
      clearPairing();
      message.textContent = '已撤销配对和连接。';
    })
);
element('logout').addEventListener('click', logout);

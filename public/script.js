const listEl = document.getElementById('topic-list');
const detailsEl = document.getElementById('details');
const messagesEl = document.getElementById('messages');

function showMessage(msg, isError = false) {
  const time = new Date().toLocaleTimeString();
  messagesEl.textContent = `[${time}] ${msg}\n` + messagesEl.textContent;
  if (isError) console.error(msg);
}

async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts
  });
  if (!res.ok) {
    let err = 'Erro';
    try {
      const data = await res.json();
      err = data.error || JSON.stringify(data);
    } catch {}
    throw new Error(`${res.status}: ${err}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

async function loadList() {
  try {
    const items = await api('/api/topics');
    listEl.innerHTML = '';
    items.forEach((it) => {
      const li = document.createElement('li');
      li.textContent = `${it.titulo}`;
      li.dataset.id = it.id;
      li.style.cursor = 'pointer';
      li.onclick = () => selectItem(it.id);
      listEl.appendChild(li);
    });
    showMessage('Lista carregada.');
  } catch (e) {
    showMessage(`Falha ao carregar lista: ${e.message}`, true);
  }
}

async function selectItem(id) {
  try {
    const item = await api(`/api/topics/${id}`);
    detailsEl.innerHTML = `
      <p><strong>ID:</strong> ${item.id}</p>
      <p><strong>Título:</strong> ${item.titulo}</p>
      <p><strong>Conteúdo:</strong><br>${escapeHtml(item.conteudo)}</p>
      <p><strong>Fontes:</strong> ${(item.fontes || []).join(', ') || '—'}</p>
    `;
    document.querySelector('#form-put [name="id"]').value = item.id;
    document.querySelector('#form-patch [name="id"]').value = item.id;
    document.querySelector('#form-delete [name="id"]').value = item.id;
  } catch (e) {
    showMessage(`Falha ao carregar item: ${e.message}`, true);
  }
}

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

// Eventos
document.getElementById('reload').addEventListener('click', loadList);

document.getElementById('form-create').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const body = {
    titulo: fd.get('titulo'),
    conteudo: fd.get('conteudo'),
    fontes: fd.get('fontes') ? String(fd.get('fontes')).split(',').map(s => s.trim()) : []
  };
  try {
    const created = await api('/api/topics', { method: 'POST', body: JSON.stringify(body) });
    showMessage(`Criado: ${created.id}`);
    e.target.reset();
    await loadList();
    await selectItem(created.id);
  } catch (e2) {
    showMessage(`Falha no POST: ${e2.message}`, true);
  }
});

document.getElementById('form-put').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const id = fd.get('id');
  const body = {
    titulo: fd.get('titulo'),
    conteudo: fd.get('conteudo'),
    fontes: fd.get('fontes') ? String(fd.get('fontes')).split(',').map(s => s.trim()) : []
  };
  try {
    const updated = await api(`/api/topics/${id}`, { method: 'PUT', body: JSON.stringify(body) });
    showMessage(`Atualizado (PUT): ${updated.id}`);
    await loadList();
    await selectItem(updated.id);
  } catch (e2) {
    showMessage(`Falha no PUT: ${e2.message}`, true);
  }
});

document.getElementById('form-patch').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const id = fd.get('id');
  const body = {};
  if (fd.get('titulo')) body.titulo = fd.get('titulo');
  if (fd.get('conteudo')) body.conteudo = fd.get('conteudo');
  if (fd.get('fontes')) body.fontes = String(fd.get('fontes')).split(',').map(s => s.trim());
  try {
    const updated = await api(`/api/topics/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
    showMessage(`Atualizado (PATCH): ${updated.id}`);
    await loadList();
    await selectItem(updated.id);
  } catch (e2) {
    showMessage(`Falha no PATCH: ${e2.message}`, true);
  }
});

document.getElementById('form-delete').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const id = fd.get('id');
  try {
    await api(`/api/topics/${id}`, { method: 'DELETE' });
    showMessage(`Excluído: ${id}`);
    detailsEl.innerHTML = '<p>Nenhum item selecionado.</p>';
    await loadList();
  } catch (e2) {
    showMessage(`Falha no DELETE: ${e2.message}`, true);
  }
});

// Inicialização
loadList();

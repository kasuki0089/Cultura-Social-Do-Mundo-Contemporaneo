const express = require('express');
const cors = require('cors');
const fs = require('fs');
const fsp = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helpers de persistência
async function ensureDb() {
  try {
    await fsp.mkdir(DATA_DIR, { recursive: true });
    await fsp.access(DB_FILE, fs.constants.F_OK);
  } catch {
    const seed = [
      {
        id: uuidv4(),
        titulo: 'Cultura',
        conteudo:
          'Conjunto de práticas, valores, símbolos, conhecimentos e expressões que caracterizam grupos sociais ao longo do tempo.',
        fontes: ['UNESCO', 'Antropologia Cultural']
      },
      {
        id: uuidv4(),
        titulo: 'Darwinismo Social (críticas)',
        conteudo:
          'Uso indevido de ideias evolutivas para justificar hierarquias sociais. É amplamente refutado e criticado por cientistas e historiadores.',
        fontes: ['História da Ciência', 'Sociologia Crítica']
      }
    ];
    await fsp.writeFile(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
  }
}

async function readAll() {
  await ensureDb();
  const raw = await fsp.readFile(DB_FILE, 'utf8');
  return JSON.parse(raw || '[]');
}

async function writeAll(data) {
  await fsp.writeFile(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// Rotas API
app.get('/api/topics', async (req, res) => {
  try {
    const data = await readAll();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao ler dados.' });
  }
});

app.get('/api/topics/:id', async (req, res) => {
  try {
    const data = await readAll();
    const item = data.find((t) => t.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Registro não encontrado.' });
    res.json(item);
  } catch {
    res.status(500).json({ error: 'Erro ao ler dados.' });
  }
});

app.post('/api/topics', async (req, res) => {
  try {
    const { titulo, conteudo, fontes } = req.body || {};
    if (!titulo || !conteudo) {
      return res.status(400).json({ error: 'Campos obrigatórios: titulo, conteudo.' });
    }
    const data = await readAll();
    const novo = {
      id: uuidv4(),
      titulo: String(titulo),
      conteudo: String(conteudo),
      fontes: Array.isArray(fontes)
        ? fontes.map(String)
        : typeof fontes === 'string' && fontes.trim()
        ? fontes.split(',').map((s) => s.trim())
        : []
    };
    data.push(novo);
    await writeAll(data);
    res.status(201).json(novo);
  } catch {
    res.status(500).json({ error: 'Erro ao criar registro.' });
  }
});

app.put('/api/topics/:id', async (req, res) => {
  try {
    const { titulo, conteudo, fontes } = req.body || {};
    if (!titulo || !conteudo) {
      return res.status(400).json({ error: 'PUT exige titulo e conteudo.' });
    }
    const data = await readAll();
    const idx = data.findIndex((t) => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Registro não encontrado.' });

    data[idx] = {
      id: data[idx].id,
      titulo: String(titulo),
      conteudo: String(conteudo),
      fontes: Array.isArray(fontes)
        ? fontes.map(String)
        : typeof fontes === 'string' && fontes.trim()
        ? fontes.split(',').map((s) => s.trim())
        : []
    };
    await writeAll(data);
    res.json(data[idx]);
  } catch {
    res.status(500).json({ error: 'Erro ao atualizar (PUT).' });
  }
});

app.patch('/api/topics/:id', async (req, res) => {
  try {
    const { titulo, conteudo, fontes } = req.body || {};
    if (titulo === undefined && conteudo === undefined && fontes === undefined) {
      return res.status(400).json({ error: 'Forneça ao menos um campo para PATCH.' });
    }
    const data = await readAll();
    const idx = data.findIndex((t) => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Registro não encontrado.' });

    if (titulo !== undefined) data[idx].titulo = String(titulo);
    if (conteudo !== undefined) data[idx].conteudo = String(conteudo);
    if (fontes !== undefined) {
      data[idx].fontes = Array.isArray(fontes)
        ? fontes.map(String)
        : typeof fontes === 'string' && fontes.trim()
        ? fontes.split(',').map((s) => s.trim())
        : [];
    }
    await writeAll(data);
    res.json(data[idx]);
  } catch {
    res.status(500).json({ error: 'Erro ao atualizar (PATCH).' });
  }
});

app.delete('/api/topics/:id', async (req, res) => {
  try {
    const data = await readAll();
    const idx = data.findIndex((t) => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Registro não encontrado.' });
    data.splice(idx, 1);
    await writeAll(data);
    res.status(204).end();
  } catch {
    res.status(500).json({ error: 'Erro ao excluir.' });
  }
});

// Página
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});

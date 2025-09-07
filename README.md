# Cultura e Darwinismo Social — API + Página

Projeto simples para demonstrar métodos HTTP (GET, POST, PUT, PATCH, DELETE) com Node.js/Express e uma página HTML que consome a API.

## Requisitos
- Node.js 18+ (recomendado)
- npm

## Como rodar
```bash
npm install
npm run start
# abra http://localhost:3000
```

Ao iniciar, o servidor cria `data/db.json` com dois registros iniciais (Cultura e Darwinismo Social), caso o arquivo não exista.

## Rotas da API

- `GET /api/topics` — lista todos
- `GET /api/topics/:id` — retorna 1 registro
- `POST /api/topics` — cria (campos obrigatórios: `titulo`, `conteudo`)
- `PUT /api/topics/:id` — substitui completamente (exige `titulo` e `conteudo`)
- `PATCH /api/topics/:id` — atualiza parcialmente (qualquer subset)
- `DELETE /api/topics/:id` — remove

### Exemplos via cURL

```bash
# GET
curl http://localhost:3000/api/topics

# GET por id
curl http://localhost:3000/api/topics/<ID>

# POST
curl -X POST http://localhost:3000/api/topics \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Etnocentrismo","conteudo":"Conceito crítico em estudos culturais.","fontes":["UNESCO"]}'

# PUT (substitui)
curl -X PUT http://localhost:3000/api/topics/<ID> \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Novo título","conteudo":"Texto completo","fontes":["Fonte 1","Fonte 2"]}'

# PATCH (parcial)
curl -X PATCH http://localhost:3000/api/topics/<ID> \
  -H "Content-Type: application/json" \
  -d '{"conteudo":"Atualização parcial"}'

# DELETE
curl -X DELETE http://localhost:3000/api/topics/<ID>
```

## Estrutura

```
├─ public/            # Página web
│  ├─ index.html
│  ├─ script.js
│  └─ style.css
├─ data/
│  └─ db.json         # "banco" JSON simples
├─ server.js          # API Express
├─ package.json
└─ README.md
```

## Observações
- Este projeto é educativo. As descrições de "Darwinismo Social" enfatizam seu uso indevido e as críticas científicas.
- Para manter simples, os dados persistem em um arquivo JSON; em produção, use um banco de dados de verdade.

## Subir no GitHub
1. Crie um repositório no GitHub.
2. Execute:
   ```bash
git init
git add .
git commit -m "SWII 3A: Cultura e Darwinismo Social - API e página"
git branch -M main
git remote add origin https://github.com/<seu-usuario>/<repo>.git
git push -u origin main
   ```
3. Envie o link do repositório.
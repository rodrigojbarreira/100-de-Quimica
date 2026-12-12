# Notas para o Claude Code

Projeto: **100% de Química**, jogo de festa para duplas (TV + telemóveis), em português de Portugal.
Lê o `README.md` para a visão geral e a lista do que falta.

## Regras do projeto

- Todo o texto visível ao utilizador está em **português de Portugal** (telemóvel, equipa, ecrã, anfitrião…).
- O jogo serve para **qualquer tipo de dupla**; nunca assumir que são casais.
- Sem dependências externas no servidor (só módulos nativos do Node 18+). Se for mesmo preciso
  acrescentar uma, justificar no README.
- O tema visual é independente da lógica: cores e decoração só em `public/themes/<tema>/`.
  Os estilos usam variáveis CSS (`--bg`, `--accent`, `--accent-2`, …).
- Cada minijogo = `server/games/<id>.js` + `public/js/games/<id>.js`. Não meter lógica de um jogo em `room.js`.
- O servidor é a fonte de verdade: os ecrãs recebem o estado completo ("absolute state") por SSE
  e cada vista tem uma `key`; o cliente só recria o ecrã quando a `key` muda (ver `Q.Slot` em `core.js`).
- Valores vindos de jogadores são sempre inseridos com `textContent` (o `Q.h()` já faz isso). Nunca `innerHTML` com dados.

## Comandos

- `npm start`: arranca em http://localhost:3000
- `npm test`: simula um jogo completo com 3 equipas robô; tem de terminar com ✅.

## Arquitetura rápida

- `server/room.js`: fases `lobby → game (intro + jogo) → standings → … → final`; desempate automático.
- `ctx` dado a cada minijogo: `teams`, `points(k)`, `award`, `setTimer`, `finish`, `pick(banco, n)`, `drawing`, `lockDrawing`.
- Desenhos: traços normalizados (0–1), enviados por `action: draw`; a TV recebe eventos `draw` em direto
  e vai buscar desenhos terminados a `GET /api/rooms/:code/drawing/:did`.

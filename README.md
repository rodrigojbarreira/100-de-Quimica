# 100% de Química

O jogo de festa para duplas, com a TV como palco e os telemóveis como comando.
Funciona com qualquer tipo de dupla: amigos, irmãos, namorados, colegas ou família.

## O que já está feito (versão 1)

- Salas com código de 4 letras e QR Code para entrar.
- Ecrã da TV, telemóvel de cada equipa e comando do anfitrião no telemóvel.
- Ligação em tempo real, com temporizadores sincronizados e reconexão automática.
  Se um telemóvel adormecer ou a página recarregar, a equipa volta ao ponto onde estava.
- Três modos: jogo rápido (cerca de 15 min), jogo completo (cerca de 45 a 60 min) e personalizado
  (o anfitrião escolhe os jogos, a ordem, o número de perguntas e os tempos). Também há uma opção para baralhar a ordem.
- Minijogos:
  - 🧠 **Conhecimento geral**: escolha múltipla, verdadeiro ou falso, resposta escrita, com bónus de rapidez
    e três níveis de dificuldade (perguntas extra em `server/perguntas.js`).
  - 💞 **Quanto conheces a tua dupla?**: um responde em segredo, o outro adivinha.
  - 🎯 **Em sintonia**: os dois respondem sem se verem; respostas iguais ou parecidas dão pontos.
  - 🎭 **Mímica**: todas as equipas ao mesmo tempo, contra o relógio, trocando de papéis.
  - 🎨 **Desenha e adivinha**: desenho no ecrã tátil, palavra secreta, tentativas validadas automaticamente,
    desenhos em direto na TV.
  - 📞 **Telefone estragado**: frases e desenhos passam de equipa em equipa; a TV revela as correntes
    e no fim há votação do melhor desenho (não se pode votar no próprio).
  - 🤐 **Palavra proibida**: descrever a palavra sem dizer as palavras proibidas; dizer uma tira pontos.
  - 🔤 **Desafio de categorias**: letra sorteada e várias categorias; bónus para respostas que mais
    ninguém deu; botão STOP que deixa as outras equipas com 10 segundos; o anfitrião pode corrigir.
  - 🙈 **Desenho às cegas**: quem desenha não vê o desenho; o colega adivinha a olhar para a TV.
  - ⚔️ **Batalha de desenhos**: todas as equipas desenham o mesmo tema e votam no melhor (mínimo 2 equipas).
  - 📐 **Mestre e construtor**: o mestre descreve uma figura que só aparece na TV e o construtor desenha-a
    de costas; a semelhança (forma e posição) é calculada automaticamente.
  - ⚖️ **Desempate** automático se houver empate no 1.º lugar.
- Pontuação central e editável pelo anfitrião, ajuste manual de pontos, correção de respostas escritas,
  classificação entre jogos, pódio final e gráfico da evolução.
- Pausar, avançar, saltar jogo, terminar, retirar equipas.
- Modo **só com telemóveis**: sem TV nem computador, cada telemóvel tem um botão 📺 Ecrã
  e o anfitrião controla o jogo no próprio telemóvel enquanto joga.
- Tema de Natal (com neve, grinalda e sons de sino) e tema neutro. O tema é independente dos jogos.
- App instalável no telemóvel (quando está alojada em HTTPS).

## Como jogar em casa (no portátil)

1. Instala o [Node.js](https://nodejs.org) (versão 18 ou mais recente).
2. Abre um terminal nesta pasta e escreve:

   ```
   npm start
   ```

3. No portátil ligado à TV, abre `http://localhost:3000` e carrega em **Criar jogo na TV**.
4. Os telemóveis têm de estar **no mesmo Wi-Fi** e leem o QR Code que aparece no ecrã.
   O endereço da rede de casa (algo como `http://192.168.1.20:3000`) também aparece no terminal.

Se os telemóveis não conseguirem abrir o endereço, a firewall do computador pode estar a bloquear
a porta 3000. No Windows, aceita o aviso "Permitir acesso" do Node.js quando aparecer.

Não é preciso instalar mais nada: o projeto não tem dependências.

### Atalhos do anfitrião na TV

| Tecla | Ação |
|---|---|
| Espaço, Enter ou → | Avançar |
| P | Pausar ou retomar |
| F | Ecrã inteiro |
| M | Ligar ou desligar o som |

O botão **Comando** mostra um QR Code para controlar o jogo a partir do telemóvel do anfitrião.

## Jogar só com telemóveis (sem TV nem computador)

1. Um telemóvel abre o site e escolhe **Jogar só com telemóveis**. Escreve o nome da equipa
   e fica como anfitrião (e também joga).
2. As outras equipas leem o QR Code que aparece nesse telemóvel ou escrevem o código da sala.
3. Em baixo há dois botões:
   - **📺 Ecrã**: mostra o que a TV mostraria (pergunta, desenhos das outras equipas, revelações,
     classificação). Abre-se sozinho na classificação e no fim.
   - **👑 Comando** (só no telemóvel do anfitrião): escolher os jogos, começar, avançar, pausar…
4. O **Desenho às cegas** e o **Mestre e construtor** precisam de um ecrã partilhado e são saltados
   neste modo.

Também se pode ligar ou desligar "Sem TV" nas definições de qualquer sala.

Sem computador, o servidor tem de estar online (ver a secção seguinte). Em casa, com o portátil
ligado mas sem TV, também funciona: basta o portátil correr o `npm start`.

## Pôr online (para não depender do portátil)

O servidor é um único programa Node.js, por isso funciona em qualquer alojamento que corra Node,
como o Render, o Railway ou o Fly.io. O projeto já traz o ficheiro `render.yaml` para o Render.

### Passo a passo com o Render (gratuito)

1. **GitHub** (guarda o código):
   1. Cria uma conta em [github.com](https://github.com) (se ainda não tiveres).
   2. Carrega em **New repository**, dá-lhe um nome (ex.: `100-de-quimica`) e escolhe **Private**.
   3. Na página do repositório vazio, carrega em **uploading an existing file**.
   4. Arrasta para lá **o conteúdo** desta pasta (as pastas `server`, `public`, `test` e os ficheiros
      `package.json`, `render.yaml`, `README.md`, …) e carrega em **Commit changes**.
2. **Render** (põe o jogo a correr):
   1. Cria uma conta em [render.com](https://render.com), de preferência com **Sign in with GitHub**.
   2. Carrega em **New** → **Blueprint** e escolhe o repositório `100-de-quimica`.
      (Se o Render pedir, autoriza-o a ver esse repositório.)
   3. Carrega em **Apply**. Ao fim de um ou dois minutos o serviço fica **Live**.
3. Abre o endereço que o Render mostra (algo como `https://100-de-quimica.onrender.com`).
   É esse o endereço que todos usam. Podem guardá-lo como app no telemóvel.

Para atualizar o jogo depois de mudanças: volta a carregar os ficheiros alterados no GitHub
(**Add file** → **Upload files**). O Render atualiza sozinho.

Notas importantes:

- As salas vivem na memória do servidor. Usa **uma só instância** e não reinicies o serviço a meio de um jogo.
- Em planos gratuitos, o serviço costuma adormecer quando não é usado e demora um pouco a acordar.
  Abre o site uns minutos antes de começarem.
- Com HTTPS, os telemóveis podem **instalar a app**: no Android aparece o botão "Instalar a app";
  no iPhone é Partilhar → Adicionar ao ecrã principal.
- Se o endereço público não for detetado corretamente, define a variável `PUBLIC_URL`
  (ex.: `https://o-meu-jogo.onrender.com`).

## Testes

```
npm test
```

Simula um jogo completo com 3 equipas robô, passando por todos os minijogos, pausa,
empate e desempate (demora cerca de 1 a 2 minutos).

## Organização do código

```
server/
  index.js          servidor HTTP, ligação em tempo real (Server-Sent Events), QR Code
  room.js           salas, equipas, fases do jogo, temporizadores, pontuação, desenhos
  content.js        perguntas, palavras e frases (português de Portugal)
  games/            um ficheiro por minijogo (lógica e regras)
  vendor/qrcode/    gerador de QR Code (licença MIT)
public/
  index.html        página inicial
  tv.html           ecrã da TV e comando do anfitrião
  play.html         telemóvel das equipas
  js/core.js        rede, reconexão, temporizadores, ajudas de interface
  js/draw.js        desenho tátil e desenhos em direto
  js/sound.js       efeitos sonoros sintetizados
  js/tv.js, host.js, phone.js
  js/games/         um ficheiro por minijogo (o que a TV e o telemóvel mostram)
  themes/<tema>/    cores, fundos, decoração e sons de cada tema
  css/              estilos base, TV, telemóvel e minijogos
test/simulate.js    simulação automática de um jogo completo
```

### Acrescentar perguntas ou palavras

Edita `server/content.js`. Cada entrada precisa de um `id` único.

### Acrescentar um minijogo

1. Cria `server/games/<id>.js` com `start`, `screen`, `team`, `onTeam` e `onHost`
   (ver a explicação no topo de `server/games/index.js`). É carregado automaticamente.
2. Cria `public/js/games/<id>.js` com `Q.register('<id>', { tv, phone })`
   e acrescenta o `<script>` em `tv.html` e `play.html`.

### Acrescentar um tema

Cria `public/themes/<id>/theme.css` (as variáveis de cor) e `theme.js` (`Q.registerTheme`),
e acrescenta-o à lista `THEMES` em `public/js/host.js`.

## Próximos passos sugeridos

Do documento original ainda faltam: Desafios surpresa, Cartas surpresa, Desafios de recuperação
para as equipas em último lugar, Grande final de desenho e Modo torneio.
Estes já não são minijogos isolados: mexem no fluxo do jogo (`server/room.js`).

## Licenças

- Tipos de letra Anton e DM Sans: SIL Open Font License (ficheiros em `public/fonts`).
- Gerador de QR Code de Kazuhiko Arase: licença MIT.

/*
 * 📼 NOSTALGIA: as músicas do jogo.
 *
 * Como funciona: a música toca, pára no segundo "para" e cada equipa escreve a frase seguinte.
 * Depois o vídeo continua e ouve-se a resposta. Cada equipa diz, no telemóvel, se as outras acertaram.
 *
 * Como preencher cada música:
 *   video:   o código do vídeo do YouTube (o que vem depois de "watch?v=" no link).
 *   para:    o segundo em que o vídeo PÁRA. A frase a seguir é a que as equipas têm de escrever.
 *            Ex.: se o vídeo deve parar ao minuto 0:18, escreve 18. Se for 1:05, escreve 65.
 *   inicio:  (opcional) o segundo em que o vídeo começa. Se não puseres, começa 15 segundos antes de "para".
 *   revela:  (opcional) quantos segundos o vídeo toca depois de parar, para mostrar a resposta. Por defeito 8.
 *   frase:   (opcional) a frase certa, escrita por ti. Com ela o jogo corrige as respostas sozinho e ninguém vota.
 *            Ex.: frase: 'aqui escreves a frase que vem a seguir'
 *
 * Uma música só entra no jogo quando tem "para" preenchido (maior que 0).
 * Se não estiver preenchida, a roleta mostra-a na mesma, mas nunca a escolhe.
 */
module.exports = [
  { nome: 'Phineas e Ferb', video: 'jhke8YB7Fk0', para: 20 },
  // este vídeo tem a versão de Portugal e a do Brasil: "inicio" e "para" têm de ficar dentro da parte de Portugal
  { nome: 'Bob Esponja', video: 'duBIdw5S2kI', inicio: 0, para: 20 },
  { nome: 'Violetta', video: 'jzplM90hk2o', inicio: 20, para: 35 },
  { nome: 'Hannah Montana', video: 'TGhVHTe9eg0', para: 20 },
  { nome: 'Os Padrinhos Mágicos', video: 'uPI_niLu7TQ', para: 20 },
  { nome: 'Ruca', video: 'ttuxqk3hSYU', para: 20 },
  { nome: 'Bob, o Construtor', video: 'hnRDSJnO5mw', para: 20 },
  { nome: 'Noddy', video: 'zjc8Iq2JuEY', para: 20 },
  { nome: 'Power Rangers', video: 'W9xnTkoIyfc', para: 20 },
  { nome: 'Doraemon', video: 'syEVrWHJfPU', para: 20 },
  { nome: 'Dragon Ball Z', video: 'TGhM8EcNe0Y', para: 20 },
];

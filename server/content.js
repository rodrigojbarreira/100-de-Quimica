'use strict';
/**
 * Banco de conteúdos do 100% de Química (português de Portugal).
 * Para acrescentar perguntas ou palavras basta adicionar entradas às listas.
 * Cada entrada precisa de um "id" único dentro da sua lista.
 *
 * Quiz: type 'mc' (escolha múltipla, answer = índice), 'vf' (answer = 0 verdadeiro / 1 falso),
 *       'txt' (resposta escrita, answer = lista de respostas aceites).
 * diff: 1 fácil, 2 média, 3 difícil.
 */

const quiz = [
  // História
  { id: 'h1', cat: 'História', diff: 1, type: 'mc', q: 'Em que ano foi implantada a República em Portugal?', options: ['1908', '1910', '1926', '1974'], answer: 1 },
  { id: 'h2', cat: 'História', diff: 1, type: 'mc', q: 'Quem foi o primeiro rei de Portugal?', options: ['D. Dinis', 'D. Afonso Henriques', 'D. Manuel I', 'D. João I'], answer: 1 },
  { id: 'h3', cat: 'História', diff: 1, type: 'vf', q: 'A Revolução dos Cravos aconteceu a 25 de abril de 1974.', answer: 0 },
  { id: 'h4', cat: 'História', diff: 2, type: 'mc', q: 'Em que ano caiu o Muro de Berlim?', options: ['1985', '1989', '1991', '1993'], answer: 1 },
  { id: 'h5', cat: 'História', diff: 1, type: 'txt', q: 'Que navegador português chegou à Índia por mar em 1498?', answer: ['Vasco da Gama', 'Vasco Gama'] },
  { id: 'h6', cat: 'História', diff: 2, type: 'mc', q: 'Que civilização construiu Machu Picchu?', options: ['Maias', 'Astecas', 'Incas', 'Olmecas'], answer: 2 },
  { id: 'h7', cat: 'História', diff: 2, type: 'vf', q: 'Napoleão Bonaparte nasceu na Córsega.', answer: 0 },
  { id: 'h8', cat: 'História', diff: 1, type: 'mc', q: 'Em que ano terminou a Segunda Guerra Mundial?', options: ['1939', '1942', '1945', '1950'], answer: 2 },
  { id: 'h9', cat: 'História', diff: 2, type: 'mc', q: 'Em que século aconteceu o grande terramoto de Lisboa?', options: ['XVI', 'XVII', 'XVIII', 'XIX'], answer: 2 },
  { id: 'h10', cat: 'História', diff: 2, type: 'mc', q: 'Quem foi o primeiro homem a pisar a Lua?', options: ['Buzz Aldrin', 'Yuri Gagarin', 'Neil Armstrong', 'Michael Collins'], answer: 2 },

  // Geografia
  { id: 'g1', cat: 'Geografia', diff: 2, type: 'txt', q: 'Qual é a capital da Austrália?', answer: ['Camberra', 'Canberra'] },
  { id: 'g2', cat: 'Geografia', diff: 1, type: 'mc', q: 'Qual é o maior oceano do mundo?', options: ['Atlântico', 'Índico', 'Pacífico', 'Ártico'], answer: 2 },
  { id: 'g3', cat: 'Geografia', diff: 2, type: 'mc', q: 'Quantos distritos tem Portugal continental?', options: ['16', '18', '20', '22'], answer: 1 },
  { id: 'g4', cat: 'Geografia', diff: 1, type: 'vf', q: 'O Evereste é a montanha mais alta do mundo acima do nível do mar.', answer: 0 },
  { id: 'g5', cat: 'Geografia', diff: 1, type: 'mc', q: 'Em que continente fica o Egito?', options: ['Ásia', 'África', 'Europa', 'Oceânia'], answer: 1 },
  { id: 'g6', cat: 'Geografia', diff: 2, type: 'txt', q: 'Qual é o ponto mais alto de Portugal?', answer: ['Pico', 'Montanha do Pico', 'Monte Pico', 'Ilha do Pico'] },
  { id: 'g7', cat: 'Geografia', diff: 2, type: 'mc', q: 'Qual é o país mais populoso do mundo?', options: ['China', 'Índia', 'Estados Unidos', 'Indonésia'], answer: 1 },
  { id: 'g8', cat: 'Geografia', diff: 2, type: 'mc', q: 'Qual é a capital do Canadá?', options: ['Toronto', 'Vancouver', 'Otava', 'Montreal'], answer: 2 },
  { id: 'g9', cat: 'Geografia', diff: 2, type: 'vf', q: 'O Brasil faz fronteira com todos os países da América do Sul.', answer: 1 },
  { id: 'g10', cat: 'Geografia', diff: 1, type: 'txt', q: 'Que país tem a forma de uma bota?', answer: ['Itália'] },
  { id: 'g11', cat: 'Geografia', diff: 1, type: 'mc', q: 'Quantas ilhas tem o arquipélago dos Açores?', options: ['7', '9', '10', '12'], answer: 1 },
  { id: 'g12', cat: 'Geografia', diff: 2, type: 'txt', q: 'Qual é a capital da Noruega?', answer: ['Oslo'] },

  // Ciência
  { id: 'c1', cat: 'Ciência', diff: 1, type: 'mc', q: 'Qual é o símbolo químico do ouro?', options: ['Ag', 'Au', 'Or', 'Go'], answer: 1 },
  { id: 'c2', cat: 'Ciência', diff: 1, type: 'mc', q: 'Qual é o planeta mais próximo do Sol?', options: ['Vénus', 'Marte', 'Mercúrio', 'Terra'], answer: 2 },
  { id: 'c3', cat: 'Ciência', diff: 1, type: 'vf', q: 'Ao nível do mar, a água ferve a 100 °C.', answer: 0 },
  { id: 'c4', cat: 'Ciência', diff: 2, type: 'mc', q: 'Quantos ossos tem o corpo humano adulto?', options: ['186', '206', '226', '256'], answer: 1 },
  { id: 'c5', cat: 'Ciência', diff: 2, type: 'txt', q: 'Que gás absorvem as plantas para fazer a fotossíntese?', answer: ['Dióxido de carbono', 'CO2', 'Gás carbónico'] },
  { id: 'c6', cat: 'Ciência', diff: 1, type: 'mc', q: 'Qual é o maior planeta do Sistema Solar?', options: ['Saturno', 'Júpiter', 'Neptuno', 'Terra'], answer: 1 },
  { id: 'c7', cat: 'Ciência', diff: 1, type: 'vf', q: 'Os morcegos são mamíferos.', answer: 0 },
  { id: 'c8', cat: 'Ciência', diff: 3, type: 'mc', q: 'Qual é a velocidade aproximada da luz no vácuo?', options: ['30 000 km/s', '150 000 km/s', '300 000 km/s', '3 000 000 km/s'], answer: 2 },
  { id: 'c9', cat: 'Ciência', diff: 1, type: 'mc', q: 'Que cientista formulou a teoria da relatividade?', options: ['Isaac Newton', 'Albert Einstein', 'Galileu Galilei', 'Marie Curie'], answer: 1 },
  { id: 'c10', cat: 'Ciência', diff: 2, type: 'vf', q: 'O som propaga-se mais depressa no ar do que na água.', answer: 1 },
  { id: 'c11', cat: 'Ciência', diff: 2, type: 'mc', q: 'Qual é o osso mais comprido do corpo humano?', options: ['Tíbia', 'Fémur', 'Úmero', 'Rádio'], answer: 1 },
  { id: 'c12', cat: 'Ciência', diff: 2, type: 'txt', q: 'Que metal é líquido à temperatura ambiente?', answer: ['Mercúrio'] },

  // Desporto
  { id: 'd1', cat: 'Desporto', diff: 1, type: 'mc', q: 'Em que ano Portugal venceu o Campeonato da Europa de futebol?', options: ['2004', '2012', '2016', '2021'], answer: 2 },
  { id: 'd2', cat: 'Desporto', diff: 1, type: 'mc', q: 'Quantos jogadores tem uma equipa de futebol em campo?', options: ['9', '10', '11', '12'], answer: 2 },
  { id: 'd3', cat: 'Desporto', diff: 1, type: 'vf', q: 'Os Jogos Olímpicos de verão realizam-se, em regra, de quatro em quatro anos.', answer: 0 },
  { id: 'd4', cat: 'Desporto', diff: 1, type: 'mc', q: 'Em que desporto se fala de um "ás" no serviço?', options: ['Ténis', 'Futebol', 'Natação', 'Ciclismo'], answer: 0 },
  { id: 'd5', cat: 'Desporto', diff: 2, type: 'txt', q: 'Que atleta português ganhou a maratona olímpica de Los Angeles, em 1984?', answer: ['Carlos Lopes'] },
  { id: 'd6', cat: 'Desporto', diff: 1, type: 'mc', q: 'Em que cidade se realizaram os Jogos Olímpicos de 2024?', options: ['Londres', 'Tóquio', 'Paris', 'Los Angeles'], answer: 2 },
  { id: 'd7', cat: 'Desporto', diff: 1, type: 'vf', q: 'Cristiano Ronaldo começou a carreira profissional no Sporting.', answer: 0 },
  { id: 'd8', cat: 'Desporto', diff: 2, type: 'mc', q: 'Quantos buracos tem um percurso normal de golfe?', options: ['9', '12', '18', '21'], answer: 2 },

  // Cinema e televisão
  { id: 'f1', cat: 'Cinema e TV', diff: 1, type: 'mc', q: 'Em que filme de 1997 um navio afunda depois de chocar com um icebergue?', options: ['Titanic', 'Poseidon', 'Waterworld', 'Avatar'], answer: 0 },
  { id: 'f2', cat: 'Cinema e TV', diff: 2, type: 'mc', q: 'Quem realizou "Parque Jurássico" (1993)?', options: ['James Cameron', 'Steven Spielberg', 'George Lucas', 'Ridley Scott'], answer: 1 },
  { id: 'f3', cat: 'Cinema e TV', diff: 1, type: 'vf', q: 'O filme "Sozinho em Casa" passa-se no Natal.', answer: 0 },
  { id: 'f4', cat: 'Cinema e TV', diff: 1, type: 'txt', q: 'Como se chama o boneco de neve do filme "Frozen"?', answer: ['Olaf'] },
  { id: 'f5', cat: 'Cinema e TV', diff: 1, type: 'mc', q: 'Em que cidade se passa a série "Friends"?', options: ['Los Angeles', 'Chicago', 'Nova Iorque', 'Boston'], answer: 2 },
  { id: 'f6', cat: 'Cinema e TV', diff: 1, type: 'mc', q: 'Que ator interpretou Jack Sparrow em "Piratas das Caraíbas"?', options: ['Orlando Bloom', 'Johnny Depp', 'Brad Pitt', 'Keanu Reeves'], answer: 1 },
  { id: 'f7', cat: 'Cinema e TV', diff: 2, type: 'vf', q: 'A trilogia "O Senhor dos Anéis" foi filmada sobretudo na Nova Zelândia.', answer: 0 },
  { id: 'f8', cat: 'Cinema e TV', diff: 2, type: 'mc', q: 'Que personagem verde odeia o Natal num conto do Dr. Seuss?', options: ['Shrek', 'O Grinch', 'Hulk', 'Yoda'], answer: 1 },

  // Música
  { id: 'm1', cat: 'Música', diff: 1, type: 'mc', q: 'Em que banda tocavam John Lennon e Paul McCartney?', options: ['The Rolling Stones', 'The Beatles', 'Queen', 'The Who'], answer: 1 },
  { id: 'm2', cat: 'Música', diff: 2, type: 'mc', q: 'Que instrumento tornou Carlos Paredes famoso?', options: ['Piano', 'Guitarra portuguesa', 'Violino', 'Acordeão'], answer: 1 },
  { id: 'm3', cat: 'Música', diff: 1, type: 'vf', q: 'Amália Rodrigues é conhecida como a "Rainha do Fado".', answer: 0 },
  { id: 'm4', cat: 'Música', diff: 1, type: 'mc', q: 'Quantas cordas tem uma guitarra clássica?', options: ['4', '5', '6', '8'], answer: 2 },
  { id: 'm5', cat: 'Música', diff: 2, type: 'txt', q: 'Que compositor austríaco escreveu a ópera "A Flauta Mágica"?', answer: ['Mozart', 'Wolfgang Amadeus Mozart'] },
  { id: 'm6', cat: 'Música', diff: 1, type: 'mc', q: 'Que cantor ficou conhecido como o "Rei da Pop"?', options: ['Elvis Presley', 'Prince', 'Michael Jackson', 'Freddie Mercury'], answer: 2 },
  { id: 'm7', cat: 'Música', diff: 1, type: 'vf', q: 'Portugal venceu o Festival Eurovisão da Canção em 2017.', answer: 0 },

  // Cultura geral, curiosidades e Natal
  { id: 'x1', cat: 'Cultura geral', diff: 1, type: 'mc', q: 'Quantos dias tem um ano bissexto?', options: ['364', '365', '366', '367'], answer: 2 },
  { id: 'x2', cat: 'Cultura geral', diff: 2, type: 'mc', q: 'Qual é a língua com mais falantes nativos no mundo?', options: ['Inglês', 'Espanhol', 'Mandarim', 'Hindi'], answer: 2 },
  { id: 'x3', cat: 'Cultura geral', diff: 1, type: 'mc', q: 'Quem escreveu "Os Lusíadas"?', options: ['Fernando Pessoa', 'Luís de Camões', 'Eça de Queirós', 'Gil Vicente'], answer: 1 },
  { id: 'x4', cat: 'Cultura geral', diff: 1, type: 'txt', q: 'Quem pintou a Mona Lisa?', answer: ['Leonardo da Vinci', 'Da Vinci', 'Leonardo'] },
  { id: 'x5', cat: 'Cultura geral', diff: 1, type: 'mc', q: 'Qual é a moeda do Reino Unido?', options: ['Euro', 'Dólar', 'Libra esterlina', 'Franco'], answer: 2 },
  { id: 'x6', cat: 'Cultura geral', diff: 1, type: 'mc', q: 'Em que mês se celebram os Santos Populares em Lisboa?', options: ['Maio', 'Junho', 'Julho', 'Agosto'], answer: 1 },
  { id: 'x7', cat: 'Curiosidades', diff: 3, type: 'txt', q: 'Quantos corações tem um polvo?', answer: ['3', 'três', 'tres'] },
  { id: 'x8', cat: 'Curiosidades', diff: 3, type: 'mc', q: 'Qual é o animal nacional da Escócia?', options: ['Leão', 'Unicórnio', 'Veado', 'Águia'], answer: 1 },
  { id: 'x9', cat: 'Curiosidades', diff: 2, type: 'vf', q: 'Os polvos têm sangue azul.', answer: 0 },
  { id: 'x10', cat: 'Curiosidades', diff: 1, type: 'mc', q: 'Quantas patas tem uma aranha?', options: ['6', '8', '10', '12'], answer: 1 },
  { id: 'x11', cat: 'Cultura popular', diff: 2, type: 'mc', q: 'Em que ano foi apresentado o primeiro iPhone?', options: ['2005', '2007', '2009', '2010'], answer: 1 },
  { id: 'n1', cat: 'Natal', diff: 1, type: 'txt', q: 'Que bolo de Natal tem forma de coroa e frutas cristalizadas?', answer: ['Bolo-rei', 'Bolo rei'] },
  { id: 'n2', cat: 'Natal', diff: 2, type: 'mc', q: 'Em que país nasceu a tradição moderna da árvore de Natal?', options: ['França', 'Alemanha', 'Inglaterra', 'Suécia'], answer: 1 },
  { id: 'n3', cat: 'Natal', diff: 2, type: 'mc', q: 'No poema clássico, quantas renas puxam o trenó do Pai Natal (sem contar com o Rudolfo)?', options: ['6', '8', '9', '12'], answer: 1 },
  { id: 'n4', cat: 'Natal', diff: 1, type: 'vf', q: 'O Dia de Reis celebra-se a 6 de janeiro.', answer: 0 },
  { id: 'n5', cat: 'Natal', diff: 3, type: 'vf', q: 'Foi a Coca-Cola que inventou o Pai Natal vestido de vermelho.', answer: 1 },
  { id: 'n6', cat: 'Natal', diff: 1, type: 'mc', q: 'Que prato é tradicional na consoada portuguesa?', options: ['Cozido', 'Bacalhau com couves', 'Leitão', 'Sardinhas'], answer: 1 },
  // mais perguntas (médias e difíceis) em perguntas.js
  ...require('./perguntas'),
];

/** Perguntas numéricas para desempate: ganha quem ficar mais perto. */
const tiebreak = [
  { id: 't1', q: 'Em que ano foi inaugurada a Torre Eiffel?', answer: 1889 },
  { id: 't2', q: 'Em que ano chegou o ser humano à Lua?', answer: 1969 },
  { id: 't3', q: 'Quantas teclas tem um piano normal?', answer: 88 },
  { id: 't4', q: 'Em que ano foi inaugurada a Ponte 25 de Abril (então Ponte Salazar)?', answer: 1966 },
  { id: 't5', q: 'Quantos Estados-membros tem a União Europeia?', answer: 27 },
  { id: 't6', q: 'Em que ano estreou o primeiro filme "Sozinho em Casa"?', answer: 1990 },
  { id: 't7', q: 'Quantos ossos tem o corpo humano adulto?', answer: 206 },
  { id: 't8', q: 'Em que ano foi assinado o Tratado de Zamora?', answer: 1143 },
];

/** Quanto conheces a tua dupla: um responde sobre si, o outro adivinha. {n} = nome. */
const dupla = [
  { id: 'p1', self: 'Qual seria o teu destino de férias de sonho?', other: 'Qual seria o destino de férias de sonho de {n}?', options: ['Praia paradisíaca', 'Cidade cheia de história', 'Montanha com neve', 'Safari', 'Viagem de carro sem destino', 'Ficar em casa no sofá'] },
  { id: 'p2', self: 'Qual é a tua comida preferida?', other: 'Qual é a comida preferida de {n}?', options: ['Pizza', 'Sushi', 'Bacalhau', 'Hambúrguer', 'Francesinha', 'Sobremesas'] },
  { id: 'p3', self: 'Que profissão escolherias se mudasses completamente de carreira?', other: 'Que profissão escolheria {n} se mudasse completamente de carreira?', options: ['Chef de cozinha', 'Ator ou atriz', 'Astronauta', 'Veterinário/a', 'Músico/a', 'Desportista'] },
  { id: 'p4', self: 'Que tipo de celebridade convidarias para jantar?', other: 'Que tipo de celebridade convidaria {n} para jantar?', options: ['Estrela de Hollywood', 'Futebolista', 'Cantor/a', 'Chef famoso', 'Figura histórica', 'Humorista'] },
  { id: 'p5', self: 'Que objeto levarias para uma ilha deserta?', other: 'Que objeto levaria {n} para uma ilha deserta?', options: ['Telemóvel', 'Canivete', 'Um livro', 'Guitarra', 'Isqueiro', 'Almofada'] },
  { id: 'p6', self: 'Que superpoder escolherias?', other: 'Que superpoder escolheria {n}?', options: ['Voar', 'Ficar invisível', 'Ler mentes', 'Teletransporte', 'Superforça', 'Parar o tempo'] },
  { id: 'p7', self: 'Qual seria o teu sábado à noite ideal?', other: 'Qual seria o sábado à noite ideal de {n}?', options: ['Jantar fora', 'Festa até de manhã', 'Filme no sofá', 'Jogos com amigos', 'Um concerto', 'Dormir cedo'] },
  { id: 'p8', self: 'Qual é o teu maior medo?', other: 'Qual é o maior medo de {n}?', options: ['Aranhas', 'Alturas', 'Escuro', 'Cobras', 'Falar em público', 'Agulhas'] },
  { id: 'p9', self: 'Qual é a tua estação do ano preferida?', other: 'Qual é a estação do ano preferida de {n}?', options: ['Primavera', 'Verão', 'Outono', 'Inverno'] },
  { id: 'p10', self: 'Se ganhasses o Euromilhões, qual seria a primeira compra?', other: 'Se {n} ganhasse o Euromilhões, qual seria a primeira compra?', options: ['Uma casa', 'Um carro de luxo', 'Volta ao mundo', 'Ajudar a família', 'Investir tudo', 'Uma ilha privada'] },
  { id: 'p11', self: 'Qual é a tua bebida preferida?', other: 'Qual é a bebida preferida de {n}?', options: ['Café', 'Água', 'Sumo', 'Refrigerante', 'Vinho', 'Chá'] },
  { id: 'p12', self: 'Qual seria o teu animal de estimação ideal?', other: 'Qual seria o animal de estimação ideal de {n}?', options: ['Cão', 'Gato', 'Peixe', 'Pássaro', 'Réptil', 'Nenhum'] },
  { id: 'p13', self: 'Que prenda de Natal te deixa mais feliz?', other: 'Que prenda de Natal deixa {n} mais feliz?', options: ['Roupa', 'Tecnologia', 'Livros', 'Uma viagem', 'Chocolates', 'Dinheiro'] },
  { id: 'p14', self: 'Qual é a tarefa doméstica que mais detestas?', other: 'Qual é a tarefa doméstica que {n} mais detesta?', options: ['Lavar a loiça', 'Passar a ferro', 'Limpar a casa de banho', 'Aspirar', 'Estender a roupa', 'Cozinhar'] },
  { id: 'p15', self: 'Qual é o teu género de filme preferido?', other: 'Qual é o género de filme preferido de {n}?', options: ['Comédia', 'Terror', 'Ação', 'Romance', 'Animação', 'Ficção científica'] },
  { id: 'p16', self: 'A que horas acordarias se pudesses?', other: 'A que horas acordaria {n} se pudesse?', options: ['Antes das 7h', 'Entre as 7h e as 9h', 'Entre as 9h e as 11h', 'Depois das 11h', 'Depois do almoço'] },
  { id: 'p17', self: 'O que fazes quando estás chateado/a?', other: 'O que faz {n} quando está chateado/a?', options: ['Fica calado/a', 'Fala alto', 'Sai porta fora', 'Come', 'Faz piadas', 'Vai dormir'] },
  { id: 'p18', self: 'Em que época escolherias viver?', other: 'Em que época escolheria {n} viver?', options: ['Pré-história', 'Antigo Egito', 'Idade Média', 'Descobrimentos', 'Anos 80', 'Futuro'] },
  { id: 'p19', self: 'Que desporto praticarias todas as semanas?', other: 'Que desporto praticaria {n} todas as semanas?', options: ['Futebol', 'Padel', 'Natação', 'Surf', 'Corrida', 'Nenhum, obrigado'] },
  { id: 'p20', self: 'Onde passarias a consoada ideal?', other: 'Onde passaria {n} a consoada ideal?', options: ['Em casa com a família', 'Num restaurante', 'Na neve', 'Numa praia', 'No sofá, sozinho/a'] },
];

/** Em sintonia: os dois respondem à mesma pergunta, cada um sem ver o outro. */
const sintonia = [
  { id: 's1', q: 'Qual é a melhor comida do mundo?' },
  { id: 's2', q: 'Qual seria o destino ideal para umas férias?' },
  { id: 's3', q: 'Qual é o animal mais perigoso?' },
  { id: 's4', q: 'Qual seria a primeira coisa que comprarias se ganhasses um milhão de euros?' },
  { id: 's5', q: 'Qual é o melhor filme de Natal?' },
  { id: 's6', q: 'Qual é a fruta mais deliciosa?' },
  { id: 's7', q: 'Qual é o pior presente de Natal possível?' },
  { id: 's8', q: 'Que país gostavas de visitar a seguir?' },
  { id: 's9', q: 'Qual é o doce de Natal mais irresistível?' },
  { id: 's10', q: 'Qual é o instrumento musical mais irritante?' },
  { id: 's11', q: 'Qual é o desporto mais aborrecido de ver?' },
  { id: 's12', q: 'Que celebridade convidavas para a consoada?' },
  { id: 's13', q: 'Uma cor que descreve esta noite?' },
  { id: 's14', q: 'Qual é o melhor super-herói?' },
  { id: 's15', q: 'O que é que nunca pode faltar numa festa?' },
  { id: 's16', q: 'Qual é a palavra mais engraçada da língua portuguesa?' },
];

/** Mímica: palavras por categoria. */
const mimica = [
  ...['Titanic', 'O Rei Leão', 'Harry Potter', 'Tubarão', 'Frozen', 'Homem-Aranha', 'Piratas das Caraíbas', 'Sozinho em Casa', 'O Grinch', 'Avatar', 'Shrek', 'Karaté Kid', 'Rocky', 'Batman', 'Mary Poppins', 'Toy Story', 'E.T.', 'Os Smurfs']
    .map((w) => ({ cat: 'Filmes', w })),
  ...['Canguru', 'Pinguim', 'Macaco', 'Elefante', 'Galinha', 'Serpente', 'Caranguejo', 'Rena', 'Polvo', 'Gorila', 'Flamingo', 'Coelho', 'Tartaruga', 'Leão', 'Pato', 'Cavalo', 'Golfinho', 'Preguiça']
    .map((w) => ({ cat: 'Animais', w })),
  ...['Bombeiro', 'Dentista', 'Cabeleireiro', 'Maestro', 'Fotógrafo', 'Carteiro', 'Cirurgião', 'Pescador', 'Mágico', 'Árbitro', 'Pintor', 'Polícia sinaleiro', 'Empregado de mesa', 'Professor', 'Astronauta', 'Jardineiro']
    .map((w) => ({ cat: 'Profissões', w })),
  ...['Guarda-chuva', 'Secador de cabelo', 'Escova de dentes', 'Telemóvel', 'Aspirador', 'Martelo', 'Tesoura', 'Trotinete', 'Máquina fotográfica', 'Pasta de dentes', 'Ferro de engomar', 'Chávena de chá', 'Relógio despertador', 'Óculos de sol']
    .map((w) => ({ cat: 'Objetos', w })),
  ...['Pai Natal', 'Pirata', 'Super-Homem', 'Múmia', 'Vampiro', 'Robô', 'Fantasma', 'Bruxa', 'Duende', 'Zombie', 'Rei', 'Cowboy', 'Bailarina', 'Ninja', 'Sereia']
    .map((w) => ({ cat: 'Personagens', w })),
  ...['Escovar os dentes', 'Andar de bicicleta', 'Fazer surf', 'Tocar bateria', 'Mudar uma fralda', 'Embrulhar um presente', 'Decorar a árvore', 'Patinar no gelo', 'Mergulhar', 'Fazer uma selfie', 'Montar a cavalo', 'Pescar', 'Lavar o carro', 'Fazer uma omelete', 'Dançar o vira', 'Construir um boneco de neve', 'Escalar uma montanha', 'Jogar bowling']
    .map((w) => ({ cat: 'Ações', w })),
  ...['Chover a cântaros', 'Dar com a língua nos dentes', 'Ter macaquinhos no sótão', 'Pôr as mãos no fogo', 'Estar com a pulga atrás da orelha', 'Meter o pé na argola', 'Andar com a cabeça nas nuvens', 'Engolir sapos', 'Pagar o pato', 'Uma tempestade num copo de água', 'Fazer olhinhos', 'Ficar a ver navios']
    .map((w) => ({ cat: 'Expressões', w })),
].map((x, i) => ({ id: 'mi' + i, ...x }));

/** Pictionary: palavra a desenhar + sinónimos aceites. */
const desenho = [
  ['Árvore de Natal', 'pinheiro de natal', 'arvore'], ['Boneco de neve', 'boneco neve'], ['Rena'], ['Trenó', 'treno'], ['Pai Natal'],
  ['Presente', 'prenda'], ['Estrela'], ['Vela'], ['Sino'], ['Meia'], ['Chaminé', 'chamine'], ['Bolo-rei', 'bolo rei'],
  ['Lareira'], ['Pinguim'], ['Iglu', 'igloo'], ['Floco de neve', 'floco'], ['Gorro'], ['Cachecol'], ['Luvas', 'luva'],
  ['Guitarra', 'viola'], ['Bicicleta', 'bike'], ['Avião', 'aviao'], ['Farol'], ['Sereia'], ['Dinossauro'], ['Elefante'],
  ['Girafa'], ['Caracol'], ['Polvo'], ['Tubarão', 'tubarao'], ['Castelo'], ['Pirâmide', 'piramide'], ['Vulcão', 'vulcao'],
  ['Arco-íris', 'arco iris'], ['Óculos', 'oculos'], ['Relógio', 'relogio'], ['Telemóvel', 'telefone', 'celular', 'telemovel'],
  ['Televisão', 'tv', 'televisor', 'televisao'], ['Tesoura'], ['Escova de dentes'], ['Guarda-chuva', 'chapéu de chuva', 'chapeu de chuva'],
  ['Âncora', 'ancora'], ['Foguetão', 'foguete'], ['Robô', 'robo', 'robot'], ['Fantasma'], ['Coroa'], ['Espada'], ['Ponte'],
  ['Comboio', 'trem'], ['Helicóptero', 'helicoptero'], ['Cogumelo'], ['Ananás', 'abacaxi', 'ananas'], ['Banana'], ['Pizza'],
  ['Gelado', 'sorvete'], ['Hambúrguer', 'hamburguer'], ['Cenoura'], ['Cato', 'cacto'], ['Palmeira'], ['Tenda'], ['Mochila'],
  ['Bola de futebol', 'bola'], ['Medalha'], ['Baleia'], ['Abelha'], ['Borboleta'], ['Coração', 'coracao'], ['Lua'], ['Sol'],
  ['Nuvem'], ['Casa'], ['Igreja'], ['Moinho', 'moinho de vento'], ['Galo de Barcelos', 'galo'], ['Sardinha'], ['Elétrico', 'eletrico', 'electrico'],
  ['Caravela', 'barco', 'navio'], ['Mota', 'moto', 'motorizada'], ['Trator', 'tractor'], ['Vaca'], ['Porco'], ['Ovelha'],
  ['Unicórnio', 'unicornio'], ['Dragão', 'dragao'], ['Bruxa'], ['Extraterrestre', 'alien', 'et'], ['Esqueleto'], ['Pirata'],
].map((arr, i) => ({ id: 'de' + i, w: arr[0], accept: arr }));

/** Telefone estragado: frases iniciais. */
const frases = [
  'Um pinguim a fazer surf', 'O Pai Natal preso na chaminé', 'Uma rena a andar de patins', 'Um gato a tocar piano',
  'Um dinossauro a comer bolo-rei', 'Um polvo a fazer malabarismo', 'Uma avó a jogar videojogos', 'Um boneco de neve na praia',
  'Um cão a conduzir um autocarro', 'Uma sereia a comer sardinhas', 'Um robô apaixonado por uma torradeira',
  'Um elefante numa bicicleta', 'Um fantasma com medo do escuro', 'Uma girafa com um cachecol enorme',
  'O Pai Natal de férias no Algarve', 'Um astronauta a pescar na Lua', 'Uma vaca a saltar de paraquedas',
  'Um tubarão no dentista', 'Um bebé a conduzir um trator', 'Um pirata a cozinhar bacalhau', 'Um caracol a ganhar uma corrida',
  'Um rei a dançar o vira', 'Uma árvore de Natal a fugir de um lenhador', 'Um extraterrestre a comer uma francesinha',
  'Uma galinha a tocar guitarra portuguesa', 'Um urso polar a vender gelados', 'Duas renas a jogar padel',
  'Um vampiro a apanhar sol na praia', 'Um ovo a fazer ginástica', 'Um mágico que tira um elefante da cartola',
  'Um esquilo a fazer compras de Natal', 'Um peixe a andar de bicicleta', 'Uma bruxa a aspirar a casa', 'Um duende a dormir numa meia',
].map((f, i) => ({ id: 'fr' + i, f }));

/** Palavra proibida: descrever a palavra sem dizer nenhuma das proibidas. */
const tabu = [
  ['Praia', 'areia', 'mar', 'verão', 'toalha'],
  ['Natal', 'dezembro', 'presentes', 'Pai Natal', 'árvore'],
  ['Futebol', 'bola', 'golo', 'campo', 'jogador'],
  ['Café', 'bebida', 'chávena', 'manhã', 'expresso'],
  ['Hospital', 'médico', 'doente', 'enfermeiro', 'urgência'],
  ['Escola', 'professor', 'aluno', 'aula', 'estudar'],
  ['Avião', 'voar', 'aeroporto', 'piloto', 'asas'],
  ['Bacalhau', 'peixe', 'Natal', 'batatas', 'noruega'],
  ['Telemóvel', 'chamada', 'ecrã', 'mensagem', 'bateria'],
  ['Chuva', 'água', 'nuvem', 'guarda-chuva', 'molhado'],
  ['Cinema', 'filme', 'pipocas', 'ecrã', 'bilhete'],
  ['Pizza', 'queijo', 'Itália', 'massa', 'forno'],
  ['Aniversário', 'bolo', 'velas', 'parabéns', 'idade'],
  ['Dentista', 'dentes', 'boca', 'cárie', 'escova'],
  ['Biblioteca', 'livros', 'ler', 'silêncio', 'emprestar'],
  ['Elefante', 'tromba', 'grande', 'cinzento', 'África'],
  ['Pinguim', 'gelo', 'ave', 'frio', 'preto e branco'],
  ['Comboio', 'carris', 'estação', 'carruagem', 'CP'],
  ['Supermercado', 'compras', 'carrinho', 'caixa', 'prateleira'],
  ['Casamento', 'noiva', 'noivo', 'igreja', 'anel'],
  ['Neve', 'branco', 'frio', 'inverno', 'boneco'],
  ['Guitarra', 'cordas', 'tocar', 'música', 'instrumento'],
  ['Pastel de nata', 'Belém', 'canela', 'doce', 'creme'],
  ['Sol', 'quente', 'luz', 'estrela', 'dia'],
  ['Bombeiro', 'fogo', 'incêndio', 'mangueira', 'sirene'],
  ['Relógio', 'horas', 'tempo', 'ponteiros', 'pulso'],
  ['Frigorífico', 'frio', 'cozinha', 'comida', 'congelador'],
  ['Rena', 'Pai Natal', 'trenó', 'Rudolfo', 'chifres'],
  ['Selfie', 'fotografia', 'telemóvel', 'cara', 'tirar'],
  ['Piscina', 'nadar', 'água', 'mergulhar', 'cloro'],
  ['Pijama', 'dormir', 'cama', 'noite', 'roupa'],
  ['Fado', 'música', 'Amália', 'guitarra', 'Lisboa'],
  ['Bicicleta', 'pedalar', 'rodas', 'andar', 'capacete'],
  ['Vampiro', 'sangue', 'dentes', 'Drácula', 'noite'],
  ['Chocolate', 'doce', 'cacau', 'tablete', 'castanho'],
  ['Pirata', 'barco', 'tesouro', 'papagaio', 'perna de pau'],
  ['Passaporte', 'viagem', 'documento', 'fronteira', 'aeroporto'],
  ['Sofá', 'sentar', 'sala', 'televisão', 'almofada'],
  ['Arco-íris', 'cores', 'chuva', 'céu', 'sol'],
  ['Bolo-rei', 'Natal', 'fava', 'frutas', 'coroa'],
  ['Despertador', 'acordar', 'manhã', 'tocar', 'relógio'],
  ['Robô', 'máquina', 'metal', 'inteligência', 'futuro'],
  ['Lua', 'noite', 'céu', 'astronauta', 'cheia'],
  ['Sapatos', 'pés', 'calçar', 'atacadores', 'par'],
  ['Videojogo', 'consola', 'jogar', 'comando', 'ecrã'],
  ['Restaurante', 'comer', 'empregado', 'mesa', 'conta'],
  ['Montanha', 'alta', 'subir', 'pico', 'neve'],
  ['Mágico', 'truque', 'cartola', 'coelho', 'varinha'],
].map((arr, i) => ({ id: 'tb' + i, w: arr[0], banned: arr.slice(1) }));

/** Desafio de categorias: uma letra, várias categorias. */
const categorias = [
  'Nome de pessoa', 'Animal', 'País', 'Cidade portuguesa', 'Fruta ou legume', 'Comida', 'Profissão',
  'Marca', 'Objeto da casa', 'Coisa que se leva para a praia', 'Filme ou série', 'Desporto', 'Cor',
  'Peça de roupa', 'Coisa de Natal', 'Parte do corpo', 'Instrumento musical', 'Bebida',
  'Coisa que voa', 'Personagem famosa', 'Algo que se encontra numa cozinha', 'Meio de transporte',
  'Coisa que faz barulho', 'Desculpa para chegar atrasado', 'Prenda má', 'Coisa redonda',
].map((c, i) => ({ id: 'ca' + i, c }));

const letras = 'ABCDEFGILMNOPRSTV'.split('').map((l) => ({ id: 'le' + l, l }));

module.exports = { quiz, tiebreak, dupla, sintonia, mimica, desenho, frases, tabu, categorias, letras };

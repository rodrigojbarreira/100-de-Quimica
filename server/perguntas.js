'use strict';
/**
 * Banco extra de perguntas de conhecimento geral (dificuldade média e difícil).
 * Mesmo formato do quiz em content.js. Os "id" têm de ser únicos.
 */
module.exports = [
  // Ciência
  { id: 'z1', cat: 'Ciência', diff: 3, type: 'mc', q: 'Qual é o elemento químico mais abundante no universo?', options: ['Oxigénio', 'Hidrogénio', 'Hélio', 'Carbono'], answer: 1 },
  { id: 'z2', cat: 'Ciência', diff: 2, type: 'txt', q: 'Qual é o símbolo químico do sódio?', answer: ['Na'] },
  { id: 'z3', cat: 'Ciência', diff: 3, type: 'mc', q: 'Quantos cromossomas tem uma célula humana normal (não reprodutiva)?', options: ['23', '44', '46', '48'], answer: 2 },
  { id: 'z4', cat: 'Ciência', diff: 3, type: 'mc', q: 'Qual é o planeta com o dia mais longo, por rodar mais devagar?', options: ['Mercúrio', 'Vénus', 'Júpiter', 'Neptuno'], answer: 1 },
  { id: 'z5', cat: 'Ciência', diff: 3, type: 'txt', q: 'Qual é o osso mais pequeno do corpo humano?', answer: ['Estribo'] },
  { id: 'z6', cat: 'Ciência', diff: 2, type: 'txt', q: 'Qual é o único mamífero capaz de voar ativamente?', answer: ['Morcego'] },
  { id: 'z7', cat: 'Ciência', diff: 2, type: 'mc', q: 'Que gás compõe cerca de 78% da atmosfera terrestre?', options: ['Oxigénio', 'Azoto', 'Árgon', 'Dióxido de carbono'], answer: 1 },
  { id: 'z8', cat: 'Ciência', diff: 2, type: 'txt', q: 'Qual é a fórmula química do sal de cozinha?', answer: ['NaCl'] },
  { id: 'z9', cat: 'Ciência', diff: 3, type: 'mc', q: 'Quem desenvolveu a primeira vacina, contra a varíola?', options: ['Louis Pasteur', 'Edward Jenner', 'Alexander Fleming', 'Robert Koch'], answer: 1 },
  { id: 'z10', cat: 'Ciência', diff: 2, type: 'txt', q: 'Quem descobriu a penicilina?', answer: ['Alexander Fleming', 'Fleming'] },
  { id: 'z11', cat: 'Ciência', diff: 3, type: 'mc', q: 'Qual é, aproximadamente, a velocidade do som no ar?', options: ['34 m/s', '343 m/s', '1500 m/s', '3000 m/s'], answer: 1 },
  { id: 'z12', cat: 'Ciência', diff: 3, type: 'txt', q: 'Qual é a unidade de medida da resistência elétrica?', answer: ['Ohm', 'Óhmio', 'Ohmio'] },
  { id: 'z13', cat: 'Ciência', diff: 2, type: 'txt', q: 'Que cientista formulou as três leis do movimento?', answer: ['Newton', 'Isaac Newton'] },
  { id: 'z14', cat: 'Ciência', diff: 3, type: 'mc', q: 'Que planeta tem mais luas conhecidas?', options: ['Júpiter', 'Saturno', 'Úrano', 'Neptuno'], answer: 1 },
  { id: 'z15', cat: 'Ciência', diff: 3, type: 'mc', q: 'Quantos elementos tem a tabela periódica atual?', options: ['92', '108', '118', '126'], answer: 2 },
  { id: 'z16', cat: 'Ciência', diff: 2, type: 'txt', q: 'Qual é o maior órgão do corpo humano?', answer: ['Pele'] },
  { id: 'z17', cat: 'Ciência', diff: 2, type: 'txt', q: 'Que vitamina o corpo produz quando apanha sol?', answer: ['Vitamina D', 'D'] },
  { id: 'z18', cat: 'Ciência', diff: 2, type: 'txt', q: 'Quem foi a primeira mulher a ganhar um Prémio Nobel?', answer: ['Marie Curie', 'Curie', 'Maria Curie'] },

  // Natureza
  { id: 'z19', cat: 'Natureza', diff: 2, type: 'vf', q: 'Os tomates são, do ponto de vista botânico, frutos.', answer: 0 },
  { id: 'z20', cat: 'Natureza', diff: 3, type: 'vf', q: 'O coração de uma baleia-azul pode pesar mais de 100 kg.', answer: 0 },
  { id: 'z21', cat: 'Natureza', diff: 2, type: 'txt', q: 'Qual é o animal terrestre mais rápido?', answer: ['Chita', 'Guepardo'] },
  { id: 'z22', cat: 'Natureza', diff: 3, type: 'mc', q: 'Quantos compartimentos tem o estômago de uma vaca?', options: ['1', '2', '3', '4'], answer: 3 },
  { id: 'z23', cat: 'Natureza', diff: 2, type: 'vf', q: 'A Grande Muralha da China vê-se a olho nu a partir da Lua.', answer: 1 },

  // Matemática
  { id: 'z24', cat: 'Matemática', diff: 2, type: 'txt', q: 'Quanto é o número pi, arredondado a duas casas decimais?', answer: ['3,14', '3.14'] },
  { id: 'z25', cat: 'Matemática', diff: 2, type: 'txt', q: 'Qual é a raiz quadrada de 169?', answer: ['13', 'treze'] },
  { id: 'z26', cat: 'Matemática', diff: 2, type: 'mc', q: 'Quantos lados tem um heptágono?', options: ['6', '7', '8', '9'], answer: 1 },
  { id: 'z27', cat: 'Matemática', diff: 3, type: 'mc', q: 'Quantos segundos tem um dia?', options: ['36 000', '86 400', '64 800', '144 000'], answer: 1 },

  // História
  { id: 'z28', cat: 'História', diff: 3, type: 'mc', q: 'Em que ano se travou a Batalha de Aljubarrota?', options: ['1185', '1385', '1415', '1580'], answer: 1 },
  { id: 'z29', cat: 'História', diff: 2, type: 'txt', q: 'Que tratado de 1494 dividiu o mundo entre Portugal e Castela?', answer: ['Tordesilhas', 'Tratado de Tordesilhas'] },
  { id: 'z30', cat: 'História', diff: 3, type: 'mc', q: 'Quem foi o primeiro Presidente da República Portuguesa eleito, em 1911?', options: ['Teófilo Braga', 'Manuel de Arriaga', 'Bernardino Machado', 'Sidónio Pais'], answer: 1 },
  { id: 'z31', cat: 'História', diff: 2, type: 'mc', q: 'Em que ano começou a Primeira Guerra Mundial?', options: ['1905', '1914', '1918', '1939'], answer: 1 },
  { id: 'z32', cat: 'História', diff: 3, type: 'mc', q: 'Qual foi o navio da expedição de Fernão de Magalhães que completou a volta ao mundo?', options: ['Victoria', 'Trinidad', 'Santa Maria', 'São Gabriel'], answer: 0 },
  { id: 'z33', cat: 'História', diff: 3, type: 'mc', q: 'Em que ano foi adotada a Declaração Universal dos Direitos Humanos?', options: ['1945', '1948', '1955', '1961'], answer: 1 },
  { id: 'z34', cat: 'História', diff: 3, type: 'mc', q: 'Que povo construiu a cidade de Petra, na Jordânia?', options: ['Romanos', 'Nabateus', 'Persas', 'Egípcios'], answer: 1 },
  { id: 'z35', cat: 'História', diff: 3, type: 'mc', q: 'Em que ano caiu o Império Romano do Ocidente?', options: ['376', '476', '576', '1453'], answer: 1 },
  { id: 'z36', cat: 'História', diff: 3, type: 'mc', q: 'Em que cidade se instalou a corte portuguesa quando fugiu para o Brasil, em 1808?', options: ['Salvador', 'Rio de Janeiro', 'São Paulo', 'Recife'], answer: 1 },
  { id: 'z37', cat: 'História', diff: 3, type: 'mc', q: 'Em que ano foi assinado o Tratado de Roma, que criou a CEE?', options: ['1951', '1957', '1973', '1986'], answer: 1 },
  { id: 'z38', cat: 'História', diff: 2, type: 'mc', q: 'Em que ano Portugal aderiu à CEE (hoje União Europeia)?', options: ['1974', '1981', '1986', '1992'], answer: 2 },
  { id: 'z39', cat: 'História', diff: 3, type: 'mc', q: 'Em que ano foi fundada a universidade que hoje é a Universidade de Coimbra?', options: ['1190', '1290', '1390', '1490'], answer: 1 },

  // Geografia
  { id: 'z40', cat: 'Geografia', diff: 3, type: 'mc', q: 'Qual é a capital do Cazaquistão?', options: ['Almaty', 'Astana', 'Tashkent', 'Bishkek'], answer: 1 },
  { id: 'z41', cat: 'Geografia', diff: 3, type: 'mc', q: 'Que rio atravessa Bagdade?', options: ['Eufrates', 'Tigre', 'Nilo', 'Jordão'], answer: 1 },
  { id: 'z42', cat: 'Geografia', diff: 2, type: 'txt', q: 'Qual é o país mais pequeno do mundo?', answer: ['Vaticano', 'Cidade do Vaticano'] },
  { id: 'z43', cat: 'Geografia', diff: 2, type: 'txt', q: 'Qual é o ponto mais alto de Portugal continental?', answer: ['Torre', 'Serra da Estrela', 'Torre da Serra da Estrela'] },
  { id: 'z44', cat: 'Geografia', diff: 2, type: 'mc', q: 'Qual é o rio mais longo da Península Ibérica?', options: ['Douro', 'Tejo', 'Guadiana', 'Ebro'], answer: 1 },
  { id: 'z45', cat: 'Geografia', diff: 3, type: 'mc', q: 'Qual é o maior deserto do mundo, contando com os desertos frios?', options: ['Sara', 'Gobi', 'Antártida', 'Deserto da Arábia'], answer: 2 },
  { id: 'z46', cat: 'Geografia', diff: 3, type: 'mc', q: 'Qual é a capital da Nova Zelândia?', options: ['Auckland', 'Wellington', 'Christchurch', 'Queenstown'], answer: 1 },
  { id: 'z47', cat: 'Geografia', diff: 2, type: 'txt', q: 'Qual é a capital da Turquia?', answer: ['Ancara', 'Ankara'] },
  { id: 'z48', cat: 'Geografia', diff: 3, type: 'mc', q: 'Qual é a capital de Marrocos?', options: ['Casablanca', 'Marraquexe', 'Rabat', 'Fez'], answer: 2 },
  { id: 'z49', cat: 'Geografia', diff: 2, type: 'vf', q: 'Portugal tem fronteira terrestre com dois países.', answer: 1 },
  { id: 'z50', cat: 'Geografia', diff: 2, type: 'txt', q: 'Qual é a moeda do Japão?', answer: ['Iene', 'Yen', 'Ien'] },
  { id: 'z51', cat: 'Geografia', diff: 3, type: 'mc', q: 'Em que país fica a cidade de Tombuctu?', options: ['Níger', 'Mali', 'Chade', 'Mauritânia'], answer: 1 },
  { id: 'z52', cat: 'Geografia', diff: 3, type: 'mc', q: 'Que país tem mais fusos horários, contando com os territórios ultramarinos?', options: ['Rússia', 'Estados Unidos', 'França', 'China'], answer: 2 },
  { id: 'z53', cat: 'Geografia', diff: 3, type: 'txt', q: 'Qual é a capital da Islândia?', answer: ['Reiquiavique', 'Reiquejavique', 'Reykjavik', 'Reykjavík'] },
  { id: 'z54', cat: 'Geografia', diff: 2, type: 'txt', q: 'Que estreito separa a Europa de África?', answer: ['Gibraltar', 'Estreito de Gibraltar'] },
  { id: 'z55', cat: 'Geografia', diff: 3, type: 'mc', q: 'Qual é o lago mais profundo do mundo?', options: ['Titicaca', 'Baikal', 'Vitória', 'Tanganica'], answer: 1 },
  { id: 'z56', cat: 'Geografia', diff: 3, type: 'mc', q: 'Quantos países independentes tem a América do Sul?', options: ['10', '12', '14', '16'], answer: 1 },

  // Literatura e arte
  { id: 'z57', cat: 'Literatura', diff: 2, type: 'txt', q: 'Quem escreveu "Memorial do Convento"?', answer: ['José Saramago', 'Saramago'] },
  { id: 'z58', cat: 'Literatura', diff: 3, type: 'mc', q: 'Em que ano José Saramago recebeu o Prémio Nobel da Literatura?', options: ['1994', '1998', '2001', '2004'], answer: 1 },
  { id: 'z59', cat: 'Literatura', diff: 2, type: 'txt', q: 'Quem escreveu "Dom Quixote"?', answer: ['Cervantes', 'Miguel de Cervantes'] },
  { id: 'z60', cat: 'Literatura', diff: 2, type: 'txt', q: 'Quem escreveu o livro de poemas "Mensagem"?', answer: ['Fernando Pessoa', 'Pessoa'] },
  { id: 'z61', cat: 'Literatura', diff: 3, type: 'mc', q: 'Que heterónimo de Fernando Pessoa era engenheiro naval?', options: ['Alberto Caeiro', 'Ricardo Reis', 'Álvaro de Campos', 'Bernardo Soares'], answer: 2 },
  { id: 'z62', cat: 'Literatura', diff: 2, type: 'txt', q: 'Quem escreveu "Os Maias"?', answer: ['Eça de Queirós', 'Eça de Queiroz', 'Eça'] },
  { id: 'z63', cat: 'Arte', diff: 2, type: 'txt', q: 'Quem pintou "A Noite Estrelada"?', answer: ['Van Gogh', 'Vincent van Gogh'] },

  // Música
  { id: 'z64', cat: 'Música', diff: 2, type: 'txt', q: 'Que compositor escreveu a 9.ª Sinfonia já depois de ter ficado surdo?', answer: ['Beethoven', 'Ludwig van Beethoven'] },
  { id: 'z65', cat: 'Música', diff: 2, type: 'txt', q: 'Quem compôs "As Quatro Estações"?', answer: ['Vivaldi', 'Antonio Vivaldi'] },
  { id: 'z66', cat: 'Música', diff: 3, type: 'mc', q: 'Que banda gravou o álbum "The Dark Side of the Moon"?', options: ['Led Zeppelin', 'Pink Floyd', 'The Doors', 'Queen'], answer: 1 },
  { id: 'z67', cat: 'Música', diff: 3, type: 'mc', q: 'Qual era o nome verdadeiro de Freddie Mercury?', options: ['Farrokh Bulsara', 'Frederick Mercer', 'Fred Bullsworth', 'Farid Mercuri'], answer: 0 },
  { id: 'z68', cat: 'Música', diff: 2, type: 'mc', q: 'Em que país nasceu o tango?', options: ['Espanha', 'Argentina', 'Cuba', 'México'], answer: 1 },

  // Cinema e TV
  { id: 'z69', cat: 'Cinema e TV', diff: 3, type: 'mc', q: 'Quem realizou "O Padrinho" (1972)?', options: ['Martin Scorsese', 'Francis Ford Coppola', 'Steven Spielberg', 'Stanley Kubrick'], answer: 1 },
  { id: 'z70', cat: 'Cinema e TV', diff: 3, type: 'mc', q: 'Que filme ganhou o primeiro Óscar de Melhor Filme de Animação?', options: ['Toy Story', 'Shrek', 'À Procura de Nemo', 'A Viagem de Chihiro'], answer: 1 },
  { id: 'z71', cat: 'Cinema e TV', diff: 2, type: 'txt', q: 'Qual é o nome do Super-Homem quando não está de capa?', answer: ['Clark Kent'] },

  // Desporto
  { id: 'z72', cat: 'Desporto', diff: 2, type: 'txt', q: 'Em que cidade nasceu Cristiano Ronaldo?', answer: ['Funchal'] },
  { id: 'z73', cat: 'Desporto', diff: 2, type: 'mc', q: 'Quantos jogadores tem cada equipa de basquetebol em campo?', options: ['4', '5', '6', '7'], answer: 1 },
  { id: 'z74', cat: 'Desporto', diff: 2, type: 'txt', q: 'Que país ganhou mais Campeonatos do Mundo de futebol masculino?', answer: ['Brasil'] },
  { id: 'z75', cat: 'Desporto', diff: 3, type: 'mc', q: 'Em que desporto se disputa a Taça Davis?', options: ['Golfe', 'Ténis', 'Vela', 'Râguebi'], answer: 1 },
  { id: 'z76', cat: 'Desporto', diff: 2, type: 'mc', q: 'Quanto mede uma maratona?', options: ['21,1 km', '40 km', '42,195 km', '50 km'], answer: 2 },

  // Portugal
  { id: 'z77', cat: 'Portugal', diff: 2, type: 'txt', q: 'Que ponte sobre o Tejo foi inaugurada em 1998?', answer: ['Vasco da Gama', 'Ponte Vasco da Gama'] },
  { id: 'z78', cat: 'Portugal', diff: 3, type: 'mc', q: 'Que cidade portuguesa foi Capital Europeia da Cultura em 2001?', options: ['Lisboa', 'Guimarães', 'Porto', 'Coimbra'], answer: 2 },
];

'use strict';
/**
 * Palavras aceites no Desafio de categorias (português de Portugal).
 * O jogo confirma sozinho as respostas que estão aqui (tolera acentos, plurais e pequenos erros).
 * Uma palavra que não esteja na lista não é logo errada: são as outras equipas que decidem.
 *
 * Para acrescentar palavras, junta-as à lista, separadas por vírgulas. A ordem não interessa.
 * Para criar uma categoria nova, acrescenta uma entrada com o nome e a lista.
 * Cada categoria só sai com letras para as quais tenha pelo menos 3 palavras.
 */
const listas = {
  'Nome de pessoa': `
    Abel, Adelaide, Adelina, Adriana, Adriano, Afonso, Albano, Alberto, Albertina, Alda, Alexandra, Alexandre, Alfredo, Alice, Álvaro, Amadeu, Amália, Amélia, Américo, Ana, Anabela, Anacleto, André, Andreia, Ângela, Ângelo, Aníbal, Anita, António, Antónia, Ariana, Armando, Armindo, Arnaldo, Artur, Augusto, Aurora, Aurélio,
    Baltazar, Bárbara, Bartolomeu, Beatriz, Belmiro, Benedita, Benjamim, Bento, Bernardo, Bernardete, Berta, Bianca, Boaventura, Branca, Brás, Brenda, Bruna, Bruno,
    Caetana, Caetano, Camila, Cândida, Cândido, Carina, Carla, Carlos, Carlota, Carmen, Carminho, Carolina, Catarina, Cátia, Cecília, Celeste, Célia, Celso, César, Cesário, Cíntia, Clara, Cláudia, Cláudio, Clemente, Clotilde, Conceição, Constança, Cristiana, Cristiano, Cristina, Cristóvão, Custódio,
    Dália, Damião, Daniel, Daniela, Dário, David, Débora, Delfim, Delfina, Denise, Deolinda, Diana, Dina, Dinis, Diogo, Dolores, Domingos, Dora, Duarte, Dulce,
    Edgar, Edite, Edmundo, Eduarda, Eduardo, Elias, Elisa, Elisabete, Elsa, Elvira, Ema, Emanuel, Emília, Emílio, Érica, Ermelinda, Ernesto, Esmeralda, Estela, Ester, Estêvão, Eugénia, Eugénio, Eunice, Eva, Evaristo, Ezequiel,
    Fábio, Fabiana, Fátima, Fausto, Fernanda, Fernando, Fernão, Filipa, Filipe, Firmino, Flávia, Flávio, Flora, Florbela, Francisca, Francisco, Frederica, Frederico,
    Gabriel, Gabriela, Gaspar, Georgina, Geraldo, Germano, Gertrudes, Gil, Gilberto, Gina, Giovana, Glória, Gonçalo, Graça, Gracinda, Guida, Guilherme, Guilhermina, Gustavo,
    Iara, Ícaro, Idalina, Ilda, Inácio, Inês, Iolanda, Irene, Íris, Isa, Isabel, Isaac, Isadora, Isaura, Ismael, Ivan, Ivo, Ivone,
    Laura, Laurinda, Lara, Larissa, Lázaro, Leandro, Leonardo, Leonel, Leonor, Letícia, Lia, Lídia, Lígia, Liliana, Linda, Lino, Lourdes, Lourenço, Luana, Lucas, Lúcia, Luciana, Luciano, Lucinda, Ludovina, Luís, Luísa, Lurdes, Luna, Luz,
    Madalena, Mafalda, Magda, Manuel, Manuela, Mara, Marcelo, Márcia, Márcio, Marco, Marcos, Margarida, Maria, Mariana, Marina, Mário, Marisa, Marlene, Marta, Martim, Mateus, Matias, Matilde, Maurício, Mauro, Melissa, Mercedes, Mia, Micaela, Miguel, Milena, Miriam, Moisés, Mónica,
    Nádia, Napoleão, Natacha, Natália, Nélia, Nélson, Nélio, Nicolau, Nicole, Nídia, Noa, Noé, Noel, Noémia, Norberto, Nuno, Núria,
    Octávio, Odete, Ofélia, Olavo, Olga, Olinda, Olívia, Orlando, Óscar, Osvaldo, Otília,
    Palmira, Patrícia, Patrício, Paula, Paulina, Paulino, Paulo, Pedro, Penélope, Petra, Pilar, Piedade, Plácido, Prazeres,
    Quim, Quitéria, Rafael, Rafaela, Ramiro, Raquel, Raul, Rebeca, Regina, Reinaldo, Renata, Renato, Ricardina, Ricardo, Rita, Roberta, Roberto, Rodolfo, Rodrigo, Rogério, Romana, Romeu, Roque, Rosa, Rosália, Rosana, Rosário, Rúben, Rui, Rute,
    Sabrina, Salomão, Salomé, Salvador, Samanta, Samuel, Sandra, Sandro, Santiago, Sara, Sebastião, Serafim, Sérgio, Severino, Silvana, Sílvia, Sílvio, Simão, Simone, Sofia, Soraia, Sónia, Susana,
    Tadeu, Tânia, Tatiana, Telma, Telmo, Teodoro, Teresa, Tiago, Timóteo, Tina, Tobias, Tomás, Tomé, Tristão,
    Valdemar, Valentim, Valentina, Valéria, Vanda, Vanessa, Vasco, Vera, Verónica, Vicente, Victor, Vítor, Vitória, Violeta, Virgílio, Virgínia, Viriato, Viviana`,

  Animal: `
    Abelha, Abelhão, Abutre, Águia, Albatroz, Alce, Alforreca, Alpaca, Andorinha, Anta, Antílope, Aranha, Arara, Arraia, Atum, Avestruz,
    Babuíno, Bacalhau, Baleia, Barata, Barracuda, Besouro, Bezerro, Bicho-da-seda, Bisonte, Bode, Boi, Borboleta, Borrego, Búfalo, Burro, Búzio,
    Cabra, Cabrito, Cachalote, Cachorro, Camaleão, Camarão, Camelo, Canário, Canguru, Cão, Caracol, Caranguejo, Carapau, Carneiro, Carraça, Castor, Cavala, Cavalo, Cavalo-marinho, Cegonha, Centopeia, Chimpanzé, Chinchila, Chita, Choco, Cigarra, Cisne, Cobra, Codorniz, Coelho, Coiote, Colibri, Condor, Coala, Corça, Cordeiro, Coruja, Corvo, Crocodilo, Cuco,
    Dálmata, Diabo-da-tasmânia, Dinossauro, Doninha, Dourada, Dragão-de-komodo, Dromedário, Dugongo,
    Égua, Elefante, Ema, Enguia, Escaravelho, Escorpião, Esponja, Esquilo, Estorninho, Estrela-do-mar, Esturjão,
    Faisão, Falcão, Flamingo, Foca, Formiga, Fuinha, Furão,
    Gafanhoto, Gaivota, Galgo, Galinha, Galo, Gamba, Gambá, Gamo, Ganso, Garça, Garoupa, Gata, Gato, Gavião, Gazela, Geco, Gibão, Ginete, Girafa, Girino, Gnu, Golfinho, Gorila, Grilo, Guaxinim, Guepardo,
    Hamster, Hiena, Hipopótamo, Ibex, Íbis, Iguana, Impala, Iaque, Javali, Jaguar,
    Lagarta, Lagartixa, Lagarto, Lagosta, Lagostim, Lampreia, Lama, Lavagante, Leão, Leão-marinho, Lebre, Lémure, Leopardo, Lesma, Libélula, Lince, Lobo, Lontra, Louva-a-deus, Lula, Linguado,
    Macaco, Mamute, Manatim, Mariposa, Marmota, Marreco, Marta, Melga, Melro, Mexilhão, Milhafre, Minhoca, Mocho, Morcego, Moreia, Morsa, Mosca, Mosquito, Mula,
    Naja, Narval, Nambu, Noitibó,
    Ocapi, Orangotango, Orca, Ornitorrinco, Ostra, Ouriço, Ouriço-cacheiro, Ouriço-do-mar, Ovelha, Osga,
    Panda, Pantera, Papagaio, Pardal, Pato, Pavão, Pega, Peixe, Peixe-espada, Peixe-balão, Pelicano, Percevejo, Perdiz, Periquito, Peru, Pescada, Pica-pau, Pinguim, Pintarroxo, Pintainho, Pintassilgo, Piolho, Piranha, Polvo, Pomba, Pombo, Pónei, Porco, Porco-espinho, Porquinho-da-índia, Potro, Preguiça, Pulga, Puma,
    Rã, Raposa, Ratazana, Rato, Raia, Rena, Rinoceronte, Robalo, Rola, Rouxinol,
    Salamandra, Salmão, Salmonete, Sanguessuga, Sapo, Saguim, Sardão, Sardinha, Serpente, Suricata, Suíno, Santola, Sapateira,
    Tamboril, Tarântula, Tartaruga, Tatu, Texugo, Tigre, Toirão, Toupeira, Touro, Traça, Tritão, Truta, Tubarão, Tucano,
    Urso, Vaca, Vaga-lume, Varejeira, Veado, Verme, Víbora, Vieira, Vespa, Vitela, Vison, Zebra`,

  País: `
    Afeganistão, África do Sul, Albânia, Alemanha, Andorra, Angola, Arábia Saudita, Argélia, Argentina, Arménia, Austrália, Áustria, Azerbaijão,
    Bahamas, Bangladesh, Barbados, Barém, Bélgica, Belize, Benim, Bielorrússia, Birmânia, Bolívia, Bósnia, Bósnia e Herzegovina, Botsuana, Brasil, Brunei, Bulgária, Burquina Faso, Burundi, Butão,
    Cabo Verde, Camarões, Camboja, Canadá, Catar, Cazaquistão, Chade, Chéquia, Chile, China, Chipre, Colômbia, Comores, Congo, Coreia do Norte, Coreia do Sul, Costa do Marfim, Costa Rica, Croácia, Cuba,
    Dinamarca, Domínica, Djibuti, Egito, El Salvador, Emirados Árabes Unidos, Equador, Eritreia, Escócia, Eslováquia, Eslovénia, Espanha, Estados Unidos, Estados Unidos da América, Estónia, Essuatíni, Etiópia,
    Fiji, Filipinas, Finlândia, França, Gabão, Gâmbia, Gana, Geórgia, Granada, Grécia, Guatemala, Guiana, Guiné, Guiné-Bissau, Guiné Equatorial,
    Haiti, Holanda, Honduras, Hungria, Iémen, Índia, Indonésia, Inglaterra, Irão, Iraque, Irlanda, Islândia, Israel, Itália, Ilhas Salomão, Ilhas Maurícias,
    Jamaica, Japão, Jordânia, Kosovo, Kuwait, Laos, Lesoto, Letónia, Líbano, Libéria, Líbia, Listenstaine, Liechtenstein, Lituânia, Luxemburgo,
    Macedónia do Norte, Madagáscar, Malásia, Maláui, Maldivas, Mali, Malta, Marrocos, Maurícia, Mauritânia, México, Micronésia, Moçambique, Moldávia, Mónaco, Mongólia, Montenegro, Myanmar,
    Namíbia, Nauru, Nepal, Nicarágua, Níger, Nigéria, Noruega, Nova Zelândia, Omã, Países Baixos, Palau, Palestina, Panamá, Papua Nova Guiné, Paquistão, Paraguai, Peru, Polónia, Portugal, País de Gales,
    Quénia, Quirguistão, Reino Unido, República Centro-Africana, República Checa, República Democrática do Congo, República Dominicana, Roménia, Ruanda, Rússia,
    Samoa, Santa Lúcia, São Marino, São Tomé e Príncipe, Senegal, Serra Leoa, Seicheles, Sérvia, Singapura, Síria, Somália, Sri Lanka, Suazilândia, Sudão, Sudão do Sul, Suécia, Suíça, Suriname,
    Tailândia, Taiwan, Tajiquistão, Tanzânia, Timor-Leste, Togo, Tonga, Trindade e Tobago, Tunísia, Turquemenistão, Turquia, Tuvalu, Ucrânia, Uganda, Uruguai, Usbequistão,
    Vanuatu, Vaticano, Venezuela, Vietname, Zâmbia, Zimbabué`,

  'Cidade ou vila portuguesa': `
    Abrantes, Águeda, Albergaria-a-Velha, Albufeira, Alcácer do Sal, Alcobaça, Alcochete, Alcoutim, Alenquer, Alfândega da Fé, Aljezur, Aljustrel, Almada, Almeida, Almeirim, Almodôvar, Alpiarça, Alvaiázere, Alverca, Amadora, Amarante, Amares, Anadia, Angra do Heroísmo, Arcos de Valdevez, Arganil, Arouca, Arraiolos, Arronches, Aveiro, Avis, Azambuja,
    Baião, Barcelos, Barrancos, Barreiro, Batalha, Beja, Belmonte, Benavente, Bombarral, Borba, Boticas, Braga, Bragança, Buarcos,
    Cabeceiras de Basto, Cadaval, Caldas da Rainha, Calheta, Câmara de Lobos, Caminha, Campo Maior, Cantanhede, Carregal do Sal, Cartaxo, Cascais, Castelo Branco, Castelo de Paiva, Castelo de Vide, Castro Daire, Castro Marim, Castro Verde, Celorico de Basto, Celorico da Beira, Chamusca, Chaves, Cinfães, Coimbra, Condeixa, Constância, Coruche, Costa da Caparica, Covilhã, Crato, Cuba,
    Elvas, Entroncamento, Ericeira, Ermesinde, Espinho, Esposende, Estarreja, Estoril, Estremoz, Évora,
    Fafe, Famalicão, Faro, Fátima, Felgueiras, Ferreira do Alentejo, Ferreira do Zêzere, Figueira da Foz, Figueira de Castelo Rodrigo, Figueiró dos Vinhos, Fornos de Algodres, Fronteira, Funchal, Fundão,
    Gaia, Gavião, Góis, Golegã, Gondomar, Gouveia, Grândola, Guarda, Guimarães, Horta, Idanha-a-Nova, Ílhavo,
    Lagoa, Lagos, Lajes do Pico, Lamego, Leça da Palmeira, Leiria, Lisboa, Loulé, Loures, Lourinhã, Lousã, Lousada,
    Macedo de Cavaleiros, Machico, Mação, Madalena, Mafra, Maia, Mangualde, Manteigas, Marco de Canaveses, Marinha Grande, Marvão, Matosinhos, Mealhada, Melgaço, Mértola, Mesão Frio, Mira, Miranda do Corvo, Miranda do Douro, Mirandela, Mogadouro, Moita, Monção, Monchique, Mondim de Basto, Monsaraz, Montalegre, Montemor-o-Novo, Montemor-o-Velho, Montijo, Mora, Mortágua, Moura, Mourão, Murça, Murtosa,
    Nazaré, Nelas, Nisa, Nordeste, Óbidos, Odemira, Odivelas, Oeiras, Oleiros, Olhão, Oliveira de Azeméis, Oliveira de Frades, Oliveira do Bairro, Oliveira do Hospital, Ourém, Ourique, Ovar,
    Paços de Ferreira, Palmela, Pampilhosa da Serra, Paredes, Paredes de Coura, Pedrógão Grande, Penacova, Penafiel, Penalva do Castelo, Penamacor, Penedono, Penela, Peniche, Peso da Régua, Pinhel, Pombal, Ponta Delgada, Ponta do Sol, Ponte da Barca, Ponte de Lima, Ponte de Sor, Portalegre, Portel, Portimão, Porto, Porto de Mós, Porto Santo, Póvoa de Lanhoso, Póvoa de Varzim, Praia da Vitória, Proença-a-Nova,
    Queluz, Quarteira, Redondo, Reguengos de Monsaraz, Resende, Ribeira Brava, Ribeira de Pena, Ribeira Grande, Rio Maior, Régua, Rio Tinto,
    Sabrosa, Sabugal, Sacavém, Sagres, Salvaterra de Magos, Santa Comba Dão, Santa Cruz, Santa Maria da Feira, Santarém, Santiago do Cacém, Santo Tirso, São Brás de Alportel, São João da Madeira, São João da Pesqueira, São Pedro do Sul, Sardoal, Sátão, Seia, Seixal, Serpa, Sertã, Sesimbra, Setúbal, Sever do Vouga, Silves, Sines, Sintra, Soure, Sousel,
    Tábua, Tabuaço, Tarouca, Tavira, Terras de Bouro, Tomar, Tondela, Torre de Moncorvo, Torres Novas, Torres Vedras, Trancoso, Trofa,
    Vagos, Vale de Cambra, Valença, Valongo, Valpaços, Velas, Vendas Novas, Viana do Alentejo, Viana do Castelo, Vidigueira, Vieira do Minho, Vila do Bispo, Vila do Conde, Vila Franca de Xira, Vila Nova de Cerveira, Vila Nova de Famalicão, Vila Nova de Gaia, Vila Nova de Milfontes, Vila Pouca de Aguiar, Vila Real, Vila Real de Santo António, Vila Verde, Vila Viçosa, Vilamoura, Vimioso, Vinhais, Viseu, Vizela, Vouzela`,

  'Cidade fora de Portugal': `
    Abidjan, Abu Dhabi, Acapulco, Acra, Adelaide, Alepo, Alexandria, Alicante, Amã, Amesterdão, Ancara, Antuérpia, Argel, Assunção, Atenas, Atlanta, Auckland, Astana,
    Badajoz, Bagdade, Bali, Baltimore, Bamako, Banguecoque, Barcelona, Basileia, Beirute, Belém, Belfast, Belgrado, Belo Horizonte, Benidorm, Berlim, Berna, Bilbau, Birmingham, Bogotá, Bolonha, Bombaim, Bona, Bordéus, Boston, Brasília, Bratislava, Bristol, Bruges, Bruxelas, Bucareste, Budapeste, Buenos Aires, Burgos,
    Cabul, Cádis, Cairo, Calcutá, Cancún, Cannes, Caracas, Cardiff, Cartagena, Casablanca, Chicago, Cidade do Cabo, Cidade do México, Colónia, Copenhaga, Córdova, Cracóvia, Curitiba,
    Dacar, Dakar, Dallas, Damasco, Denver, Detroit, Díli, Doha, Dortmund, Dresden, Dubai, Dublin, Dubrovnik, Dusseldorf,
    Edimburgo, Essen, Estocolmo, Estrasburgo, Estugarda, Erevan, Eindhoven, Filadélfia, Florença, Florianópolis, Fortaleza, Frankfurt, Fez,
    Gaza, Gdansk, Genebra, Génova, Gijón, Glasgow, Goa, Granada, Gotemburgo, Guadalajara, Guatemala, Guayaquil,
    Haia, Hamburgo, Hanói, Havana, Helsínquia, Hiroshima, Hong Kong, Houston, Huelva, Ibiza, Innsbruck, Istambul, Islamabad, Iquitos, Izmir,
    Jacarta, Jerusalém, Kiev, Las Palmas, Las Vegas, Lausana, Leeds, Leão, Leipzig, Lião, Lille, Lima, Liverpool, Liubliana, Londres, Los Angeles, Luanda, Lucerna, Luxemburgo, Lugano, Lourdes,
    Macau, Madrid, Málaga, Managua, Manaus, Manchester, Manila, Maputo, Marraquexe, Marselha, Meca, Medellín, Melbourne, Mérida, Miami, Milão, Minsk, Mónaco, Montevideu, Montreal, Moscovo, Mumbai, Munique, Múrcia,
    Nagasaki, Nairobi, Nantes, Nápoles, Nashville, Natal, Newcastle, Nice, Nicósia, Nottingham, Nova Deli, Nova Iorque, Nova Orleães, Nuremberga,
    Odessa, Orlando, Osaka, Oslo, Otava, Ourense, Oviedo, Oxford, Olinda, Pádua, Palermo, Palma de Maiorca, Pamplona, Paris, Pequim, Perth, Phoenix, Pisa, Pompeia, Porto Alegre, Praga, Praia, Pretória,
    Quebeque, Quito, Rabat, Ramala, Ravena, Recife, Reiquiavique, Reims, Riade, Riga, Rio de Janeiro, Roma, Rosário, Roterdão,
    Salamanca, Salvador, Salzburgo, Santander, Santiago, Santiago de Compostela, São Francisco, São Paulo, São Petersburgo, São Tomé, Sarajevo, Seattle, Segóvia, Seul, Sevilha, Singapura, Sófia, Sydney, Saragoça,
    Tallinn, Tampa, Tânger, Teerão, Telavive, Tessalónica, Tirana, Tóquio, Toledo, Toronto, Toulouse, Trieste, Trípoli, Tunes, Turim, Tbilisi,
    Utrecht, Valência, Valladolid, Valeta, Vancouver, Varsóvia, Veneza, Verona, Versalhes, Viena, Vigo, Vílnius, Washington, Wellington, Xangai, Zagreb, Zurique`,

  'Fruta, legume ou fruto seco': `
    Abacate, Abacaxi, Abóbora, Açaí, Acelga, Agrião, Aipo, Alcachofra, Alface, Alfarroba, Alho, Alho-francês, Ameixa, Amêndoa, Amendoim, Amora, Ananás, Anona, Arando, Avelã, Azeitona,
    Banana, Batata, Batata-doce, Bergamota, Beringela, Beterraba, Bolota, Brócolos, Beldroega,
    Cacau, Caju, Cana-de-açúcar, Carambola, Castanha, Cebola, Cebolinho, Cenoura, Cereja, Cherovia, Chicória, Chuchu, Clementina, Coco, Coentros, Cogumelo, Courgette, Couve, Couve-flor, Couve-de-bruxelas,
    Damasco, Dióspiro, Durião, Endívia, Ervilha, Escarola, Espargo, Espinafre, Espargos,
    Fava, Feijão, Feijão-verde, Figo, Framboesa, Figo-da-índia, Fisális, Funcho,
    Gengibre, Ginja, Goiaba, Grão, Grão-de-bico, Grelos, Groselha, Granadilha, Graviola,
    Inhame, Jaca, Kiwi, Laranja, Lentilha, Lichia, Lima, Limão, Lombarda, Líchia,
    Maçã, Macadâmia, Mandarina, Mandioca, Manga, Maracujá, Marmelo, Melancia, Melão, Meloa, Milho, Mirtilo, Morango, Medronho,
    Nabiça, Nabo, Nectarina, Nêspera, Noz, Noz-pecã, Oliva, Ora-pro-nóbis, Olho-de-boi, Papaia, Pepino, Pera, Pêra-abacate, Pêssego, Physalis, Pimento, Pinhão, Pistácio, Pitaia, Pomelo, Penca,
    Quiabo, Rabanete, Rábano, Repolho, Romã, Rúcula, Ruibarbo, Rambutão, Salsa, Salsifi, Soja, Sultanas,
    Tâmara, Tamarilho, Tamarindo, Tangerina, Tomate, Toranja, Tremoço, Trufa, Tupinambo, Uva, Vagem, Vagens, Uva-passa`,

  'Comida ou prato': `
    Açorda, Alheira, Almôndegas, Amêijoas, Amêijoas à Bulhão Pato, Arroz, Arroz de pato, Arroz doce, Arroz de marisco, Atum, Azeite, Azeitonas, Aletria, Asas de frango, Azevias,
    Bacalhau, Bacalhau à Brás, Bacalhau com natas, Bacalhau à Gomes de Sá, Bacon, Batatas fritas, Bife, Bifana, Bitoque, Bola de Berlim, Bolacha, Bolo, Bolo-rei, Bolonhesa, Broa, Brigadeiro, Burrito, Baba de camelo, Barriga de freira, Baguete,
    Cabrito, Cachorro, Cachorro-quente, Cachupa, Caldeirada, Caldo verde, Camarão, Canja, Canelones, Caracóis, Carbonara, Caril, Carne, Carne de porco à alentejana, Carne assada, Cataplana, Cereais, Chanfana, Cheesecake, Chocolate, Choco frito, Chouriço, Churrasco, Cozido à portuguesa, Cozido, Crepe, Croissant, Croquete, Costeletas, Cuscuz, Couscous,
    Dobrada, Donut, Dourada, Doce, Doce de ovos, Doce da casa, Doce de abóbora, Dumplings, Empada, Empadão, Enchilada, Ensopado, Entrecosto, Escabeche, Esparguete, Espetada, Esparregado, Estufado, Ervilhas com ovos, Escalopes, Espetadas,
    Farinheira, Farófias, Fajitas, Falafel, Feijoada, Fiambre, Filhós, Filetes, Fondue, Frango, Francesinha, Fricassé, Frango assado, Folhado, Favas com chouriço,
    Gambas, Gaspacho, Gelado, Gelatina, Gnocchi, Gomas, Grão com bacalhau, Guacamole, Guisado, Ginjinha,
    Hambúrguer, Hummus, Iogurte, Iscas, Isca de bacalhau, Jardineira, Lagosta, Lampreia, Lasanha, Leitão, Leitão da Bairrada, Leite-creme, Linguiça, Linguado, Lombo, Lulas, Lulas recheadas, Lentilhas,
    Macarrão, Maionese, Marisco, Marmelada, Massa, Massada, Manteiga, Mexilhões, Migas, Moqueca, Morcela, Mousse, Mousse de chocolate, Muffin, Mel, Moamba,
    Nachos, Natas do céu, Nuggets, Nougat, Noodles, Nhoque, Nata, Nestum, Omelete, Ostras, Ovos, Ovos mexidos, Ovos estrelados, Ovos moles, Ovo, Ovos verdes, Orelha de porco,
    Paella, Panado, Pão, Pão de ló, Pão com chouriço, Panquecas, Pastel de nata, Pastel de bacalhau, Pastéis de Belém, Pataniscas, Papas, Peixe, Peixinhos da horta, Pezinhos de coentrada, Picanha, Pipocas, Piza, Pizza, Polvo, Polvo à lagareiro, Prego, Presunto, Pudim, Puré, Perna de frango, Pica-pau,
    Queijada, Queijo, Queques, Quiche, Rabanadas, Ramen, Raviolis, Ravioli, Risoto, Risotto, Rissóis, Rissol, Rojões, Rolo de carne, Rabo de boi, Robalo,
    Salada, Salada russa, Salada de frutas, Salame, Salmão, Salsicha, Sandes, Sanduíche, Sardinhas, Sardinhas assadas, Sopa, Sopa da pedra, Sonhos, Suspiro, Sushi, Sashimi, Strogonoff, Serradura, Semifrio,
    Tacos, Tagliatelle, Tarte, Tiramisu, Torrada, Torta, Tortilha, Tosta, Tosta mista, Toucinho do céu, Tripas, Trufas, Tripas à moda do Porto, Tempura,
    Vitela, Vieiras, Vichyssoise, Vinagrete, Vitela assada, Vol-au-vent, Wrap, Xarém`,

  Profissão: `
    Advogado, Agente imobiliário, Agricultor, Agente da polícia, Alfaiate, Analista, Animador, Antropólogo, Apicultor, Apresentador, Arqueólogo, Arquiteto, Artesão, Artista, Assistente social, Astronauta, Astrónomo, Ator, Atriz, Autor, Auditor, Árbitro, Atleta,
    Babysitter, Bailarina, Bailarino, Bancário, Banqueiro, Barbeiro, Barman, Barista, Bibliotecário, Biólogo, Bispo, Bombeiro, Bordadeira, Boxeur, Biomédico,
    Cabeleireiro, Caixa de supermercado, Calceteiro, Camionista, Canalizador, Cantor, Carpinteiro, Carteiro, Catequista, Ceramista, Chef, Cientista, Cineasta, Cirurgião, Coveiro, Comediante, Comentador, Comerciante, Comissário de bordo, Compositor, Condutor, Consultor, Contabilista, Costureira, Cozinheiro, Cuidador, Ciclista,
    Dançarino, Decorador, Dentista, Deputado, Desenhador, Designer, Detetive, Diplomata, Diretor, DJ, Domador, Doméstica, Dermatologista, Desportista,
    Economista, Editor, Educador de infância, Educadora, Eletricista, Embaixador, Empregado de mesa, Empregada doméstica, Empresário, Enfermeiro, Engenheiro, Escritor, Escultor, Espião, Esteticista, Estilista, Escriturário, Estafeta,
    Farmacêutico, Ferreiro, Físico, Fisioterapeuta, Florista, Fotógrafo, Funcionário público, Futebolista, Fadista, Feirante, Filósofo, Fiscal, Faroleiro,
    Geógrafo, Geólogo, Gerente, Gestor, Guarda, Guarda-noturno, Guarda-redes, Guia turístico, Guionista, Guitarrista, Ginasta, Ginecologista, Geriatra,
    Historiador, Humorista, Hospedeira, Ilustrador, Informático, Investigador, Inspetor, Instrutor, Intérprete, Influencer, Influenciador, Imobiliário,
    Jardineiro, Joalheiro, Jogador, Jornalista, Juiz, Juíza, Lavador, Lavrador, Leiteiro, Lenhador, Limpa-chaminés, Livreiro, Locutor, Lojista, Logopedista, Linguista, Lavadeira, Leiloeiro,
    Maestro, Mágico, Manicura, Maquilhador, Maquinista, Marceneiro, Marinheiro, Massagista, Matemático, Mecânico, Médico, Meteorologista, Militar, Mineiro, Ministro, Modelo, Motorista, Músico, Moleiro, Merceeiro, Motoboy,
    Nadador, Nadador-salvador, Notário, Nutricionista, Neurologista, Navegador, Neurocirurgião, Negociante,
    Oculista, Oftalmologista, Oleiro, Operador de caixa, Operário, Ourives, Ortopedista, Oficial, Orador, Obstetra, Otorrino,
    Padeiro, Padre, Palhaço, Pasteleiro, Pastor, Pediatra, Pedreiro, Pescador, Piloto, Pintor, Polícia, Político, Porteiro, Presidente, Procurador, Professor, Programador, Psicólogo, Psiquiatra, Publicitário, Produtor, Podologista, Pianista, Peixeiro, Poeta,
    Químico, Quiroprático, Realizador, Rececionista, Repórter, Relojoeiro, Radialista, Reitor, Radiologista, Revisor,
    Sapateiro, Secretária, Segurança, Serralheiro, Sociólogo, Soldado, Solicitador, Sommelier, Socorrista, Soldador, Sacerdote, Senador,
    Talhante, Tatuador, Taxista, Técnico, Telefonista, Terapeuta, Tradutor, Treinador, Toureiro, Trolha, Tratador, Tesoureiro, Topógrafo,
    Vendedor, Veterinário, Vigilante, Violinista, Vidreiro, Vigia, Vereador, Vidente, Vinicultor, Varredor`,

  'Objeto da casa': `
    Abajur, Abre-latas, Alguidar, Almofada, Aquecedor, Armário, Aspirador, Assadeira, Avental, Aparador, Agrafador, Apagador, Alicate, Agulha, Açucareiro, Ambientador,
    Balança, Balde, Banco, Banheira, Batedeira, Baú, Beliche, Berço, Bidé, Bule, Bengaleiro, Biombo, Berbequim, Bacia, Boião, Borracha, Botão,
    Cabide, Cadeira, Cadeirão, Cafeteira, Caixote do lixo, Caixa, Cama, Candeeiro, Caneca, Caneta, Cesto, Chaleira, Chave, Chávena, Chuveiro, Cinzeiro, Cobertor, Colchão, Colher, Cómoda, Computador, Copo, Corda da roupa, Cortina, Cofre, Comando, Concha, Coador, Calendário, Carregador,
    Despertador, Detergente, Dispensador, Disco, Dicionário, DVD, Dado, Desentupidor, Desumidificador, Dossiê, Edredão, Escada, Escadote, Escorredor, Escova, Escova de dentes, Esfregona, Espelho, Esponja, Estante, Esquentador, Estendal, Extintor, Espremedor, Esfregão, Ecrã, Espátula, Envelope,
    Faca, Ferro de engomar, Fogão, Forno, Frasco, Frigideira, Frigorífico, Fósforos, Fronha, Faqueiro, Ficha, Fita-cola, Fruteira, Forma, Funil,
    Garfo, Garrafa, Garrafão, Gaveta, Gravador, Grelhador, Guarda-fatos, Guarda-chuva, Guardanapo, Guarda-roupa, Globo, Grelha, Gira-discos, Galheteiro,
    Interruptor, Impressora, Isqueiro, Íman, Incenso, Jarra, Jarro, Janela, Lâmpada, Lápis, Lareira, Lava-loiça, Lavatório, Lençol, Lixívia, Livro, Lanterna, Leque, Lustre, Luz, Leitor de DVD,
    Máquina de lavar, Máquina de café, Martelo, Mesa, Mesa de cabeceira, Micro-ondas, Moldura, Móvel, Manta, Mala, Molas da roupa, Mola, Mochila, Moinho, Maçaneta, Maçarico,
    Naperon, Novelo, Navalha, Necessaire, Óculos, Ovo de costura, Ornamento, Oratório, Oleado, Panela, Pano, Papel higiénico, Passador, Pente, Pia, Piaçaba, Pires, Pincel, Porta, Prateleira, Prato, Poltrona, Pá, Peluche, Persiana, Piano, Pilha, Planta, Pinça, Puxador, Panela de pressão,
    Quadro, Quinquilharia, Rádio, Ralador, Relógio, Rolo da massa, Rede, Régua, Robô de cozinha, Router, Resguardo, Retrato, Roupeiro, Radiador, Regador, Rodo, Saboneteira, Sabonete, Saca-rolhas, Saladeira, Saleiro, Sanita, Sapateira, Secador, Secretária, Sofá, Saco, Serrote, Serra, Sino, Sertã, Salva,
    Tábua de passar, Tábua, Tacho, Talheres, Tapete, Telefone, Telemóvel, Televisão, Terrina, Tesoura, Toalha, Toalheiro, Torneira, Torradeira, Travessa, Tomada, Termómetro, Tabuleiro, Toalhete, Torradeira elétrica,
    Vassoura, Vela, Ventilador, Ventoinha, Vaso, Vidro, Varão, Videogravador, Verniz, Varinha mágica`,

  Desporto: `
    Aeróbica, Alpinismo, Andebol, Artes marciais, Atletismo, Automobilismo, Aikido, Arco, Asa-delta, Apneia, Aquatlo, Autocross,
    Badminton, Basebol, Basquetebol, Bilhar, Bodyboard, Bowling, Boxe, BTT, BMX, Boccia, Balonismo, Ballet, Bobsleigh, Biatlo,
    Canoagem, Capoeira, Ciclismo, Corrida, Críquete, Crossfit, Curling, Caça, Caminhada, Canyoning, Ciclocrosse, Corta-mato, Culturismo, Canicross,
    Dança, Dardos, Decatlo, Downhill, Duatlo, Dança desportiva, Dressage, Equitação, Escalada, Esgrima, Esqui, Esqui aquático, E-sports, Enduro, Espeleologia,
    Futebol, Futebol americano, Futebol de praia, Futsal, Fórmula 1, Fitness, Frisbee, Futevólei, Florete, Golfe, Ginástica, Ginástica rítmica, Ginástica artística, Ginástica acrobática, Goalball,
    Halterofilismo, Hipismo, Hóquei, Hóquei em patins, Hóquei no gelo, Ioga, Ironman, Iatismo, Judo, Jiu-jitsu, Jogging, Karaté, Karting, Kickboxing, Kitesurf,
    Luta, Luta livre, Lançamento do peso, Lançamento do dardo, Lançamento do disco, Lacrosse, Luta greco-romana, Maratona, Mergulho, Montanhismo, Motociclismo, Motocross, Minigolfe, Meia-maratona, Marcha, Musculação, Muay thai, MotoGP, Matraquilhos,
    Natação, Natação sincronizada, Natação artística, Ninjutsu, Netball, Nado livre, Orientação, Óquei, Padel, Parapente, Paraquedismo, Patinagem, Patinagem artística, Patinagem no gelo, Pentatlo, Pesca, Pilates, Polo, Polo aquático, Petanca, Pingue-pongue, Parkour, Paintball,
    Râguebi, Rali, Remo, Rugby, Rapel, Rafting, Raquetebol, Salto em altura, Salto em comprimento, Salto à vara, Skate, Snowboard, Surf, Squash, Sumo, Stand up paddle, Snooker, Skateboard, Saltos para a água, Softbol, Surfe,
    Taekwondo, Ténis, Ténis de mesa, Tiro, Tiro ao alvo, Tiro com arco, Triatlo, Trampolim, Trail, Triplo salto, Trekking, Vela, Voleibol, Vólei, Voleibol de praia, Voo livre, Wakeboard, Windsurf, Xadrez, Zumba`,

  Cor: `
    Amarelo, Amarelo torrado, Anil, Azul, Azul-bebé, Azul-marinho, Azul-turquesa, Azul-celeste, Âmbar, Ametista, Amarelo-canário, Antracite,
    Branco, Bege, Bordô, Bronze, Beringela, Bordeaux, Branco-sujo, Castanho, Cinzento, Creme, Cor-de-laranja, Cor-de-rosa, Cobre, Carmim, Caramelo, Ciano, Coral, Caqui, Chocolate, Carmesim,
    Dourado, Escarlate, Esmeralda, Encarnado, Ébano, Fúcsia, Ferrugem, Grená, Gelo, Laranja, Lilás, Lavanda, Lima, Lima-limão, Magenta, Marfim, Mostarda, Malva, Mel, Marsala,
    Negro, Nude, Neon, Ocre, Ouro, Oliva, Prateado, Preto, Púrpura, Pérola, Pêssego, Rosa, Roxo, Rosa-choque, Rubi, Rosa-velho, Rosa-bebé, Ruivo, Salmão, Safira, Sépia, Sangue,
    Turquesa, Terracota, Tijolo, Verde, Verde-água, Verde-alface, Verde-garrafa, Verde-azeitona, Verde-lima, Vermelho, Violeta, Vinho, Verde-musgo`,

  'Peça de roupa ou acessório': `
    Anoraque, Avental, Anel, Alpercatas, Aliança, Agasalho, Alças, Blusa, Blusão, Boina, Bolsa, Boné, Botas, Boxers, Biquíni, Bermudas, Brincos, Bata, Body, Botins, Bandolete, Babygrow, Bikini,
    Cachecol, Calças, Calças de ganga, Calções, Camisa, Camisa de noite, Camisola, Camisola interior, Capa, Casaco, Casaco de peles, Chapéu, Chinelos, Cinto, Colar, Colete, Collants, Corpete, Cuecas, Capuz, Calçado, Cachucho, Cardigã, Chuteiras,
    Echarpe, Espartilho, Estola, Elástico, Fato, Fato de banho, Fato de treino, Fato-macaco, Farda, Fralda, Faixa, Fio dental, Fio, Fita, Galochas, Gabardine, Gola, Gorro, Gravata, Gola alta, Gibão, Ganga, Impermeável, Jardineiras, Jeans, Kispo, Kilt,
    Laço, Leggings, Lenço, Luvas, Ligas, Lingerie, Licra, Mala, Macacão, Malha, Meias, Minissaia, Mocassins, Mochila, Manto, Maiô, Meias de vidro, Máscara,
    Óculos, Óculos de sol, Overall, Pantufas, Parka, Pijama, Polo, Poncho, Pulôver, Pulseira, Peúgas, Pullover, Pashmina, Pala, Robe, Roupão, Roupa interior, Relógio, Romeira,
    Saia, Saia-calça, Saltos altos, Sandálias, Sapatilhas, Sapatos, Smoking, Sobretudo, Soutien, Sutiã, Suspensórios, Sweatshirt, Socas, Sabrinas, Samarra, Sweat, Sari,
    T-shirt, Ténis, Toga, Top, Touca, Tanga, Tiara, Turbante, Túnica, Tailleur, Tamancos, Véu, Vestido, Vestido de noiva, Viseira, Xaile, Vestido comprido`,

  'Parte do corpo': `
    Abdómen, Anca, Antebraço, Ânus, Artéria, Axila, Apêndice, Articulação, Amígdalas, Barba, Barriga, Barriga da perna, Bexiga, Bigode, Boca, Bochecha, Braço, Baço, Brônquios, Bíceps, Bacia,
    Cabeça, Cabelo, Calcanhar, Canela, Cara, Cérebro, Céu da boca, Cintura, Clavícula, Coluna, Coração, Costas, Costelas, Cotovelo, Coxa, Crânio, Córnea, Cóccix, Cerebelo,
    Dedo, Dedo do pé, Dedo mindinho, Dente, Diafragma, Duodeno, Dorso, Derme, Dentadura, Esófago, Estômago, Esterno, Escápula, Esqueleto, Epiderme, Estribo, Espinha, Espádua,
    Face, Fémur, Fígado, Fíbula, Fossas nasais, Falange, Faringe, Garganta, Gengiva, Glúteos, Glândula, Globo ocular, Gémeos, Genitais, Intestino, Íris, Intestino delgado, Intestino grosso, Ílion, Indicador, Joelho,
    Lábio, Laringe, Língua, Lombar, Lóbulo, Lombo, Ligamento, Mama, Mamilo, Mandíbula, Mão, Maxilar, Medula, Meniscos, Mindinho, Músculo, Maçãs do rosto, Molar,
    Nádegas, Narina, Nariz, Nervo, Nuca, Nó dos dedos, Neurónio, Olho, Ombro, Omoplata, Orelha, Osso, Ouvido, Ovário, Órgão,
    Palato, Pálpebra, Pâncreas, Pé, Peito, Pele, Perna, Pescoço, Pestana, Polegar, Pulmão, Pulso, Pupila, Panturrilha, Planta do pé, Palma da mão, Pelve, Próstata, Pénis, Perónio,
    Queixo, Quadril, Rabo, Retina, Rim, Rins, Rosto, Rótula, Rádio, Reto, Sobrancelha, Sangue, Seio, Sovaco, Sacro, Siso, Testa, Testículo, Tíbia, Tórax, Tornozelo, Traqueia, Tríceps, Tendão, Tendão de Aquiles, Tímpano, Tronco, Tiroide,
    Umbigo, Unha, Úmero, Útero, Veia, Vértebra, Vesícula, Vagina, Ventre, Vulva`,

  'Instrumento musical': `
    Acordeão, Adufe, Alaúde, Alfaia, Agogô, Bandolim, Bateria, Berimbau, Bombo, Banjo, Baixo, Bongo, Balalaica, Bumbo, Braguesa, Bombardino, Cavaquinho, Clarinete, Contrabaixo, Cravo, Castanholas, Concertina, Corneta, Cítara, Caixa, Caixa de rufo, Címbalos, Congas, Campainha, Chocalho, Cordofone,
    Djembé, Didgeridoo, Dulcimer, Duduk, Ferrinhos, Flauta, Flauta de bisel, Flauta transversal, Flautim, Fagote, Fole, Gaita de foles, Gaita, Gaita de beiços, Guitarra, Guitarra elétrica, Guitarra portuguesa, Gongo, Guizos, Harpa, Harmónica, Lira, Maracas, Marimba, Metalofone, Melódica, Órgão, Oboé, Ocarina, Órgão de tubos, Piano, Pandeireta, Pratos, Pandeiro, Pífaro, Piano de cauda, Reco-reco, Rabeca, Requinta, Rabecão, Saxofone, Sino, Sintetizador, Sitar, Sanfona, Saxofone alto, Tambor, Tamborim, Triângulo, Trombone, Trompete, Trompa, Tuba, Teclado, Tímpanos, Timbales, Ukulele, Viola, Violino, Violoncelo, Violão, Vibrafone, Viola de arco, Viola da gamba, Xilofone, Vuvuzela`,

  Bebida: `
    Água, Água com gás, Água tónica, Aguardente, Amarguinha, Aperol, Absinto, Água de coco, Amêndoa amarga, Abatanado, Batido, Bagaço, Brandy, Bourbon, Bica, Beirão, Batida de coco, Bloody Mary, Café, Café com leite, Caipirinha, Cerveja, Champanhe, Chá, Chá gelado, Chocolate quente, Cidra, Coca-Cola, Cocktail, Conhaque, Capuccino, Cappuccino, Cachaça, Compal, Carioca, Cevada, Cosmopolitan, Cuba livre, Capilé,
    Descafeinado, Daiquiri, Digestivo, Expresso, Espumante, Energética, Eristoff, Fanta, Frapê, Frappuccino, Favaios, Fernet, Frize, Galão, Garoto, Gasosa, Ginja, Ginjinha, Gin, Gin tónico, Groselha, Guaraná, Gatorade, Grappa, Granizado, Ginger ale, Hidromel, Iced tea, Ice tea, Iogurte líquido, Infusão, Irish coffee, Imperial, Jeropiga, Kima, Kombucha,
    Leite, Licor, Licor Beirão, Limonada, Laranjada, Leite com chocolate, Leite de soja, Lambrusco, Leite achocolatado, Lúcia-lima, Macieira, Margarita, Martini, Mojito, Moscatel, Meia de leite, Mate, Milkshake, Monster, Mazagran, Medronho,
    Nespresso, Néctar, Nesquik, Nestea, Néctar de pêssego, Orangina, Oporto, Ovomaltine, Orchata, Pepsi, Ponche, Poncha, Piña colada, Porto, Porto tónico, Pisco, Pingo, Pedras, Prosecco, Panaché, Pisang Ambon, Refrigerante, Rum, Red Bull, Rosé, Ricard, Ristretto, Root beer, Sagres, Sumo, Sangria, Sidra, Sumol, Saké, Sumo de laranja, Sumo natural, Smoothie, Sprite, Soda, Super Bock, Safari, Schweppes, Shandy,
    Tequila, Tisana, Trina, Tónica, Triple sec, Tinto, Tang, Tom Collins, Tequila sunrise, Vinho, Vinho branco, Vinho do Porto, Vinho tinto, Vinho verde, Vodka, Vermute, Vinho quente, Verde, Vimeiro, Whisky, Uísque, Vitalis`,

  'Meio de transporte': `
    Autocarro, Automóvel, Avião, Ambulância, Avioneta, Autocaravana, Asa-delta, Aerobarco, Barco, Bicicleta, Balão, Barco à vela, Burro, Balsa, Bote, Barco a remos, Bicicleta elétrica, Batelão, Barcaça, Cacilheiro, Camião, Camioneta, Canoa, Caravela, Carro, Carrinha, Carroça, Cavalo, Comboio, Charrete, Caravana, Carro elétrico, Cruzeiro, Caiaque, Catamarã, Camelo, Carrinho de mão, Coche, Cadeira de rodas, Carruagem,
    Elétrico, Elevador, Empilhador, Escuna, Escada rolante, Ferry, Ferryboat, Foguetão, Funicular, Fragata, Furgoneta, Foguete, Gôndola, Galera, Galeão, Grua, Helicóptero, Hidroavião, Iate, Intercidades, Intercity, Jangada, Jipe, Jato, Lancha, Limusina, Locomotiva, Lambreta, Liteira, Metro, Mota, Motocicleta, Motorizada, Monociclo, Monotrilho, Moto, Moto de água, Minibus, Moto-quatro, Metropolitano,
    Navio, Nave espacial, Nau, Ónibus, Ovni, Omnibus, Petroleiro, Patins, Planador, Paraquedas, Parapente, Porta-aviões, Pick-up, Paquete, Patins em linha, Reboque, Retroescavadora, Riquexó, Rebocador, Rolls-Royce, Skate, Submarino, Segway, Scooter, Semirreboque, Sidecar, Táxi, Teleférico, Trator, Trenó, Triciclo, Trotinete, Tuk-tuk, Trotinete elétrica, TGV, Traineira, Transatlântico, Veleiro, Vespa, Vaivém, Van, Viatura, Veículo, Uber, Zepelim`,

  Marca: `
    Adidas, Amazon, Apple, Asus, Audi, Auchan, Armani, Alfa Romeo, Aldi, Alcatel, Airbnb, Ariel, Acer, Burberry, BMW, Bic, Bosch, Bershka, Benetton, Boeing, Bimbo, Barbie, Braun, Burger King, Balenciaga, Canon, Casio, Chanel, Citroën, Coca-Cola, Continente, Colgate, Calvin Klein, Compal, Chicco, Converse, CTT, Cartier, Chevrolet, CUF, Delta, Dacia, Danone, Dell, Dior, Disney, Dolce & Gabbana, Dove, Duracell, Doritos, Domino's, Diesel, Decathlon, EDP, Ericsson, Emporio Armani, Epson, eBay, Electrolux, Eastpak, Evax, Ecco, Facebook, Fiat, Ferrari, Fila, Ford, Fnac, Fanta, Fairy, Fujifilm, Ferrero Rocher, Foot Locker, Google, Gucci, Galp, Gillette, Gant, Garnier, Guess, Goodyear, Garmin, Guloso, Glovo, GoPro,
    H&M, Honda, Huawei, Heinz, HP, Heineken, Hermès, Hyundai, Hugo Boss, Ikea, Instagram, Intel, IBM, Iglo, Intermarché, Intimissimi, Iveco, iPhone, Jaguar, Jeep, JBL, Kellogg's, Kia, KFC, Lacoste, Lego, Levi's, LG, Lidl, Louis Vuitton, L'Oréal, Lamborghini, Lancia, Land Rover, Lexus, Lays, Logitech, Lenovo, Lipton, Lancôme, Leroy Merlin, Licor Beirão, Luso, Maserati, Mango, Mazda, McDonald's, Mercedes, Microsoft, Milka, Mimosa, Mitsubishi, Moche, Motorola, Meo, Michelin, Mini, Mastercard, Mercadona, Milaneza, Massimo Dutti, Nike, Nestlé, Netflix, Nescafé, Nespresso, Nintendo, Nissan, Nivea, Nokia, NOS, Nutella, New Balance, Nikon, Nobre, Olá, Omega, Opel, Oreo, Oral-B, Oysho, Olympus, Old Spice, Osram, Omo, Odisseias,
    Pandora, Panasonic, Pepsi, Peugeot, Philips, Pingo Doce, Pizza Hut, Porsche, Prada, Primark, Pringles, Puma, Parfois, PlayStation, Pull & Bear, Pantene, PayPal, Persil, Prio, Quaker, Ralph Lauren, Ray-Ban, Red Bull, Reebok, Renault, Repsol, Rolex, Rolls-Royce, Rowenta, Rexona, Revlon, Renova, Ritz, Ryanair, Radio Popular, Samsung, Sagres, Seat, Sephora, Shell, Siemens, Skoda, Sony, Sport Zone, Sprite, Springfield, Starbucks, Subaru, Super Bock, Suzuki, Swatch, Sonae, Spotify, Stradivarius, Skechers, Sumol, Sanjo, Smart,
    TAP, Tesla, Tommy Hilfiger, Toyota, Toshiba, Timberland, TikTok, Twitter, Tupperware, Tefal, Trivago, Tampax, Temu, Tide, Tic Tac, Uniqlo, Vans, Versace, Visa, Vodafone, Volkswagen, Volvo, Vista Alegre, Victoria's Secret, Viber, Vaseline, Vulcano, Viarco, Vinted, Xiaomi, YouTube, Zara`,

  'Flor, árvore ou planta': `
    Açucena, Alecrim, Alfazema, Amendoeira, Amor-perfeito, Azálea, Azinheira, Acácia, Alfarrobeira, Antúrio, Aloé vera, Abeto, Avenca, Amoreira, Arruda, Azevinho, Begónia, Bambu, Bonsai, Buganvília, Boldo, Baobá, Bétula, Buxo, Boca-de-lobo, Beladona, Cacto, Cato, Camélia, Camomila, Castanheiro, Carvalho, Cedro, Cerejeira, Cipreste, Cravo, Crisântemo, Carqueja, Choupo, Cravina, Cidreira, Ciclame, Dália, Dente-de-leão, Dama-da-noite, Dedaleira, Dragoeiro, Damasqueiro, Erva-cidreira, Estrelícia, Eucalipto, Esteva, Erva-doce, Espada-de-são-jorge, Edelvaisse, Figueira, Freixo, Faia, Feto, Frésia, Flor de lótus, Fúcsia, Gardénia, Gerânio, Gerbera, Giesta, Girassol, Gladíolo, Glicínia, Ginkgo, Hera, Hibisco, Hortelã, Hortênsia, Íris, Impatiens, Ipê, Jacarandá, Jacinto, Jarro, Jasmim, Laranjeira, Lavanda, Limoeiro, Lírio, Loureiro, Lilás, Lótus, Louro, Lúcia-lima, Magnólia, Malmequer, Macieira, Manjerico, Manjericão, Margarida, Menta, Mimosa, Murta, Malva, Musgo, Medronheiro, Marmeleiro, Narciso, Nenúfar, Nogueira, Nespereira, Nardo, Oliveira, Orquídea, Orégãos, Onze-horas, Olmo, Ortiga, Palmeira, Papoila, Pereira, Petúnia, Pessegueiro, Pinheiro, Plátano, Peónia, Poejo, Prímula, Pinheiro-manso, Rosa, Roseira, Rosmaninho, Romãzeira, Rododendro, Rosa-brava, Ranúnculo, Salgueiro, Salva, Sobreiro, Sequoia, Sardinheira, Suculenta, Salsa, Sálvia, Sabugueiro, Tília, Tomilho, Trevo, Tulipa, Tojo, Tangerineira, Teixo, Trepadeira, Urtiga, Urze, Verbena, Videira, Violeta, Vinha, Vime, Visco, Zimbro`,
};

/** nome da categoria -> lista de palavras */
const dicionario = Object.fromEntries(
  Object.entries(listas).map(([nome, texto]) => [nome, [...new Set(texto.split(',').map((w) => w.trim()).filter(Boolean))]])
);

// respostas que também contam noutra categoria
dicionario['Comida ou prato'].push(...dicionario['Fruta, legume ou fruto seco']);
dicionario['Instrumento musical'].push('Pratos');

module.exports = dicionario;

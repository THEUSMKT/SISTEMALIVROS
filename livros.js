// Um item por livro. O "id" nunca pode repetir (1 a 21) e tem de bater com o total no banco.
// foto: capa (da internet). verso: contracapa (vazio = sem botão "Ver verso").
// reserva: foto guardada na pasta livros/, usada se a da internet falhar.
window.LIVROS = [
  {
    "id": 1,
    "titulo": "A Boa Sorte",
    "autor": "Álex Rovira Celma e Fernando Trías de Bes",
    "resumo": "Uma fábula curta: dois cavaleiros saem em busca de um trevo mágico, e só um entende como a boa sorte funciona.",
    "ajuda": "Sorte não é só esperar: é preparar o terreno. Escolha um sonho e faça hoje o primeiro preparo.",
    "foto": "https://m.media-amazon.com/images/I/61zKgxjwnPL._SL700_.jpg",
    "reserva": "livros/01.jpg",
    "verso": ""
  },
  {
    "id": 2,
    "titulo": "O Monge que Vendeu sua Ferrari",
    "autor": "Robin Sharma",
    "resumo": "A história de um advogado rico e esgotado que larga tudo, vai à Índia e volta com lições para viver melhor.",
    "ajuda": "Ensina disciplina, propósito e bom uso do tempo. Teste criando um hábito pequeno e repetindo todo dia.",
    "foto": "https://m.media-amazon.com/images/I/91EkK5xQWrL._SL700_.jpg",
    "reserva": "livros/02.jpg",
    "verso": "https://m.media-amazon.com/images/I/81Si3svBqXL._SL700_.jpg"
  },
  {
    "id": 3,
    "titulo": "Os 4 Segredos do Sucesso",
    "autor": "John C. Maxwell",
    "resumo": "Um dos autores mais conhecidos sobre liderança fala de quatro áreas: liderança, capacitação, atitude e relacionamentos.",
    "ajuda": "Bom para liderar um trabalho em grupo, um time ou, mais tarde, uma equipe no emprego.",
    "foto": "https://m.media-amazon.com/images/I/81tmzWcGhzL._SL700_.jpg",
    "reserva": "livros/03.jpg",
    "verso": ""
  },
  {
    "id": 4,
    "titulo": "Quebrando os Limites",
    "autor": "Carol Barcellos",
    "resumo": "A jornalista, que nunca foi atleta, conta como encarou ultramaratona no deserto, corrida no Polo Norte e outros desafios.",
    "ajuda": "Para quem tem medo de tentar. Escolha um desafio que você vem adiando e dê o primeiro passo.",
    "foto": "https://m.media-amazon.com/images/I/81VHnLcDVcL._SL700_.jpg",
    "reserva": "livros/04.jpg",
    "verso": "https://m.media-amazon.com/images/I/91M0o1z3TgL._SL700_.jpg"
  },
  {
    "id": 5,
    "titulo": "Pais e Filhos",
    "autor": "Augusto Cury",
    "resumo": "Sobre como construir um diálogo saudável e relações melhores dentro de casa.",
    "ajuda": "Ajuda a falar e a ouvir sem briga. Experimente puxar uma conversa de verdade em casa, sem o celular.",
    "foto": "https://m.media-amazon.com/images/I/61vIOOOXHxL._SL700_.jpg",
    "reserva": "livros/05.jpg",
    "verso": "https://m.media-amazon.com/images/I/6180IPM5wnL._SL700_.jpg"
  },
  {
    "id": 6,
    "titulo": "Despertar Inspirado",
    "autor": "Clóvis de Barros Filho e Monja Coen",
    "resumo": "Um filósofo e uma monja zen: 40 reflexões que nasceram de um programa ao vivo às 6h da manhã.",
    "ajuda": "Leia um tema por vez: ajuda a parar, pensar e começar o dia com mais clareza.",
    "foto": "https://m.media-amazon.com/images/I/610UsLOZ1+L._SL700_.jpg",
    "reserva": "livros/06.jpg",
    "verso": "https://m.media-amazon.com/images/I/61v7bkg7n6L._SL700_.jpg"
  },
  {
    "id": 7,
    "titulo": "Uma Trufa e… 1000 Lojas Depois!",
    "autor": "Alexandre Tadeu da Costa",
    "resumo": "O fundador da Cacau Show conta como começou aos 17 anos e construiu uma enorme rede de lojas de chocolate.",
    "ajuda": "Dá para começar jovem e pequeno. Leia pensando: o que eu já poderia criar ou vender hoje?",
    "foto": "https://m.media-amazon.com/images/I/81BBAFShftL._SL700_.jpg",
    "reserva": "livros/07.jpg",
    "verso": ""
  },
  {
    "id": 8,
    "titulo": "Sucesso sem Vergonha",
    "autor": "Everaldo Rodrigues",
    "resumo": "Fala de sucesso na vida toda, não só no dinheiro: autoconfiança, limites, pontos fortes e marketing pessoal.",
    "ajuda": "Para quem se sabota achando que não consegue. Comece anotando três pontos fortes seus.",
    "foto": "https://m.media-amazon.com/images/I/61ykSEyHwfL._SL700_.jpg",
    "reserva": "livros/08.jpg",
    "verso": ""
  },
  {
    "id": 9,
    "titulo": "Desbloqueie o Poder da Sua Mente",
    "autor": "Michael Arruda",
    "resumo": "Um especialista em hipnose explica como a mente e o subconsciente influenciam medos e decisões.",
    "ajuda": "Para entender o que trava você, como timidez e insegurança, e observar melhor os próprios pensamentos.",
    "foto": "https://m.media-amazon.com/images/I/91zFLdx3DyL._SL700_.jpg",
    "reserva": "livros/09.jpg",
    "verso": "https://m.media-amazon.com/images/I/81ERvJl1UvL._SL700_.jpg"
  },
  {
    "id": 10,
    "titulo": "Você: a Alma do Negócio",
    "autor": "Roberto Shinyashiki",
    "resumo": "Caminhos para construir uma carreira de sucesso e uma vida completa.",
    "ajuda": "Mostra que o principal projeto é você. Bom para começar a pensar em profissão e no que quer melhorar.",
    "foto": "https://cdn.awsli.com.br/2500x2500/2653/2653452/produto/237111782/_va_8061-j38doqdhb9.jpg",
    "reserva": "livros/10.jpg",
    "verso": ""
  },
  {
    "id": 11,
    "titulo": "História de Vida e de Superação",
    "autor": "Nedir Luís Marchioro (exemplar 1 de 2)",
    "resumo": "Autobiografia de um menino da roça que tinha estudado só até a 4ª série, voltou à escola aos 28 anos e virou líder e empresário.",
    "ajuda": "Mostra que o estudo muda a vida e que nunca é tarde. Inspiração para não desistir quando o começo é difícil.",
    "foto": "https://m.media-amazon.com/images/I/81eBho8n8qL._SL700_.jpg",
    "reserva": "livros/11.jpg",
    "verso": ""
  },
  {
    "id": 12,
    "titulo": "História de Vida e de Superação",
    "autor": "Nedir Luís Marchioro (exemplar 2 de 2)",
    "resumo": "Autobiografia de um menino da roça que tinha estudado só até a 4ª série, voltou à escola aos 28 anos e virou líder e empresário.",
    "ajuda": "Mostra que o estudo muda a vida e que nunca é tarde. Inspiração para não desistir quando o começo é difícil.",
    "foto": "https://m.media-amazon.com/images/I/81eBho8n8qL._SL700_.jpg",
    "reserva": "livros/12.jpg",
    "verso": ""
  },
  {
    "id": 13,
    "titulo": "Chaves para o Primeiro Milhão",
    "autor": "Anderson Luíz",
    "resumo": "O autor conta o passo a passo que usou e fala do que, segundo ele, a escola não ensina sobre dinheiro.",
    "ajuda": "Para começar cedo a pensar em dinheiro e planejamento. Não existe mágica: exige estudo e paciência.",
    "foto": "https://static.estantevirtual.com.br/book/00/U0G-9380-000/U0G-9380-000_detail1.jpg",
    "reserva": "livros/13.jpg",
    "verso": ""
  },
  {
    "id": 14,
    "titulo": "Investimentos Inteligentes",
    "autor": "Gustavo Cerbasi",
    "resumo": "Um dos autores de finanças mais conhecidos do Brasil explica como fazer o dinheiro render com segurança.",
    "ajuda": "Aprenda antes de ter muito: guarde uma parte do que recebe e entenda como o dinheiro pode crescer.",
    "foto": "https://m.media-amazon.com/images/I/81Htd43L3KL._SL700_.jpg",
    "reserva": "livros/14.jpg",
    "verso": ""
  },
  {
    "id": 15,
    "titulo": "IPO Pessoal",
    "autor": "Ricardo Bellino",
    "resumo": "Como transformar o seu nome e a sua reputação em uma marca de valor.",
    "ajuda": "O que você posta e como você age já formam sua imagem. Cuidar dela desde agora abre portas.",
    "foto": "https://m.media-amazon.com/images/I/61K9kWJO6OL._SL700_.jpg",
    "reserva": "livros/15.jpg",
    "verso": "https://m.media-amazon.com/images/I/61YpMeKqBYL._SL700_.jpg"
  },
  {
    "id": 16,
    "titulo": "O Sistema Amazon",
    "autor": "Ram Charan e Julia Yang",
    "resumo": "Os seis fundamentos de gestão da Amazon, como foco no cliente, talentos, dados e invenção.",
    "ajuda": "Para quem quer criar um negócio ou projeto: pense primeiro em quem vai usar e meça o que dá certo.",
    "foto": "https://m.media-amazon.com/images/I/91DBbju3FAL._SL700_.jpg",
    "reserva": "livros/16.jpg",
    "verso": "https://pdlibrosbra.cdnstatics2.com/usuaris/libros/thumbs/fec1c92e-27e7-4505-8af7-4f8b0aaadced/m_175_310/9786555351736_foto_instagram5.webp"
  },
  {
    "id": 17,
    "titulo": "As Cartas de Bezos",
    "autor": "Steve Anderson com Karen Anderson",
    "resumo": "14 princípios de crescimento tirados das cartas que Jeff Bezos, fundador da Amazon, escreveu aos acionistas.",
    "ajuda": "Ensina a testar ideias, aprender com os erros e pensar no longo prazo.",
    "foto": "https://http2.mlstatic.com/D_NQ_NP_898948-MLB70347735304_072023-O.webp",
    "reserva": "livros/17.jpg",
    "verso": ""
  },
  {
    "id": 18,
    "titulo": "Execução",
    "autor": "Larry Bossidy e Ram Charan",
    "resumo": "Um clássico sobre a disciplina de tirar os planos do papel e entregar resultados.",
    "ajuda": "Para quem planeja muito e termina pouco: defina o que fazer, até quando, e acompanhe.",
    "foto": "https://m.media-amazon.com/images/I/616pWtZGIjL._SL700_.jpg",
    "reserva": "livros/18.jpg",
    "verso": "https://m.media-amazon.com/images/I/81AOizrSTrL._SL700_.jpg"
  },
  {
    "id": 19,
    "titulo": "Chega de Ser Empresidiário",
    "autor": "André Menezes",
    "resumo": "Como fazer uma empresa crescer sem virar prisioneiro dela nem sacrificar a própria liberdade.",
    "ajuda": "Sonha em ter uma empresa? Aprenda cedo a se organizar e a proteger seu tempo e sua saúde.",
    "foto": "https://m.media-amazon.com/images/I/81WieF9jQhL._SL700_.jpg",
    "reserva": "livros/19.jpg",
    "verso": "https://m.media-amazon.com/images/I/71Kup5w4AGL._SL700_.jpg"
  },
  {
    "id": 20,
    "titulo": "Possibilidades",
    "autor": "Raphael Costa",
    "resumo": "Um passo a passo para ampliar o que você acredita ser possível e chegar ao próximo nível.",
    "ajuda": "Para quem se sente parado: escolha uma meta e divida em passos pequenos.",
    "foto": "https://http2.mlstatic.com/D_NQ_NP_881453-MLB89600929508_082025-O-livro-possibilidades-raphael-costa-2025.webp",
    "reserva": "livros/20.jpg",
    "verso": ""
  },
  {
    "id": 21,
    "titulo": "O Menos Vendido",
    "autor": "Ricardo Silvestrin",
    "resumo": "Livro de poesia (não é sobre vendas!): 340 páginas de poemas de um premiado poeta gaúcho.",
    "ajuda": "Para quem gosta de palavras e rimas: solta a criatividade e ensina novos jeitos de se expressar.",
    "foto": "https://m.media-amazon.com/images/I/71Lg5TmtYiL._SL700_.jpg",
    "reserva": "livros/21.jpg",
    "verso": "https://m.media-amazon.com/images/I/8146oOH9mLL._SL700_.jpg"
  }
];

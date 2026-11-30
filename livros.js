// Um item por livro. O "id" nunca pode repetir (1 a 22).
// foto: arquivo dentro da pasta livros/ (ex.: "livros/01.jpg"). Vazio = capa provisória.
window.LIVROS = Array.from({ length: 22 }, (_, i) => ({
  id: i + 1,
  titulo: "Livro " + (i + 1),
  autor: "",
  resumo: "O resumo deste livro entra aqui assim que a foto da capa for cadastrada.",
  ajuda: "Aqui vai, em uma ou duas frases, no que ele pode ajudar você.",
  foto: ""
}));

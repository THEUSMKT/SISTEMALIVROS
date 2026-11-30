# Sorteio de livros

Página para inscrever nomes, sortear quem escolhe e entregar cada livro a quem confirmar primeiro.

## Banco de dados
Usa um projeto no Supabase; o endereço e a chave *publishable* ficam em `config.js`. Nunca coloque a chave *secret* aqui. O script do banco fica guardado fora deste repositório.

## Publicar
O site no ar sai do ramo `gh-pages`: https://theusmkt.github.io/SISTEMALIVROS/
Depois de alterar algo, envie para os dois ramos: `git push origin main main:gh-pages`.

## No dia
1. Abra o link e entre com a senha de administrador (use Chrome ou Safari, não o navegador de dentro do WhatsApp).
2. Faça um teste completo e depois use **Apagar tudo**.
3. Quando quiser abrir, toque em **Liberar inscrições (10 horas)**.
4. Marque o horário do sorteio. A roleta leva cerca de 2 minutos; os livros aparecem em seguida.
5. Antes do sorteio, confira a lista e remova nomes repetidos ou desconhecidos.
6. Depois da escolha, baixe o comprovante de cliques.

## Livros
Edite `livros.js`. `foto` e `verso` são imagens de lojas na internet; `reserva` é a foto guardada na pasta `livros/`, usada se a da internet falhar.

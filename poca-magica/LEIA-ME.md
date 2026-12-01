# Aprender com Milo e Lulu: Poça Mágica

Site educativo para crianças de 4 a 8 anos (alfabetização e matemática), em português.
É só HTML, CSS e JavaScript: não precisa de servidor nem de instalação.

## Como abrir
- Abra `index.html` no navegador, ou sirva a pasta: `python3 -m http.server` dentro de `poca-magica/`.

## Arquivos
- `index.html`: telas (início, cadastro, trilhas, jogo, fim, álbum, historinha, pais)
- `estilo.css`: visual e layout responsivo
- `personagens.js`: Milo, Lulu, adesivos e formas em SVG
- `trilhas.js`: as 5 trilhas, cada uma com 3 níveis e explicações com desenho
- `app.js`: cadastro, teste inicial, jogo adaptativo, recompensas e painel dos pais
- `midia/`: capa e a historinha (cenas 2D da Bolha Mágica)

## Regras do jogo
- Lição: 8 perguntas ou 2 minutos, o que vier primeiro. Vale 1 estrela e 1 adesivo.
- 3 acertos seguidos: sobe um nível. 2 erros seguidos: desce um nível e o Milo ou a Lulu explica com exemplo e desenho.
- Os dados ficam só no aparelho (localStorage). A senha dos pais é guardada como hash.

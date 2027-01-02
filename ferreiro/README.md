# Ferreiro das Cinzas

RPG de história, um jogador, visto de cima, com luta por turnos. Estão prontos o prólogo e o capítulo 1.

- `index.html`: tela e botões
- `prologo.js`: história do prólogo (mapas, falas, escolhas, lutas), uma função por cena
- `jogo.js`: motor (andar, conversa, luta, forja, salvar)
- `arte.js`: todo o desenho, em vetor · `som.js`: todo o som, gerado na hora
- `teste.js`: robô que joga até o fim. `node teste.js http://localhost:8123/ pasta largura altura escolha velocidade [cena] [até]`
- `amostra/`: amostra antiga de arte e mapa

O jogo salva no navegador no começo de cada cena (`ferreiro-prologo-1`). As escolhas ficam em `F`, para os próximos capítulos usarem.
- `cena/`: cutscene da porta. `palco.js` anima ilustrações recortadas (câmera, vento, luz, brasa), `porta.js` é o roteiro da cena, `trilha.js` a música. `arte/originais` são as ilustrações de referência do Bran; `ferramentas/` recorta, amplia e troca o fundo delas
- `cena/manhwa.js` toca cenas como página de manhwa animada; `cena/paginas.js` tem o roteiro de cada página (quadros, falas, sons). Cena que não tem página continua em `cena/cenas.js`. `CENA.toca(nome, { antiga: 1 })` força a versão antiga

## Combinado para depois
- Passar as outras cenas importantes para manhwa, uma por vez
- Um vídeo curto em estilo anime no encerramento de cada capítulo (gerado no PC de quem dirige o jogo). Os do prólogo (quadrinho animado) e do capítulo 1 estão prontos: `cena/video/`, tocado por `cena/filme.js`
- `viagem.js`: mapa do mundo e viagem rápida. Lugar novo: uma linha em `LUG` e outra em `CAM`
- `interiores.js`: lugares fechados (hospedaria). Sala nova: uma pintura em `arte/` e uma entrada em `SALAS`
- `nuvem.js`: jogo guardado na conta do Claude e código do jogo para copiar e colar

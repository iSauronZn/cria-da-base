# Ferreiro das Cinzas

RPG de história, um jogador, visto de cima, com luta por turnos. Está pronto o prólogo.

- `index.html`: tela e botões
- `prologo.js`: história do prólogo (mapas, falas, escolhas, lutas), uma função por cena
- `jogo.js`: motor (andar, conversa, luta, forja, salvar)
- `arte.js`: todo o desenho, em vetor · `som.js`: todo o som, gerado na hora
- `teste.js`: robô que joga até o fim. `node teste.js http://localhost:8123/ pasta largura altura escolha velocidade [cena] [até]`
- `amostra/`: amostra antiga de arte e mapa

O jogo salva no navegador no começo de cada cena (`ferreiro-prologo-1`). As escolhas ficam em `F`, para os próximos capítulos usarem.
- `cena/`: cutscene da porta. `palco.js` anima ilustrações recortadas (câmera, vento, luz, brasa), `porta.js` é o roteiro da cena, `trilha.js` a música. `arte/originais` são as ilustrações de referência do Bran; `ferramentas/` recorta, amplia e troca o fundo delas

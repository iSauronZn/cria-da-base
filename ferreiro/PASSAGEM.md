# Passagem: Ferreiro das Cinzas

Leia isto antes de continuar o jogo em uma conversa nova. Complementa o `README.md`.

## Onde está
- Branch de trabalho: `claude/exciting-dirac-2304wv` (não está na `main`). Pasta `ferreiro/`.
- O `index.html` da raiz é outro jogo, o Cria da Base, já terminado: nunca mexer. `verso-perdido/` é outro protótipo.
- Link do jogo (público): https://claude.ai/artifact/LQNiAhy8DyZbzybWyCsp4g , slug `9d211ed1-1c16-4b2c-9e9b-008e04ff5531`. Atualizar esse mesmo link, sem criar outro: pegar a versão atual com `get_artifact`, mandar só os arquivos mudados com `publish_files`, `shared_live: "public"` e `artifact_title: "Ferreiro das Cinzas"`.
- Roteiro: https://claude.ai/artifact/W9X9jLsjZuC11hgQQQ7Y1M

## Como a pessoa quer trabalhar
- Responder em português do Brasil, simples e curto: muitas vezes a mensagem é ouvida em voz alta.
- Pode atualizar o link sem esperar aval. Mostrar imagem pronta, não registro nem folha de contato.
- Não gastar à toa a cota dela no ChatGPT e não usar serviço pago.
- Não sair acrescentando coisa sem conversar. Um capítulo por vez, com qualidade final.
- Ferramenta ou skill de terceiros: conferir origem, licença e código antes de instalar ou rodar.

## Decisões fechadas
- História própria, só a sensação de manhwa; nada copiado de obra existente.
- Manhwa sombrio e adulto, traço fino, cores fechadas. Nada cartunizado, nada de pixel art.
- Nenhuma cruz ou religião, nada de folclore brasileiro. Roupa de cerca do ano 1100, de preferência sem botões.
- Luta por turnos; andar visto de cima, com toque ou joystick; nada de jogo parado (idle), a não ser a encomenda na forja.
- Téo nasceu em Cinzal; lei do herdeiro único; Tobias tem papel pequeno.
- Nível máximo 70 (10 por capítulo), memória a cada 5 níveis, 7 fragmentos, karma e 3 finais.
- Capítulo 2: capital e sede da guilda, postos de F a S. O motivo de Edric (medo) aparece no capítulo 5.

## Pronto
Prólogo e capítulo 1 jogáveis até a tela de fim. Bonecos no estilo novo: Téo, Nino, Garra, Dorran, saqueador, Joaquim, Marta, Otto, Tobias, Hilda e doze figurantes. O robô de teste passou sem erro nas últimas trocas.

Arma nas mãos (feito): Téo (espada e curta), Tobias (curta), saqueador (curta e lança), Dorran (lança) e Garra (machado) têm folha própria, `arte/<nome>-luta.webp`, com a arma desenhada junto. `bonecos.js` usa a pose `p-<arma>` ou `g-<arma>`; arma sem pose cai no jeito antigo, com a arma por cima do punho. O saqueador com lança usa a mesma imagem na guarda e no golpe, só muda a inclinação.

Mapa e viagem (feito, só no `c1mundo`): `viagem.js` tem os lugares (`LUG`), os caminhos (`CAM`, com dias) e a tela; `cap1b.js` decide o que foi visto (`T.vistos`) e traz os encontros (`ENC`: emboscada, lobos, mercador, velha com o embrulho para o Otto). Regras combinadas: a primeira ida é a pé; depois viaja de qualquer lugar, a qualquer hora, pelo botão Mapa ou saindo pela borda; não viaja em luta nem em cena; viagem longa tem mais perigo; no máximo um encontro por viagem e nunca duas viagens seguidas. O desenho é `arte/mapa.webp` (mundo inteiro, 1000x1400), montado por `cena/ferramentas/mapa/mapa.py`; `VER` em `viagem.js` diz que pedaço aparece. Testes ao lado do desenho: `teste-mapa.js`, `teste-encontros.js`.

Combinado para o capítulo 2: Corvária dividida em bairros (portão e mercado, guilda, rua dos ferreiros, bairro baixo, bairro alto e castelo), umas 40 casas e 30 a 40 pessoas, figurantes variados, alguns com nome e história, e missões secundárias. Viagem rápida na capital: decidida, ver abaixo. Áreas de farm novas, só ideia: Pedreira Real (10+), Charco (20+), Mata Funda (30+), Campo dos Ossos (50+).

Jogo salvo (corrigido): janela esquecida que recarregava depois de publicar gravava o progresso velho por cima do novo. Agora cada gravação leva a hora (`q`), a janela velha fica na tela inicial, e o que seria perdido vai para `-ant` e aparece no botão Recuperar. Teste: `cena/ferramentas/fotos/teste-salvo.js`. Nuvem (feito, pedido da pessoa): `nuvem.js` guarda em `data/users/<id>/jogo` na conta do Claude, como no Cria da Base (capacidades `db` e `user`). A plataforma só deixa gravar quem é da conta ou organização dona; por isso existe também o código do jogo (copiar e colar), para quem testa de fora. Teste: `cena/ferramentas/fotos/teste-nuvem.js` (nuvem de mentira).

Interiores (feito só na hospedaria de Valdaço, como teste): `interiores.js` tem as salas (`SALAS`: pintura, por onde se anda, mesas, o que fica na frente, fogo, luzes) e `dentro(nome)` em `cap1b.js` faz a entrada (escurece, carrega, aparece); `DENTRO` diz quem está lá e o que se faz. `T.lugar` continua sendo a cidade e `T.dentro` diz a sala; recarregar volta para a porta. Se a pintura não carregar, a conversa com o Otto abre como antes. Pintura: `cena/ferramentas/interiores/` (planta simples por script, FLUX.2 por cima, acerto em `hospedaria.py`). Testes: `teste-hospedaria.js` e `teste-carta.js` em `cena/ferramentas/fotos/`. Combinado: toda estalagem tem interior; no capítulo 2 eles são mais trabalhados.

Missões do capítulo 1: 4 principais (`T.serv`) e 4 secundárias. Os pedidos ficam em `PED` e `T.lat` (`cap1b.js`): lobos na trilha (lenhador; caçar 5 e decidir sobre a loba com filhotes, guarda `lat.lobo.paz`), picaretas para a mina (Hilda; material e forja, dá a receita Lâmina dobrada), a bolsa do viajante (rastro na Estrada, dá o desenho de Corvária, `T.desenho`; no capítulo 2 a casa de três andares deve reconhecer o nome Ivo). A quarta é o embrulho da velha, que agora vem com certeza na terceira viagem. `T.segue` diz qual missão a seta mostra (escolhe na mochila); quem tem pedido fica com a bolinha laranja (`pede`). Testes: `teste-pedidos.js`, `teste-velha.js`.

Receitas e raridade (`cap1b.js`): `REC` é a tabela de peças; `T.rec` o que já foi aprendido. `CAI` diz que bicho guarda qual receita (12% por inimigo, certo no oitavo, só perto do nível da peça; luta da história conta mas não solta). Caixas com receita certa (`caixa`): Bosque Torto (Espada de Valdaço) e Mina Velha (Cota de ferro); o lenhador dá o Manto de pele e a Hilda a Lâmina dobrada. Raridade em `RAR`: a martelada escolhe, o nível limita (Comum 1, Incomum 2, Raro 5, Épico 10, que só serve do capítulo 2 em diante). `antigo` converte jogo salvo de antes. Masmorra ainda não existe; ficou a ideia para o capítulo 2. Teste: `teste-receitas.js`.

Regra de itens por capítulo e por área (pedido da pessoa, vale do capítulo 2 em diante; ainda sem código):
- Cada capítulo tem a sua faixa de nível e os seus itens. Capítulo 1: 1 ao 9, fecha no 10. Capítulo 2: 10 ao 20. Capítulo 3: 20 ao 30, e assim por diante. A raridade nova não pode ficar longe demais (Épico só no 30 seria ruim).
- As áreas de caça também seguem a regra: cada área solta só itens da faixa do capítulo dela, para ninguém pegar cedo demais.
- Como fazer (confirmado pela pessoa): cada área tem faixa de nível e lista própria de receitas e materiais; quem passou muito da faixa ganha menos experiência e não acha receita nova ali; material de área antiga continua servindo; a melhor receita da área fica com chefe ou masmorra, não com bicho comum; cada capítulo tem um nível máximo (`TETO`), para a caça não quebrar a história.
- Hoje, no capítulo 1, a receita depende do bicho (`CAI`), não da área. O teto de nível 9 já segura a caça.

Lendário (fechado com a pessoa: tem que existir e ser muito difícil): poucos no jogo inteiro, do capítulo 3 em diante, nunca de bicho comum. Receita rasgada em partes guardadas por chefes de masmorra de capítulos diferentes, material único de missão de posto alto da guilda, e martelada perfeita na forja; errar não perde o material único. A espada de Bran é da história, todo mundo monta, e não conta como lendário de caça.

Guilda em todos os capítulos (pedido da pessoa): abre no capítulo 2 e continua ativa até o fim; quem está lá na frente precisa ter motivo para voltar à capital e às áreas antigas. Todas as missões do resto do jogo devem ser pensadas com isso. Proposta nossa: são 7 postos (F a S) para os capítulos 2 a 7, então sobe um por capítulo, mais ou menos; a prova de posto é só na sede; contratos mandam para áreas antigas com inimigo e prêmio do nível atual (a regra de ganhar menos experiência em área antiga vale para a caça solta, não para contrato). Motivo para a guilda ficar com Téo depois do capítulo 4 (ideia da pessoa: ele criou raízes e fez amizade com a líder): está no roteiro, “Por que a guilda fica com Téo”. Para isso funcionar, o jogo precisa guardar desde o capítulo 2 quem foi ajudado.

Esquema do capítulo 2: seção “Capítulo 2 em detalhe (proposta)” do roteiro (Claude Doc), com partes, bairros, interiores, missões, postos, áreas de caça e o que falta decidir. A pessoa aprovou começar pela cidade.

Capítulo 2 no jogo (`cap2.js`, cena `c2mundo`, estado `J.F.c2`): a cidade e a chegada. Seis mapas em `BAIRRO`: `entrada` (fora da muralha), `mercado`, `guilda`, `ferreiros`, `alto`, `baixo`. Atravessar a borda leva ao vizinho (`porta`, `DE` diz por que lado se chega); o botão Mapa abre o mapa da cidade (`VIAGEM.abre({ cidade: 1 })`, lugares em `BAI`, ruas em `RUA`) e leva direto a bairro já visto (pedido da pessoa: segundo mapa dentro da cidade, e também atravessar pelos cantos). Cidade grande é pedido da pessoa. Passos (`c2.p`): 0 fila e revista da testa, 1 hospedaria da Alda (quem tem `T.desenho` dorme de graça), 2 Runa no salão da guilda, 3 livre. A seta aponta a saída certa mesmo de outro bairro. Guardado para depois: `c2.velho` (ajudou o velho na fila), `c2.runa` (pegou o pano). Runa manda lavar a louça na quinta e diz que ninguém vai pedir para tirar a faixa: isso prepara a cena do capítulo 4. `J.ferr` é o que `cap1b.js` empresta (mochila, lista, rio, ponte).
Prédios: `arte/cidade.webp` e `arte/cidade.js`, feitos por `cena/ferramentas/cidade/cidade.py`; só descem quando o capítulo 2 começa (`CENARIO.junta`). Prédio alto fica transparente quando Téo passa atrás (`alto`). Gente nova: `cena/ferramentas/cidade/povo.py`. Testes: `teste-cidade.js` (foto de cada bairro e se tudo tem caminho) e `teste-chegada.js` (do fim do capítulo 1 até a Runa).

Interiores, pedido da pessoa: o salão da guilda é o que a pessoa desenhou (`cena/ferramentas/interiores/guilda.png`; `guilda.py` monta `arte/int-guilda.webp`), grande de propósito. **O castelo por dentro tem que ser ainda maior que o salão da guilda** (quando for feito: várias salas ligadas ou uma pintura maior). A pessoa achou a cidade muito repetida, sem imersão: vai pedir cenários ao ChatGPT (bairro inteiro pintado de cima e vazio, como o salão; folha de casas variadas; sala do trono) e nós encaixamos. **Sala do trono pronta:** `SALAS.castelo` (pintura da pessoa, 1,8 vez a largura do salão da guilda), testada com `fotos/sala.js`; a história ainda não abre o castelo. Falta: salas das portas laterais. **Mercado já feito assim:** `SALAS.mercado` em `interiores.js` (piso, `coisas` = silhuetas que barram e cobrem), `BAIRRO.mercadoP` em `cap2.js` (se a pintura não carregar, vale o `mercado` antigo), originais e receita em `cena/ferramentas/bairros/`; conferir o caminho com `fotos/mascara.js` e a foto com `fotos/bairro.js`. Régua do tamanho: a porta das casas fica mais alta que o Téo (k 1.85; a pessoa pediu o Téo um pouco menor ainda), pedido da pessoa. Personagem no ChatGPT: uma página com no máximo seis por pedido, para economizar (pedida agora: Brask, Hadrik, Sela, Maeve, Pipa, Alda, no jeito de `folhas/fig1.webp`; depois uma página só com os seis rostos). Runa e Corin já estão feitos aqui. Divisão combinada: lá só cenário e personagem muito importante na história; figurantes e o resto dos personagens são feitos aqui.
Bairros pintados pela pessoa e já no jogo: mercado, guilda, ferreiros, alto e baixo (`SALAS.mercado`, `bguilda`, `bferreiros`, `balto`, `bbaixo` em `interiores.js`; `mercadoP`, `guildaP`, `ferreirosP`, `altoP`, `baixoP` em `cap2.js`), e a entrada (`bentrada`, `entradaP`; k 1, porque foi pintada com as coisas maiores). Os seis lugares da capital estão pintados. Receita: `nitidez.py`, `bairro.py`, contorno do chão em `SALAS`, conferir com `mascara.js`, `teste-cidade.js` e `saidas.js` (anda até cada saída).

A capital já está no link público (versão 1798816821-c763): chegada, mercado pintado, salão da guilda, hospedaria.

**Prova da guilda pronta** (`brask()` e `prova()` em `cap2.js`, `c2.p` 3 → 4): conversa no salão, pátio do bairro da guilda como palco, luta contra o Corin no fundo `patio` (`cidade/patio.py`), pose de espada do Corin (`cidade/corin_luta.py`, tirada da pose do Téo). Guarda `c2.licao` (`mao` ou `pressa`) para o que o Corin aprende, e `c2.espera` (disse a Brask que tem alguém em casa). `TETO()` é 19 no capítulo 2. Teste: `fotos/teste-prova.js URL mao|pressa`. Próximo: a cena do Hadrik (ele reconhece a dobra da arma), depois contratos e Corin como companheiro. Portas que ainda não abrem: Hadrik, oficina vazia, taverna, esgoto, castelo.

**Cena do Hadrik pronta** (`hadrik()`, `mestre()`, `bigorna()` e `SALA.hadrik` em `cap2.js`; `c2.p` 4 → 5): ele reconhece a mão de Bran na emenda da arma, Téo bate contando e pula o quatro. Receitas novas `guilda` e `couraca` (`c2: 1` em `REC`, `cap1b.js`). `forja(o)` e `peca(p, voz)` agora servem a qualquer mestre. Pintura: `interiores/forja-hadrik.png` (FLUX.2 sobre a hospedaria de Valdaço, marcas de cruz dos escudos apagadas). Falta o desenho rasgado do lendário e a missão “O cabo do avô”. Teste: `fotos/teste-hadrik.js`. Próximo: contratos da guilda e Corin como companheiro.

**Contratos da guilda (publicado):** `CT`, `quadro()`, `fechaCt()`, `alvoCt()` em `cap2.js`; um por vez, cinco tipos que se renovam, três entregues levam `c2.p` 5 → 6 (missão do esgoto, ainda por fazer). `c2.ajuda` guarda quem foi ajudado, para a cena do capítulo 4. Área nova: Pedreira Real (nível 10 a 14), saindo pelo portão. Pintura em `bairros/pedreira.png` e `pedreira.py` (mapa e fundo de luta), desenho do mapa do mundo em `mapa/pedreira.py`; a boca da galeria já está lá, fechada até o posto E. Testes: `fotos/teste-contratos.js URL mata|leva` e `fotos/teste-pedreira.js`. Próximo: o esgoto com Corin e Sela (`c2.p` 6).

**Cenas em manhwa:** passam sozinhas, e toque, espaço ou Enter adiantam. O começo (1,6 s) agora ignora toque que sobrou da luta, e tecla segurada conta uma vez só (`cena/manhwa.js`, publicado; Esc pula). Para mandar uma cena em vídeo com som: `fotos/filma.js URL cena SAIDA.mp4`. **Rever cenas** (pedido da pessoa): `rever.js`, botão na pausa e na tela inicial; cena nova no jogo precisa de uma linha em `L`. Teste: `fotos/teste-rever.js`.

**Ratos grandes demais (publicado): primeira missão em grupo.** `c2.p` 6 com `c2.g` 0 a 4 (`alvoG`, `reune`, `naGrade`, `caixasDela`, `tunel`, `relata` em `cap2.js`); termina em `c2.p` 7. Guarda `c2.caixas` (`calou` ou `contou`, o contrabando da Sela) e `c2.placa` (`Davi`, um dos onze riscados, achado no ninho: puxa "O nome riscado", a próxima missão, ainda por fazer). Runa diz que assinou a morte dele na estrada com papel pronto; não acusa Brask ainda.
Luta em grupo: `cfg.aliados` em `jogo.js` (agem depois do jogador, apanham metade das vezes, levantam no fim) e golpe `junto`. No mapa, `m.aliados` passa o grupo para as lutas e `segue()` faz os dois andarem atrás de Téo. Depois da missão o esgoto vira área de caça (13 a 17) sem o grupo. Arte: `bairros/esgoto.py`, `cidade/grupo.py` (poses em `cidade/grupo/`). Teste: `fotos/teste-esgoto.js URL calou|contou nivel parte(0 a 4)`.

**Andar dos personagens (pedido da pessoa, para depois do capítulo 2):** hoje a perna gira inteira no quadril e parece boneco de papel. Combinado: caminhada desenhada quadro a quadro para o Téo, e joelho, braços e passo ajustados para o resto.

**Salvar (pedido da pessoa):** botão na pausa grava na hora e só diz “na sua conta” quando a nuvem confirma; três vagas (`-v1` a `-v3`, e `data/users/<id>/vagas` na nuvem); no mapa aberto guarda a posição (`F.pos`, usada uma vez por `ondeEstava`); no meio de cena vale o último ponto salvo. Quem é de fora da organização dona continua só com aparelho, vagas e código.

**Menu de missões (pedido da pessoa):** botão Missões (tecla J), `missoes()` em `cap1b.js` e `MIS` em `cap2.js`. Toda missão nova precisa de nome, história (`h`), o que fazer (`d`) e contador (`c`: `[nome, quanto tem, de quanto]`) quando for de matar ou juntar. Teste dos dois: `fotos/teste-missoes.js`.

## Falta, nesta ordem
1. (feito) Arma nas mãos na luta: ver "Pronto".
2. (feito) Morador de Valdaço, dois mineiros e o Bran jovem da memória no estilo novo (`p-morador`, `p-mina1`, `p-mina2`, `jovem2`), montados por `cena/ferramentas/rostos/povo2.py`. O prólogo continua com os desenhos antigos `h1`, `h2` e `jovem`.
3. A pessoa jogar no celular, com som: desempenho, música e dificuldade ainda não foram avaliados por gente.
4. (feito) Vídeo do fim do capítulo 1: `cena/video/capitulo-1.mp4`, 19 s, tocado por `cena/filme.js` (`J.filme`) antes de `c1fim`, com botão de pular. A pessoa gerou e sonorizou no PC dela (Linux, RX 9070 XT, ComfyUI, Wan 2.2) com `cena/ferramentas/video/filmar.py`; o original está ao lado dele. Um vídeo por capítulo, do mesmo jeito.
5. Depois, só quando ela pedir: capítulo 2; outras cenas do prólogo em manhwa (sugestão: a morte de Bran).

A preparação da placa de vídeo do PC (ComfyUI) segue em outra conversa. Na conversa do jogo, não pedir ligação com o PC: a chamada de voz parou logo depois dessa permissão (causa provável, não confirmada).

## Ferramentas
- `cena/ferramentas/folhas/`: imagens originais dos bonecos (sem perda) e as de anexar no ChatGPT.
- `cena/ferramentas/rostos/novos.py`: recorta as folhas e grava `arte/*.webp` e `arte/medidas.js`. Lê `teo.png`, `nino.png` etc. da pasta em que é rodado, então converter as folhas para PNG antes. Precisa de Python com OpenCV e NumPy. Figuras que se encostam: separar com uma linha verde na imagem.
- `cena/ferramentas/rostos/armados.py`: monta as folhas de luta a partir de `folhas/armados/` (imagens feitas com FLUX.2 klein 4B no processador, pelo `gera.py`, cerca de 2 minutos cada; o modelo baixa do Hugging Face, 16 GB). Dá certo pedir "Change only the arms" com a pose antiga em 640 x 640 de referência, ou passar duas referências: o personagem e a pose de outro.
- `cena/ferramentas/fotos/lugar.js`: foto de um ponto do mapa.
- `cena/ferramentas/fotos/lutadores.js`: foto de qualquer lutador com qualquer arma, dentro da luta.
- `teste.js`: robô que joga; a variável de ambiente `F` começa de um estado dado.
- `cena/ferramentas/fotos/`: scripts de foto de mapas e lutas, com caminhos da máquina antiga; servem de exemplo.

**Os seis personagens do capítulo 2 (desenho da pessoa):** `cena/ferramentas/cidade/originais/seis.png` → `povo/h-*.png` → `povo.py` → `arte/{brask,hadrik,sela,maeve,pipa,alda}.webp`, looks em `cap2.js`. Só de frente (como Runa e Corin). Já em cena: Alda (hospedaria) e Pipa (bairro pobre). Brask, Hadrik, Sela e Maeve esperam a cena deles. Rostos: `originais/rostos.png` → `nitidez.py` → `cidade/rostos.py` → `cena/arte/t-NOME.webp`, já em `GENTE` (`cap2.js`); foto da conversa com `fotos/conversa.js`. Pipa aparece como "A menina" até dizer o nome. A Sela foi refeita pela pessoa em desenho próprio (`originais/sela.png`); a da página dos seis não vale. `interiores.js`: o recorte que cobre quem passa atrás segue o contorno exato de `coisas`, e `poste()` tem perfil por bairro; conferir com `fotos/recortes.js` (pinta de rosa) e `fotos/fila.js` (personagens lado a lado).

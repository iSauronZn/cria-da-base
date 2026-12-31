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

## Falta, nesta ordem
1. **Espada na mão (erro achado pela pessoa jogando).** As poses de luta de Téo, Tobias, Garra, Dorran e saqueador são de boxe, com a arma colada no punho.
   - São as poses `p` (guarda) e `g` (golpe) das folhas de cinco. O desenho fica em `bonecos.js`, função `corpo`, trecho `o.luta && m.p`; a arma é desenhada por cima, no ponto `maos` de `arte/medidas.js`.
   - Teste com FLUX.2 klein 4B no processador: `folhas/teste-teo-guarda-espada.webp` serve se limpar a guarda dobrada da espada; `folhas/teste-teo-golpe-ruim.webp` não serve, porque a mão segura a lâmina.
   - Se a espada vier desenhada na imagem, não desenhar outra por cima. O saqueador também aparece com machado e o Téo troca de arma.
   - O caminho mais garantido é pedir à pessoa uma imagem por lutador, com o texto abaixo.
2. Três homens com desenho antigo em `cap1b.js`: o morador de Valdaço e os dois mineiros (`PL.h1`, `PL.h2`). O jovem da memória (`PL.jovem`) também é antigo.
3. A pessoa jogar no celular, com som: desempenho, música e dificuldade ainda não foram avaliados por gente.
4. Depois, só quando ela pedir: capítulo 2; outras cenas do prólogo em manhwa (sugestão: a morte de Bran); vídeo de anime no fim de cada capítulo.

A preparação da placa de vídeo do PC (ComfyUI) segue em outra conversa. Na conversa do jogo, não pedir ligação com o PC: a chamada de voz parou logo depois dessa permissão (causa provável, não confirmada).

### Texto para pedir as poses com espada (anexar a folha do personagem)
> Mesmo personagem da imagem anexada, com o mesmo rosto, a mesma roupa e o mesmo estilo de manhwa sombrio e adulto, traço fino, cores fechadas. Duas poses de corpo inteiro, lado a lado, do mesmo tamanho e bem separadas, virado para a direita: 1) guarda de espadachim, as duas mãos juntas no cabo de uma espada medieval, na altura da barriga, lâmina apontando para cima e para a direita; 2) fim de um golpe de espada, as duas mãos no cabo, braços esticados para a direita, lâmina estendida para a frente. Nenhuma mão toca a lâmina. Só uma espada em cada pose. Espada e pés aparecendo inteiros. Fundo verde vivo e liso, sem sombra no chão. Imagem horizontal. Sem texto, sem botões e sem cruzes.

## Ferramentas
- `cena/ferramentas/folhas/`: imagens originais dos bonecos (sem perda) e as de anexar no ChatGPT.
- `cena/ferramentas/rostos/novos.py`: recorta as folhas e grava `arte/*.webp` e `arte/medidas.js`. Lê `teo.png`, `nino.png` etc. da pasta em que é rodado, então converter as folhas para PNG antes. Precisa de Python com OpenCV e NumPy. Figuras que se encostam: separar com uma linha verde na imagem.
- `teste.js`: robô que joga; a variável de ambiente `F` começa de um estado dado.
- `cena/ferramentas/fotos/`: scripts de foto de mapas e lutas, com caminhos da máquina antiga; servem de exemplo.

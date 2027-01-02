/* Verso Perdido: a história. Cada chefe devolve um verso cortado da toada. */
const HIST = {
  prologo: [
    ['fogo', 'Há oitenta anos uma guerra queimou o Vale inteiro. Não tem criança que não conheça a toada que conta como foi.'],
    ['carrasco', 'A toada tem um vilão: o Carrasco, o espadachim que pôs fogo na cidade de Sete Sinos e nunca mais foi visto.'],
    ['heroi', 'Hoje você acordou numa olaria, com barro até o cotovelo e a mão fechada, como quem segura uma espada. Você se lembra de Sete Sinos. Você se lembra do fogo. O Carrasco era você.'],
    ['dita', '“Engraçado”, diz Dita, a violeira cega da feira. “Você cantarola essa toada com verso que não existe.” Na sua lembrança ela é mais comprida. Alguém cortou dez versos, e os bichos do Vale guardam os pedaços.'],
  ],
  versos: [
    ['rei', 'O que o povo esqueceu', 'O Geleco Rei estoura e sobra um murmúrio. Geleco é isso: lembrança que ninguém quis, juntando corpo no mato. Dentro deste havia um verso.', ['Dizem que eu trouxe a fogueira', 'acesa na minha mão.', 'Quem viu a chama primeira', 'viu que ela veio do chão.']],
    ['saci', 'A testemunha', '“Eu tava lá, ué”, ri o Saci, ajeitando a carapuça. “Todo mundo correndo do fogo, e um doido só correndo pra ele. Adivinha quem.”', ['Corria a cidade inteira', 'pra longe do fogaréu.', 'Só um subia a ladeira', 'debaixo do rubro céu.']],
    ['cuca', 'O preço do silêncio', 'A Cuca compra e vende lembranças. “Os dez versos? Foi um violeiro que me pagou para cortar. Chorava feito menino. Bento, o nome.” Bento era o seu melhor amigo.', ['Bento pagou com seu pranto', 'o corte desta canção:', 'fez do amigo o espanto,', 'do irmão fez assombração.']],
    ['curupira', 'Pegadas ao contrário', 'O Curupira lê o chão como quem lê carta. “A toada diz que o seu exército invadiu. O rastro diz outra coisa: era gente fugindo, e você vinha atrás, segurando a retaguarda.”', ['O rastro não era de ataque,', 'era de povo a fugir.', 'Atrás, aguentando o baque,', 'um homem para os cobrir.']],
    ['cabriola', 'Quem tocou os sinos', '“Eu só fiz o que mandaram!”, berra a Cabra Cabriola. Naquela noite, alguém mandou tocar os sete sinos de uma vez. Não era alarme. Era um chamado.', ['Sete sinos badalaram', 'sem ter missa nem razão.', 'Debaixo deles acordaram', 'dois olhos feitos carvão.']],
    ['cobra', 'No fundo do rio', 'A Cobra-grande dorme enrolada em bronze. São os sinos de Sete Sinos. A lembrança volta inteira: foi você quem os arrancou das torres e jogou na água, um por um.', ['Joguei os sinos no rio,', 'um a um, sem descansar,', 'pra que no mundo vazio', 'ninguém voltasse a chamar.']],
    ['mapinguari', 'O último soldado', 'O monstro para com a garra no ar. “Comandante?” É Anselmo, seu capitão. Ficou oitenta anos guardando a gruta, até esquecer que era gente. Ele bate continência e descansa.', ['Anselmo ficou na entrada', 'por ordem que eu mesmo dei.', 'Guardou a noite fechada', 'e eu nunca mais lá voltei.']],
    ['mula', 'A coroa em chamas', 'Debaixo do fogo há uma coroa. A Regente Leonor começou a guerra para alimentar o que dormia sob a cidade. Prometeram a ela vida eterna. Cumpriram, do pior jeito.', ['Leonor quis ser eterna', 'e ao fogo deu seu país.', 'Hoje galopa na treva', 'sem rosto e sem ser feliz.']],
    ['lobisomem', 'Bento', 'A fera cai e vira um velho de viola quebrada. “Você me pediu”, diz Bento. “A coisa vive de ser lembrada. Você mandou eu cantar um vilão no lugar dela. Cada noite de mentira me fez mais bicho. Dita é minha filha. Diga a ela a verdade.”', ['“Me faz vilão, companheiro,', 'e canta pra toda gente:', 'quem tem raiva de um guerreiro', 'não se lembra da serpente.”']],
    ['boitata', 'O verso perdido', 'O Boitatá se apaga, mas não morre. Só dorme de novo se alguém aceitar ser esquecido no lugar do nome dele. Da primeira vez, foi você. Dita afina a viola: “Desta vez eu canto direito. E quando você voltar, com outro rosto, eu reconheço o assobio.”', ['Se me esquecerem, que seja', 'com o Vale todo de pé.', 'Eu volto, ninguém que veja,', 'cantando pra quem tem fé.']],
  ],
  renascer: 'O Vale esquece você de novo. Em algum lugar, outra pessoa acorda com a mão fechada, como quem segura uma espada, assobiando uma toada comprida demais.',
};
if (typeof module !== 'undefined') module.exports = HIST;

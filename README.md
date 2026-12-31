# ARENA XII • expansão de presets V2

[Jogue pelo navegador](https://arena12.vercel.app) ou, depois de executar o build, abra **Arena XII.html** no Chrome ou Edge com WebGL 2. Use teclado e mouse. O arquivo HTML tem o jogo, as fontes, os gráficos e o áudio. Os modos locais funcionam sem servidor. Histórico e preferências dependem do armazenamento do navegador.

## Primeira partida

Escolha **Universo Infinito** para disputar uma vitória individual ou **Histórico** para seguir os finais especiais. Comece na Floresta temperada. Selecione o corpo, participe da Colheita e confira a técnica do distrito sorteado. Durante a preparação, escolha o treino e explore a entrevista. Na largada individual completa, aguarde o gongo durante os 60 segundos. Mover-se antes do sinal detona a mina nas arenas com plataformas armadas. A 10ª edição, a opção de pular a contagem e o duelo dispensam essa penalidade.

Em Configurações, ajuste a escassez e o dano entre aliados. No duelo, prevalecem as opções do anfitrião.

Você entra sem equipamentos. Aproveite os primeiros 18 segundos de trégua para pegar suprimentos, ou saia do centro e procure abrigo. Leve munição compatível com a arma. Um recipiente aumenta a carga disponível, e o peso influencia a travessia. A mochila solta leva o conteúdo junto. Confira se a água é potável antes de beber. Evite nadar com carga ou sem aptidão. Entre nas cavernas caminhando em direção à abertura. Continue pela galeria para sair do outro lado.

| Tecla ou botão | Ação |
|---|---|
| WASD ou setas, Shift, Q | Andar, correr, esquivar |
| J, C | Saltar, agachar |
| V, B | Descansar, mergulhar como especialista do Distrito 4 |
| E, I | Coletar, inspecionar e gerenciar inventário |
| 1, 2, 3 | Água, alimento, curativo |
| Clique esquerdo, Espaço, botão direito | Mirar e atacar, atacar automaticamente, defender |
| X | Golpe forte ou disparo potente. Tem preparação mais longa e custa mais fôlego |
| F, R | Propor ou encerrar aliança, técnica distrital |
| M, Tab, Esc | Mapa, transmissão, pausa ou voltar |
| Roda do mouse | Zoom |

### Travessia e sobrevivência

- Com pelo menos 20 de fôlego, mantenha a direção contra o tronco por um instante. Solte a direção para ficar na árvore. Afaste-se para descer. T continua como atalho. Encostas, cavernas e água respondem ao deslocamento.
- Na 75ª, caminhe para a passarela lateral mais próxima. Atravessar o lago em linha reta é arriscado. Os setores mudam a cada cinco minutos de simulação em velocidade normal. A duração escolhida e o fim da partida podem encerrar o ciclo mais cedo.
- O Distrito 3 usa R perto de um pedestal disponível para recuperar um circuito e R de novo para montar a armadilha. O Distrito 4 pesca à mão com E em água rasa quando precisa de alimento. O Distrito 11 vê os avisos de comida contaminada a até 18 metros. O Distrito 12 aguenta melhor o frio e a fome, mas perde fôlego rapidamente na água funda.
- Se E indicar um objeto, a coleta tem prioridade. Para se camuflar, agache-se junto a um arbusto, cobertura ou margem rasa e use E quando a ação aparecer. Fique imóvel perto da cobertura. Correr ou nadar desfaz a pintura. Corridas deixam rastros e podem espantar aves.
- Correntes de água doce seguras recuperam hidratação automaticamente. No lago contaminado, use tocha e cantil na margem para tratar a água. Na 50ª, procure suprimentos ou use o extrator em uma árvore. Sem água limpa, 1 permite arriscar um gole de água imprópria.
- Combate, resgates e armadilhas aumentam a audiência. A pontuação cai se você permanecer oculto e imóvel por muito tempo. Aguarde a descida do paraquedas e colete a entrega com E.

**Combate.** Três golpes corpo a corpo consecutivos que acertam o alvo geram um finalizador. Com o botão direito, aponte para quem está atacando. Defenda no instante anterior ao impacto para aparar o golpe. Pressione Espaço durante a janela do contra-ataque. Um golpe forte pode romper a guarda quando falta fôlego. Q permite cancelar a preparação com uma esquiva quando há energia suficiente.

Em **Espectador**, alterne tributos com as setas, use M para a visão geral e ajuste a velocidade. Em **Idealizador**, selecione um evento e marque o terreno ou use o painel Ambiente. No **Vestiário**, gire e aproxime o modelo para conferir equipamentos, trajes e movimentos. A prévia não equipa o jogador na partida.

## Duelo online experimental

Abra o site nos dois computadores. Um jogador cria a sala e compartilha o código em privado. O segundo entra com o código. Ambos precisam estar na mesma versão. O jogo combina dois participantes humanos com os demais controlados pela IA. Use uma aba ativa em cada computador. A simulação continua localmente se a conexão cair. Para uma nova partida em dupla, criem outra sala. A sinalização pública do PeerJS e uma conexão WebRTC direta dependem de internet.

## Desenvolvimento e validação

Node.js 24, Python 3 e Chrome instalado. Execute na pasta do projeto.

```powershell
npm ci
npm run build
python arena_xii_presets_v2/validar_v2.py
node check.js
node ridge-test.js
node canopy-test.js
node opening-test.js
node field-test.js
node mechanics.js
node wild-test.js
node simulation-test.js
npm test
node offline-qa.js
node duel-test.js
node duel-test.js https://arena12.vercel.app
```

O projeto Vercel acompanha a branch main deste repositório. vercel.json executa o build e deploy-site.js publica apenas os arquivos selecionados em dist. version.json contém a revisão fornecida pelo ambiente de build. Confirme-a com o SHA enviado ao GitHub. Nunca envie backups, configurações locais da Vercel, gravações ou pacotes de instrumentação.

O build recria bundle.js, licenses.txt e Arena XII.html. Para servir o site em desenvolvimento, rode `python -m http.server 8080 --bind 127.0.0.1` e abra http://127.0.0.1:8080. Os testes do Chrome produzem capturas locais. Os testes instrumentados geram qa-bundle.js e duel-qa.js localmente. O último comando testa o endereço de produção sem instrumentação.

- [Decisões e arenas](GAME_DESIGN.md)
- [Auditoria e testes](AUDIT.md)
- [Pendências e próximos passos](ROADMAP.md)
- [Limitações](KNOWN_ISSUES.md)
- [Origem e situação dos recursos](ASSET_MANIFEST.md)
- [Continuidade do desenvolvimento](AGENTS.md)

## Demo gráfica — Depois da Chuva

Execute `npm ci`, `npm run build` e `node deploy-site.js`. Sirva `dist` e abra `/isometric.html`. A demo é separada da simulação principal, sem combate. Clique para navegar, arraste para orbitar, use a roda para zoom ou WASD para deslocamento. Qualidade leve desativa sombras e reflexo planar. O personagem usa geometria procedural; `window.arenaDemo.installGLB(url)` permite testar um GLB local posteriormente. A meta de 60 FPS depende do dispositivo e ainda precisa ser medida em navegador real. A validação inicial foi sintática, não visual.

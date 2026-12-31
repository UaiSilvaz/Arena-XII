# Auditoria da expansão V2

## Material e ponto de partida

Antes da integração, o projeto já tinha cliente Three.js com HUD em HTML e canvas, geração procedural, combate e IA, três famílias de terreno, áudio Web Audio, atlas realista, histórico local, pacote HTML e duelo experimental. A edição anterior está preservada no diretório de trabalho em Arena XII - v4.html e Arena-XII-v4-fonte.zip. O pacote de entrega V2 é independente desses backups.

A seleção permitia escolher o distrito. O inventário era baseado em contadores e permitia suprimentos iniciais. Os túneis dependiam de transição acionada. Faltava resolver a associação entre objeto, modelo carregado, postura e munição. As três famílias originais continuaram como base técnica. O menu agora oferece as dezoito configurações da V2. A seleção manual do distrito e a antiga travessia por G foram substituídas a pedido do jogador.

As duas conversas indicadas em GAME_DESIGN.md foram lidas no navegador. Os textos colados foram comparados, incluindo a parte sobre roupas e o catálogo de armas. Onze imagens enviadas puderam ser inspecionadas. As ilustrações externas sugeridas nas respostas não foram todas obtidas em tamanho integral. O ZIP foi conferido contra a pasta extraída. Seus quinze arquivos foram preservados, incluindo os dois validadores e as instruções. O material inclui regras e descrições, sem os modelos de produção. A origem dos ambientes segue a classificação fornecida. Não houve verificação independente de toda a literatura ou filmografia.

## Módulos revisados e alterados

| Arquivos | Trabalho e evidência |
|---|---|
| main.js, index.html, style.css | Colheita e opções, preparação, modos, inspeção, controles, inventário, tela final e histórico. Menos rótulos sobrepostos na visão geral em world.js |
| game.js, wild.js | Integração de estados de movimento, ataque e ferimentos, decisões de IA, abrigo, aliança, visibilidade e acesso a margens |
| land.js, terrain.js, scenery.js, world.js | Configuração de mapas, altitudes, travessias, túneis, água, luz, clima e projeção. Ajuste do campo visível no mapa e das bordas da galeria |
| inventory.js, gear.js | Contêineres e slots, queda com conteúdo, coleta, conservação, equipamento, munição e aparência. Perfis e materiais reutilizados |
| survivors.js, studio.js, extra.png | Corpos, superfície de rosto por índice, 48 identidades, roupas, cabelo, poses e inspeção. Corrigida a prévia que ficava sem personagem |
| director.js | Regras históricas, ambiente, relógio, recursos, intervenções, patrocínio e transmissão |
| audio.js | Passos por superfície, arco, voo, impactos, defesa, salto, escalada, água, fogo, asas, goteira, barreira e ambiente |
| online.js | Sincronização de comandos e regras da sala, versão do protocolo e tolerância de conexão. Continuação com IA |
| package-game.js, bundle.js, Arena XII.html, licenses.txt | Build do site e arquivo autônomo com texturas, fontes e licenças |

As configurações de distrito, roupa, edição, objeto, perfil de combate, terreno, travessia, eventos e sistemas são consumidas pelos módulos. O manifesto verifica IDs. sources.json é referência editorial. Os parâmetros de design incluem metas ainda incompletas detalhadas em KNOWN_ISSUES.md. A validação estática não garante que cada campo do JSON controle o jogo.

## Testes executados

- **validar_v2.py** validou referências e composição dos elencos. **check.js** executou 4.000 casos de seleção, distribuição em 18 mapas, 20 ciclos de inventário, 35 modelos, 48 atores em nove poses, água, túneis, 28 intervenções e condições de vitória. As verificações de pose procuram transformações inválidas. Não detectam automaticamente toda interseção visual.
- **Escassez e combate** na semente 314159, os três níveis produziram 110, 88 e 48 objetos. O teste de machado atingiu o aliado somente com a opção habilitada. **mechanics.js** verificou as técnicas dos doze distritos, lava e drones. **wild-test.js** cobriu deslocamento, árvore, esconderijo, água, queimadura, curativo e atraso de dano.
- **simulation-test.js** completou as 18 partidas sem valores inválidos de posição, altura ou vida e sem duplicações de baixa. A Floresta terminou aos 1.018 s com dois sobreviventes, a ilha foi interrompida aos 313 s com três, e o Paraíso teve vencedor único aos 367 s. Referências de 1.800 s no primeiro mapa e 390 s nos demais para acelerar a validação. Os outros 15 encerraram com um vencedor.
- **Balanço livre** em três rodadas com referência de 1.800 s e sementes 12345 a 12347, Floresta 1.050,3 s, Relógio 1.356,7 s e Paraíso 1.102,7 s. Ajustar a decisão da IA nas margens reduziu os afogamentos do Relógio de 14 para 2 nessa semente. A amostra não estima a taxa média em todas as edições.
- **npm test** usou o HTML independente com a rede desabilitada. Configurações, Colheita, viagem, entrevista, partida, inventário, câmera, intervenção manual, resultado, retrospectiva e histórico. **offline-qa.js** usou o HTML com o código instrumentado no Chrome. Inventário vazio ao surgir, prévia com tridente, carga de equipamento, travessia a pé com W de uma boca à outra e saída aproximadamente 8 cm depois do limite. Pico de áudio de cerca de 0,286 na amostra com som.
- **Medição em Chrome** a 1200 × 750 em modo automatizado, 180 quadros seguidos por cena na câmera de acompanhamento. Ilha do Relógio com 24 vivos, 60,1 FPS, 102 chamadas de desenho e 224.390 triângulos no quadro registrado. Paraíso com 48 vivos, 58,3 FPS, 116 chamadas e 244.590 triângulos. Uma medição anterior com concorrência de outros testes registrou 46,7 e 56,7 FPS. São médias curtas do intervalo entre quadros. Os testes não isolaram utilização de GPU ou CPU, nem mediram o pior quadro da partida.
- **duel-test.js** abriu dois contextos independentes de Chrome na mesma máquina. Na versão instrumentada conferiu as opções do anfitrião, estados dos 24 personagens em passos coincidentes, ações dos jogadores e troca para IA após saída. A versão pública não expõe o estado interno. O teste observa a indicação de sessão, ações, continuidade e erros de página. Uma execução sob carga caiu aos cinco segundos. A tolerância foi ampliada para exigir várias verificações consecutivas sem dados depois de 12 segundos. A causa exata da interrupção não foi isolada.

Consulte README.md para reproduzir os comandos. A documentação de limitações e o roteiro continuam fazendo parte da entrega.


## Verificação de distribuição

Depois do ajuste de tolerância, o teste instrumentado e o teste no site público passaram com escassez alta e dano entre aliados habilitado pelo anfitrião. As duas sessões continuaram localmente após a saída do convidado. O conteúdo dos 16 arquivos servidos em https://arena12.vercel.app foi comparado byte a byte com a compilação local. O site usa apenas arquivos de distribuição. A pasta capturas do ZIP contém amostras do Chrome. As imagens mostram partidas de teste e incluem uma prévia com equipamento fornecido pelo teste após a largada.

## Revisão de terreno, galerias e combate

A projeção antiga podia inverter a encosta e esticar a imagem da galeria. A nova malha limita a inclinação em relação à câmera e usa a interpolação dos triângulos para apoiar os pés. A galeria tem paredes independentes do piso, pilares, raízes, luzes e uma passarela central sobre a água. A ponte externa usa a mesma área orientada para liberar a vegetação, calcular a altura dos pés e evitar natação sobre as tábuas. O teste de campo revelou interseções de água e uma rocha na ponte durante o desenvolvimento.

- ridge-test.js percorreu 154 trajetos nas duas direções somadas em 18 mapas, verificou a continuidade e a área livre das pontes e exercitou ataques, guarda, esquiva e contra-ataque. field-test.js registrou nove enquadramentos no Chrome. O teste de campo posiciona os atores para inspecionar os locais.
- Em uma amostra local de 180 quadros por cena no Chrome a 1200 × 750, offline-qa.js mediu 60,2 FPS com 24 vivos e 57,6 com 48, em escala de renderização integral. Há redução adaptativa sob carga. O teste de teclado percorreu a galeria e saiu pelo lado oposto. São medições breves, anteriores ao último ajuste de espaço livre nas pontes.
- As galerias continuam lineares. Há vegetação com imagens orientadas para a câmera e articulações simplificadas nos personagens. As sementes e combinações de eventos não foram todas inspecionadas visualmente.
- A produção acompanha main via GitHub. deploy-site.js separa a distribuição e registra a revisão em version.json.

## Revisão das largadas e do deslocamento

- As 18 simulações chegaram ao desfecho esperado. O verificador de dados, check.js, mechanics.js, wild-test.js, ridge-test.js e canopy-test.js passaram. O teste de automação do movimento verificou subida e descida em quatro mapas, as duas quantidades de participantes na lagoa, as doze rotas, o relógio e os novos recursos de sobrevivência. Para testar a pesca isoladamente, a cena de teste removeu o saque próximo que ocupava a ação E.
- O teste de abertura em Chrome registrou a 10ª, 50ª, 74ª e 75ª. Ele verificou a eliminação por movimento na plataforma armada. Foram retirados obstáculos sobre o lago, corrigidas lacunas na boca do túnel e revista a visibilidade da copa. O Chrome confirmou a subida com W, a descida com S e o percurso completo da galeria com W em posições de partida preparadas pelo teste.
- Um clique no mapa falhou durante a troca de tributo a 32×. A passagem automática da câmera agora atualiza o seletor existente e a eliminação remove apenas as opções correspondentes. O segundo teste do modo Idealizador chegou ao resultado e histórico.
- Na execução final do Chrome a 1200 × 750, 180 quadros de acompanhamento em escala integral deram 60,2 FPS no Relógio com 24 vivos e 48,8 FPS no Paraíso com 48 vivos. Na segunda cena, o último quadro tinha 241 chamadas de desenho e 267.120 triângulos. Uma execução anterior com 44 vivos ficou em 45,3 FPS. O duelo instrumentado comparou os estados nos passos 60, 90, 120 e 150 na mesma máquina e verificou a continuação local.

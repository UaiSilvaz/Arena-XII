# ARENA XII • documento de design

## Referências e precedência

O projeto nasceu como simulação de uma disputa de sobrevivência em arena isolada com doze distritos. O jogador pediu no início um vencedor e uma barreira hostil. As decisões posteriores separam a regra livre dos desfechos históricos e tornam a contração opcional. As conversas *Mapear jogo de sobrevivência* e *planejamento da expansão* compartilham trechos. As duas cópias coladas, os onze anexos visuais e os quinze arquivos de arena_xii_presets_v2 foram considerados. O segundo pacote é cumulativo. Os links dos livros e análises foram registrados em sources.json pelo autor dos presets. A classificação de origem segue esse material. Não houve leitura independente dos cinco livros.

O alvo é um jogo de PC em português, com perspectiva isométrica e sobreviventes humanos originais. A atmosfera vem da escassez, da transmissão pública, dos dilemas entre aliança e combate e da intervenção ambiental. As comparações com LoL e V Rising orientam legibilidade, perspectiva e movimento. Couro, tecido, metal gasto, luz natural e materiais escuros substituem a estética de heróis mágicos. Interface preta, ouro envelhecido, aço e sinais vermelhos. A meta é 60 quadros por segundo, sujeita ao hardware e à cena.

## Edição

- **Histórico** usa as seis edições numeradas. A 74ª encerra ao restarem dois. A 75ª é interrompida sem vencedor ao atingir 84% da duração de referência ou três sobreviventes. O gatilho e a composição da dupla são decisões de design. A 50ª recebe quatro participantes por distrito. A 10ª usa uma preparação abreviada.
- **Universo Infinito** aceita uma arena escolhida ou sorteada. Um vencedor, ou empate se todos caírem no mesmo passo. A opção de 48 está disponível nas arenas de 24. O Paraíso permanece com 48.
- **Espectador** usa elenco totalmente autônomo, controle de velocidade, visão geral e acompanhamento automático ou manual. **Idealizador** permite também marcar eventos no terreno e provocar intervenções pelo painel Ambiente.
- **Duelo online** usa dois humanos e IA nas demais vagas. Personagens sorteados e sincronização direta entre as abas dos participantes. O plano futuro de até 24 humanos depende de outra arquitetura.

Depois de escolher a edição e o corpo, a Colheita reserva a vaga, sorteia os nomes e mostra traço e distrito. A preparação oferece combate, agilidade ou patrocínio. Viagem e entrevista são decisões textuais opcionais sobre voluntariado, despedida, desfile, mentor e compromisso público. A escolha pode criar uma aliança inicial, reduzir fadiga ou aumentar a atenção de patrocinadores. A contagem individual de 60 segundos pode ser pulada. Há uma trégua inicial de 18 segundos para coleta. A classificação, o histórico local e a retrospectiva de posições encerram a edição. As sequências cinematográficas completas permanecem no roteiro.

## Distritos e movimento

A aptidão distrital é uma regra de jogo. Não pretende descrever todos os habitantes de uma região na ficção. Cada linha tem um traje masculino e um feminino com os mesmos atributos de jogo. A edição especial reutiliza esses trajes, com um segundo conjunto de rostos.

| Distrito | Atividade | Natação | Escalada | Resistência |
| --- | --- | --- | --- | --- |
| 01 | Luxo | Sem prática | 0.35 | 0.45 |
| 02 | Defesa e alvenaria | Sem prática | 0.8 | 0.5 |
| 03 | Tecnologia | Sem prática | 0.35 | 0.45 |
| 04 | Pesca | Especialista | 0.45 | 0.85 |
| 05 | Energia | Sem prática | 0.4 | 0.45 |
| 06 | Transporte | Sem prática | 0.45 | 0.65 |
| 07 | Madeira | Básica | 0.8 | 0.75 |
| 08 | Têxtil | Sem prática | 0.35 | 0.5 |
| 09 | Grãos | Sem prática | 0.5 | 0.55 |
| 10 | Pecuária | Básica | 0.55 | 0.65 |
| 11 | Agricultura | Básica | 0.75 | 0.7 |
| 12 | Mineração | Sem prática | 0.7 | 0.65 |

A água rasa permite caminhar. A transição para natação usa profundidade relativa à altura e histerese na saída. O Distrito 4 pode mergulhar com B. Os demais precisam dosar travessias segundo a aptidão. Quem não sabe nadar se debate e perde energia depressa. Peso e correnteza agravam a situação. Atravessar pontes, soltar carga e voltar à margem são alternativas. O relevo usa uma grade de altura interpolada. As montanhas exigem esforço acima dos 38 graus e os trechos mais íngremes têm restrições. Os túneis descem em dois níveis, com parede lateral e água. Caminhar pela abertura atravessa a superfície sem botão nem salto de coordenadas.

## Arenas e referências

Os nomes são rótulos do projeto. As plantas, altitudes, coordenadas, frequência dos eventos e balanço são adaptações originais. A prioridade de implementação segue o pedido mais recente, que coloca o Relógio e o Paraíso à frente do Estádio.

| Arena | Origem no pacote | Elenco | Regiões de referência | Eventos de configuração |
| --- | --- | --- | --- | --- |
| 10ª • Estádio da Capital | Literária | 24 | campo central, arquibancadas, escombros, túneis | snake_mutts, blackout |
| 50ª • Paraíso enganoso | Literária | 48 | prado, bosque, labirinto vegetal, montanha, subnível técnico | unsafe_resources, pollen, mutts |
| 70ª • Vale da represa | Parcial | 24 | represa, vale, encostas, ilhas altas, ponte | quake, flood |
| 73ª • Cidade em ruínas | Filme | 24 | ruas, prédios, pátios, porões, telhados | blackout, dust, collapse |
| 74ª • Floresta temperada | Literária | 24 | clareira central, floresta, lago, campo alto, caverna, encostas | fire, drought, tracker_jackers, mutts |
| 75ª • Ilha do relógio | Literária | 24 | ilha central, lago salgado, doze setores, praias, selva | clock_cycle, center_rotation |
| Ermo gelado | Ambiente citado | 24 | tundra, rochas, lago congelado, abrigos | cold, whiteout |
| Deserto pedregoso | Ambiente citado | 24 | dunas, rochas, cânions, abrigos sombreados | heat, dust, drought |
| Fiordes de vidro | Original | 24 | fiorde, cavernas, ilhas, trilhas altas | tide, cold, fog |
| Montanhas ocas | Original | 24 | montanha, caverna, rio subterrâneo, dolinas | blackout, flood, collapse |
| Pântano silencioso | Original | 24 | brejo, passarelas, ilhas de solo firme, bosque | fog, tide, mutts |
| Jardim de vidro | Original | 24 | estufas, jardins, corredores, reservatório | heat, blackout, fog |
| Complexo industrial | Original | 24 | galpões, pátios, túneis, plataformas | blackout, steam, collapse |
| Floresta vertical | Original | 24 | bosque, pontes, trilhas altas, riachos | storm, fire, mutts |
| Ilha de cinzas | Original | 24 | planície de cinzas, costa, tubos de lava frios, colinas | ash, heat, quake |
| Arquipélago das monções | Original | 24 | ilhas, mangue, praia, pontes, rochedos | storm, tide, flood |
| Cânion dos ecos | Original | 24 | cânion, mesetas, caverna, riacho | dust, flood, heat |
| Pomar artificial | Original | 24 | pomar, canais, silos, bosque | unsafe_resources, fog, blackout |

No Relógio, doze setores revezam perigos locais. As associações definidas no JSON são raios às 12, chuva vermelha à 1, névoa tóxica às 2, primatas às 3 e onda às 10. A referência visual fornecida nesta revisão acrescenta gaios às 4 e insetos às 11. Outros horários no modo livre são criações do jogo. O relógio avança a cada 300 segundos simulados. A Capital em guerra é uma proposta de campanha futura com resgate e fuga, fora das 18 arenas. A cidade da 73ª é uma reconstrução do ambiente urbano citado no material.

## Objetos e combate

Cada item tem um identificador de instância, massa, volume, conservação e posição no mundo ou no corpo. Bolsos comportam 1 L e 1 kg. Mochilas ampliam capacidade. A aljava armazena unidades de flechas. Faca e cantil usam o cinto, aljava e mochila ocupam espaços diferentes e armas compridas têm encaixe nas costas. O jogo reserva o uso das mãos para um único item ativo por vez. As teclas de uso rápido trabalham sobre os mesmos objetos. O dano depende do perfil, fôlego, treino, experiência, proteção e tempo de contato. Armas de alcance usam projéteis e munição. A rede também permite pesca em água rasa. Os valores não são estatísticas do mundo real.

## Ambiente e comportamento

A arena administra tempo, noite, condições climáticas, recursos, zonas, inimigos e presentes físicos de patrocinadores. A barreira física delimita o mundo mesmo sem encolher. A caçada final pressiona os participantes distantes do centro. A sobrevivência envolve vida, fome, sede, sono, fadiga, temperatura, fôlego, hemorragia, fogo, abrigo e carga. Os NPCs alternam objetivos com base em ameaça, visibilidade, ruído recente, habilidade, objetos, ferimentos, memória de agressores e confiança. As alianças são temporárias. Um sinal sonoro e uma transmissão registram cada eliminação. A homenagem noturna considera as baixas desde a noite anterior.

O estado de implementação e as diferenças em relação ao objetivo estão em ROADMAP.md e KNOWN_ISSUES.md. A tabela de regiões acima é referência de projeto e não certificação de que cada estrutura está pronta.

## Ajustes da edição

O anfitrião define duração de referência, escassez e dano entre aliados. A escassez baixa multiplica em 1,3 as tentativas de distribuição. Normal usa 1,0 e alta usa 0,6. O total real depende de obstáculos, conjuntos de arma e munição e abrigos. O dano entre aliados começa desligado. Quando ativo, golpes dirigidos, projéteis e chamas de jogadores podem atingir parceiros. O sistema de mira automática e a IA ainda procuram adversários.

## Rastreabilidade

A referência narrativa da primeira solicitação está no *compartilhamento inicial*. Para as especificações detalhadas, consultar [integração](arena_xii_presets_v2/INTEGRACAO.md), [expansão](arena_xii_presets_v2/LEIA_ME_V2.md), [origens](arena_xii_presets_v2/sources.json) e [manifesto de arte](ASSET_MANIFEST.md). Requisitos de visual ainda não aprovados continuam no roteiro.

## Refinamento de relevo, travessia e combate

As referências de floresta, penhasco, ponte de madeira, ruína e passagem subterrânea orientam composição e luz. Materiais próprios, rochas volumétricas, terreno com limites de inclinação na direção de visão e névoa localizada. As galerias mantêm o percurso a pé, com lanternas, escombros, raízes, pilares e caminho de pedra sobre a água. O minimapa usa as larguras de passagem. O ângulo da câmera permanece fixo.

O terceiro acerto consecutivo amplia o dano e o recuo. X prepara um golpe forte ou um disparo mais potente. A guarda protege o setor frontal. Um aparo nos primeiros 185 ms da guarda contra corpo a corpo abre 750 ms para responder. O intervalo entre tentativas de aparo é de 680 ms. A esquiva cancela a preparação do golpe. O protocolo de duelo também envia X. As constantes são decisões de balanceamento.

## Largadas e travessia automática

As seis referências visuais orientam quatro conjuntos originais. A 10ª usa arquibancadas interrompidas e entulho no centro. A 50ª reúne 48 tributos em volta de 24 canteiros e de uma cobertura de oito painéis. A 74ª começa numa clareira com abrigo de chapas dobradas. A 75ª tem 12 passarelas entre a ilha e a margem com palmeiras. Os pedestais na água oferecem uma rota curta até o piso lateral inclusive a quem não sabe nadar. São interpretações de escala e equilíbrio para o jogo.

O contato frontal contínuo de 0,14 s inicia a subida. Agachar impede a subida automática. É possível ficar no alto soltando a direção. Mudar para uma direção lateral ou oposta dá início à descida. A fase da passada depende da distância percorrida após colisões. A superfície e a galeria compartilham uma máscara de visibilidade durante a aproximação às bocas. O caminho físico é o mesmo nos dois sentidos.

A audiência chega a 30 pontos e favorece entregas mais rápidas. O custo de uma entrega varia de três a cinco pontos. A queda dura três segundos e o suprimento pode ser disputado. Há perda gradual de audiência depois de 12 s imóveis sob cobertura. Fora do Relógio, o diretor pode reagir a 75 s sem eliminação com fogo ou insetos. O jogo acompanha pegadas recentes e sons de corrida na IA. O encerramento voluntário de uma aliança próxima afeta a audiência e impede que a dupla refaça o pacto imediatamente. Os números são ajustes de jogo.

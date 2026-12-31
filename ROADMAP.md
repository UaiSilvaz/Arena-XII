# ARENA XII • marcos da expansão

Leia também [auditoria](AUDIT.md), [limitações](KNOWN_ISSUES.md) e [direção artística e sistemas](GAME_DESIGN.md). O estado **jogável** indica que há uma implementação executável. A aprovação artística final é separada.

| Etapa | Situação atual | Próxima verificação |
|---|---|---|
| Base V2 | Quinze arquivos preservados, IDs integrados e validados, cliente offline e site estático | Manter teste de consistência dos dados após atualizações |
| Colheita e apresentação | Quatro modos, sorteio distrital, 24/48, treino, entrevista, retrospectiva e finais históricos | Validar narrativa de cada época, acrescentar sequência filmada original de viagem, desfile, mentoria e despedida |
| Corpo e figurino | 48 rostos, 24 trajes, nove poses testadas numericamente, Vestiário 360° | Substituir segmentos rígidos por malha com deformação, validar olhos, cabelo e costuras em oito ângulos, mãos e pés em cada pose |
| Catálogo | 35 IDs físicos, 17 perfis, aljava dinâmica, mochila com conteúdo, coleta, descarte e ícones | Finalizar modelos individuais, materiais de alta resolução, animação por arma, segunda mão e transações no contato |
| Floresta 74 | Terreno, recursos escassos, rios, túneis, árvores, clima, perseguição, dupla final | Priorizar cobertura atrás de rochas, cavernas ramificadas e checagem de rotas por semente |
| Relógio 75 | Ilha, passagens, setores com perigos, rotação e interrupção | Detalhar fauna, água, marcos setoriais e diferenças entre regra narrativa e livre |
| Paraíso 50 | 48 participantes, recursos suspeitos e perigos locais | Construir labirinto vegetal e subnível técnico completos. Validar percursos sob intoxicação |
| Outras 15 arenas | Partidas completas com variações de terreno e eventos | Priorizar o Estádio, represa e cidade. Construir arquibancadas, barragem, telhados, interiores, fauna e vegetação exclusivas. Revisar cada região de arenas.json |
| Sobrevivência e sociedade | Combate, condições ambientais, descanso, aptidões, confiança, alianças, patrocinadores, IA e controle de escassez | Ampliar decisões sociais e acampamentos. Medir distribuição de duração, abates e causas naturais em centenas de sementes |
| Diretor | 28 identificadores processados, zonas, ondas, clima, avisos, controle manual e caçada final | Validar combinações simultâneas e diferenciar apresentação, fauna e navegação em cada evento |
| Áudio e desempenho | Síntese contextual, materiais agrupados, geometria reutilizada e descarte de renderização fora de campo | Testar mixagem, medir tempo de GPU, percentis e memória por 60 min em várias máquinas |
| Duelo | Dois jogadores, restante IA, simulação local ao perder conexão | Medir latência, testar redes distintas e criar reconciliação de estado antes de ampliar o número de jogadores |

## Critérios de fechamento

1. Repetir a bateria do README em uma instalação limpa. Exigir zero erros de página, IDs órfãos, duplicações, baixas repetidas ou transformações inválidas.
2. Conferir manualmente todos os equipamentos em cada corpo. Repetir coleta, troca de arma, queda de mochila cheia, escalada, corrida, salto, ataque e água com a câmera próxima.
3. Completar percursos nos dois sentidos em cavernas, margens, pontes, encostas e estruturas. Repetir com IA e com alterações do Diretor durante a travessia.
4. Distinguir uma partida que termina do teste de fidelidade de cada região. Registrar capturas, tempo de quadro e casos de colisão para cada arena. Atualizar o manifesto de origem antes de substituir arte.
5. Manter como propostas futuras a campanha cooperativa de fuga da Capital e as salas com muitos jogadores humanos. Nenhuma delas integra a contagem das 18 arenas desta versão.


## Estado após a revisão das largadas

Implementados os quatro centros distintos, as doze passarelas com pedestais aquáticos, as palmeiras, os canteiros, os corredores das arquibancadas e a transição de câmera para a partida. A subida e a descida de árvores funcionam com as direções. O jogo já simula cobertura com lama e folhas, rastros, detecção de ruído, audiência, entrega com paraquedas e circuitos nos pedestais.

Prioridades de acabamento incluem validar mais sementes sob carga, integrar deformação de malha e apoios das mãos, substituir o restante dos planos de vegetação, ramificar as galerias, aprofundar os patrocinadores, as opções de preparo e os terminais do Distrito 3. As arenas extras mencionadas no texto continuam como referências, fora do conjunto jogável de 18.

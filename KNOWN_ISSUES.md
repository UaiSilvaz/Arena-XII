# Limitações conhecidas da V2

## Visual

- Corpos articulados por segmentos, roupas com materiais e textura e cabeças curvas com projeção dos retratos. Cabelo e silhueta de perfil podem divergir do retrato. As superfícies rígidas ainda podem se cruzar em cotovelos, ombros, punhos, costas e pernas. Falta uma malha humana deformável com pesos calibrados, animação facial e simulação de tecido.
- O equipamento usa modelos originais procedurais, com componentes geométricos simplificados. Perfis de materiais controlam metal e rugosidade. Ainda faltam mapas PBR próprios por item e animações exclusivas para cada objeto. A arma pode ficar desalinhada quando a pose muda. Durante natação e escalada a peça de mão é ocultada.
- O inventário usa uma peça ativa de cada vez, mesmo quando seria possível segurar dois objetos pequenos. A troca atualiza o estado e dispara um gesto. Falta sincronizar toda transferência com o quadro exato do contato da mão. Lona e saco de dormir ativam repouso, sem montagem de acampamento persistente.
- Parte da vegetação, criaturas e obstáculos usa atlas desenhado sobre a cena 3D. Existem estruturas modulares simplificadas. Faltam construções inteiramente exploráveis, interiores por pavimento, iluminação de produção e substituição dos elementos geométricos provisórios. A oclusão entre camadas pode falhar perto de encostas.

## Mundo e simulação

- As 18 configurações compartilham funções de relevo, caminhos, distribuição e eventos. As plantas e regiões propostas pelos presets não estão todas construídas. Os perigos por vezes compartilham dano de área, efeito climático ou perseguição. A fauna e as intervenções seguem regras simplificadas.
- Túneis de 44 m com duas bocas e variação vertical. Cada galeria é linear. A visibilidade usa um recorte do terreno com iluminação local e escurecimento lateral. Faltam galerias ramificadas, malha de navegação por andar, descoberta progressiva completa, colisão de câmera por volume, continuidade visual perfeita na boca e garantia de travessia em todas as sementes.
- A elevação é interpolada. A escalada usa regras de inclinação e fôlego. Os apoios das mãos, beiradas, quedas, mergulho e flutuação são aproximações. Não há simulação volumétrica de água.
- A IA usa navegação local, objetivos e decisões por estados. Pode tomar desvios ruins, insistir em obstáculos ou morrer afogada. O teste de 18 partidas não cobre todas as combinações de semente, clima e carga. A caçada final e a duração prevista são convenções de jogo.
- As cerimônias são interações de texto. A retrospectiva mostra posições amostradas da partida mais recente. Não existe gravação integral de vídeo ou de comandos. A câmera da partida tem ângulo fixo e zoom. A rotação livre está no Vestiário.

## Som, rede e distribuição

- Os efeitos são sintetizados. O teste mediu sinal no destino de áudio. A validação auditiva individual de cada som, a mixagem em diferentes dispositivos, vozes e trilha orquestral permanecem pendentes.
- Duelo experimental para dois com IA. Os dois personagens são sorteados. A sala usa PeerJS e WebRTC, sem servidor dedicado de simulação, substituição de anfitrião remoto ou reconexão persistente. Redes restritivas, suspensão da aba, divergência de simulação ou indisponibilidade da sinalização podem interromper a sessão. A continuação após desconexão é local.
- Validação em Chrome de desktop na mesma máquina. Ainda faltam testes entre redes físicas, placas integradas mais lentas, sessões longas de memória e navegadores móveis. O HTML independente incorpora texturas em base64 e tem cerca de 47 MB. Não há suporte a controles por toque.

## Revisão de movimento e largada

As quatro largadas possuem cenários próprios, mas as demais edições ainda reaproveitam parte da composição. A abertura panorâmica mantém o enquadramento parado até a aproximação final. A oclusão de alguns modelos usa transparência ou recorte pontilhado, que pode ficar visível em movimento. O cenário do estádio admite saída por corredores para o restante do mapa. As passagens são lineares.

A camuflagem usa uma ação contextual, sem itens separados para lama e folhas. O tratamento de água é simplificado. O Distrito 3 recupera circuitos e arma descargas, sem terminais de controle. A audiência utiliza uma pontuação única por tributo. As intervenções e o resgate aquático de aliados são simulados. O relógio pode ser interrompido antes de completar as doze etapas. A visibilidade no início apresenta os tributos nos pedestais antes da aproximação da câmera.

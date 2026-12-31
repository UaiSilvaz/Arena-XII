# ARENA XII — presets e contrato de integração v1

Pacote de configuração independente de engine, para integrar ao projeto existente com Codex. Não contém modelos 3D, texturas, áudio, cenas executáveis ou código de gameplay. Todos os IDs de assets e ossos são contratos lógicos a resolver no projeto. As imagens do usuário são referências de estilo, não assets liberados para redistribuição. Os parâmetros são propostas de balanceamento, não fatos dos livros.

## Ordem de execução
1. Detectar engine, linguagem, cenas, rig, inventário, IA, física, câmera e testes atuais. Não recriar o projeto.
2. Importar JSON com validação e IDs estáveis. Resolver referências a assets reais via manifesto local e informar faltantes. Não substituir silenciosamente por primitivas em produção.
3. Corrigir o personagem original: testar modelo base isolado, UV, materiais por superfície, texturas, normais, rig e pesos, cabelo e roupas. Usar malhas de ocultação corporal por peça quando necessário. Checar importação em todas as poses.
4. Integrar sorteio, roupa inicial e equipamento físico; depois implementar travessia e IA; por último, eventos e acabamento.

## Direção artística e assets
Semirrealismo isométrico, proporções humanas, materiais PBR de tecido fosco, couro, metal e madeira, sem texturas fotográficas esticadas sobre blocos. Garments independentes, rig humanoide compartilhado ou retargeting comprovado; cada variante deve ser testada em corrida, agachamento, escalada e água. Ajustar encaixes para cada rig/corpo com transforms locais e salvar offsets por asset. Em Godot, se for a engine detectada, usar BoneAttachment3D ou equivalente; não presumir nomes de ossos importados. Preferir GLB quando adequado ao pipeline. Testar transparência do cabelo, mapas normal/roughness e color space; não mascarar defeitos com desfoque. Criar cena de inspeção 360° com luz neutra, alternância de roupas/itens e todas as animações. Não usar assets sem licença.

## Sorteio e geração
Jogador escolhe somente preferência masculino/feminino; gerar semente de partida, sortear uniformemente distrito 1–12, reservar slot do sexo escolhido, preencher todos os demais com NPCs e atribuir nomes/rosto/atributos únicos. Não oferecer reroll dentro da edição. Modo espectador preenche todos os slots com NPCs. Edição padrão 24 (1+1 por distrito), especial 48 (2+2). A diferença de aptidão é distrital e individual, não um bônus de gênero. Perfis de água são uma regra de design: 4 especialista, 7/10/11 básico (hipótese de exposição a rios), demais não nadadores por padrão; não é uma regra canônica universal. O jogador vê aptidões após sorteio. Sem armas, mochila, comida, dinheiro ou ferramentas no spawn; roupa e bolsos simples são a exceção visual. O jogador pode coletar itens apenas depois do início.

## Inventário, equipamento e animação
Uma instância possui identificador único e um único local lógico: chão, mão, encaixe externo, bolso ou contêiner. O modelo visível deriva do estado; nunca duplicar mesh por atualização de UI. Coletar verifica alcance, slot, volume e massa; operação atômica. Arco em uso reserva duas mãos, aparece na mão de apoio; guardado ocupa costas. Aljava e mochila têm pontos distintos, com offsets ajustados juntos. Equipamentos internos não ficam visíveis. Se mochila cai, seus objetos internos e acessórios presos seguem a mochila; reanexar ao novo dono sem duplicar. Se não existir encaixe, rejeitar ou pedir descarte explícito. Sincronizar animações e estado, inclusive interrupções. Peso afeta velocidade, fadiga e natação. Itens físicos no chão têm colisão/interação simples, sem simular física cara desnecessariamente.

## Mundo contínuo
Caverna: entrada e saída por caminhada real, sem tecla, tela de carregamento ou teleporte. Geometria transitável com colisões, tetos, passagens, iluminação local, sons e mapas em níveis. A câmera esconde apenas teto/parede que obstrui visão, não revela NPCs atrás de paredes. Pode usar streaming assíncrono invisível com margem, sem interromper o movimento; níveis sobrepostos devem preservar altura e conectividade. Conectar navegação de superfícies compatíveis; usar links explícitos quando existe travessia especial, não para teleportar. NPCs seguem as mesmas rotas e restrições.

Montanha: inclinação suave caminhável; inclinação intermediária exige esforço; superfície de escalada autorizada aciona transição ao avançar, sem tecla de interação dedicada; obstáculos verticais comuns bloqueiam. Verificar espaço de saída, stamina, colisão, retorno ao solo e câmera. Não permitir correr em parede ou atravessar terreno. Controles normais de movimento determinam a direção.

Água: usar volumes com superfície e profundidade, entrada automática em wade/swim, histerese contra oscilação na margem. Não nadadores conseguem vadear águas rasas e se debatem em profundidade; básicos nadam com maior esforço; especialistas nadam e podem mergulhar. Recuperação ao voltar à margem. Correnteza, carga e fôlego como variáveis de jogo. NPCs avaliam risco e evitam travessias que não conseguem cumprir. Não usar uma animação de caminhada sobre água. Parâmetros ajustáveis em playtest.

## IA e diretor
Ações de exploração, coleta, retorno à margem, busca de abrigo e travessia dependem de percepção limitada e aptidão individual. Diretor da arena publica eventos e muda zonas; não teleporta NPCs ou ignora regras físicas. Eventos de eliminação idempotentes, atualização do HUD e memorial noturno; modo padrão termina com um sobrevivente, empate apenas se todos forem eliminados no mesmo tick final. No modo jogador, mapa e câmera respeitam percepção; espectador pode seguir qualquer participante.

## Critérios de aceitação no jogo (a executar no projeto)
- 1000 sorteios seeded reproduzíveis; nenhuma preferência de gênero altera distribuição do distrito; 24/48 slots únicos e completos.
- Spawn de 24/48 personagens com roupas corretas e absolutamente nenhum item de sobrevivência.
- Coletar/guardar/equipar/soltar arco e mochila 20 vezes; nenhuma duplicação, item flutuante ou perda de conteúdo.
- Testar as 24 combinações de roupa em poses de idle, caminhada, corrida, escalada e natação; inspeção 360°, luz neutra e zoom.
- Caminhar pela entrada de uma caverna, cruzar dois níveis e sair por outra abertura, sem interação, teleporte, clipping, perda de controle ou NPC preso.
- Subir e descer encostas permitidas; bloquear paredes não escaláveis; recuperar controle após interrupção da escalada.
- Entrar em água rasa e profunda nos três perfis; testar saída, carga pesada, IA e transições nas margens.
- Rodar partidas autônomas com 24 e 48 NPCs; registrar terminações, erros, CPU/GPU e FPS real no hardware-alvo.
- Testar campo de força, eliminações sem duplicidade, memorial e vencedor único ou empate final previsto.

## Instrução final ao Codex
Use este pacote como configuração, não como substituto do código atual. Implemente por etapas e faça commits pequenos. Não declare funcionamento sem executar os testes possíveis. Liste arquivos alterados, assets ausentes, problemas de compatibilidade, medidas de desempenho reais e passos manuais pendentes. Não crie contas, serviços pagos ou publique sem solicitação.

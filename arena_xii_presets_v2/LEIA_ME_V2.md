# ARENA XII — expansão V2

Pacote cumulativo: mantém configurações de distritos, trajes, travessia e seleção da V1; amplia equipment.json e acrescenta weapons.json, arenas.json, events.json, mechanics.json, asset_manifest.json e sources.json.

## Prioridade de integração
1. Auditar projeto real e carregar dados com IDs estáveis. Preservar sistemas existentes.
2. Resolver modelos 3D licenciados e corrigir UV, materiais, normais, rigging e sockets; criar cena de inspeção com todas as combinações. Referências de usuário são imagens, não modelos.
3. Implementar estados de item chão / mão / encaixe / contêiner; um único dono. A aljava mostra quantidade real de flechas e a mochila preserva conteúdo quando cai. Usar animação de equipar e guardar com eventos; interrupções não duplicam itens.
4. Implementar primeiro forest_074 em modo sandbox, com terreno contínuo, IA, recursos, diretor e encerramento. Depois stadium_010 e clock_075.
5. Implementar os demais mapas e regras por configuração. Layouts ainda são briefs, não cenas. Não forçar o círculo em modo histórico.
6. No relógio, respeitar setores documentados; deixar os não descritos sem afirmação canônica. No modo sandbox, criar eventos originais explicitamente identificados.
7. Modo histórico: resultados especiais de 74 e 75; modo livre permite um vencedor. 50 tem 48 tributos. 10 tem ritual inicial diferente. Não atribuir números de edição inventados às arenas originais ou mencionadas sem número.
8. Testar partidas completas, navegação em cavernas e água, barreira, HUD, inventário, animações, contagem e desempenho. Não declarar sucesso sem testar.

## Aceitação
- Sem armas/equipamentos no spawn; todos os itens têm instância única.
- Todas as referências JSON válidas; assets ausentes são explicitamente marcados.
- 24/48 participantes conforme configuração; cenário histórico e livre têm condições de término distintas.
- Não nadadores não recebem natação especialista; rotas alternativas e limites físicos são aplicáveis a NPCs e jogador.
- Entrar/sair de cavernas sem botão nem teleporte.
- Eventos sinalizados com regras reproduzíveis e navegação atualizada.
- Sem buracos de colisão ou duplicação de objetos; câmera não revela informações indevidas.
- Validar playtest e FPS no hardware real.

## Limites
Pacote de dados e especificações, não jogo executável, modelos GLB, texturas ou mapas 3D. Valores de inventário e armas são parâmetros fictícios iniciais. Não há licença da franquia concedida por este pacote. Para distribuição comercial, criar identidade própria ou obter autorização.

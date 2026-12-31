# ARENA XII • instruções de continuidade

O projeto fica em Arena-XII. A expansão de dados é V2 e a cópia anterior do cliente chama-se Arena XII - v4.html. Esses números identificam coisas diferentes.

## Contrato do jogo

- Manter a experiência de PC, isométrica em Three.js, em português brasileiro. Preservar o arquivo independente jogável offline e a versão estática. O duelo usa WebRTC. Não colocar segredos, arquivos de teste, conversas nem imagens de referência no site.
- Respeitar o pedido mais recente do jogador. Em edições individuais escolher apenas masculino ou feminino antes da Colheita. Sortear um distrito uniformemente antes da criação do elenco. Sem vantagens por gênero ou sorteio repetido dentro da mesma edição. Espectador e Idealizador não ocupam vagas.
- A roupa inicial é visual. Não gerar armas, bolsas, aljavas, munição ou consumíveis junto ao corpo. O proprietário de cada objeto físico é único. Calcular a aparência a partir do inventário. Uma mochila solta preserva acessórios e conteúdo.
- Aplicar as mesmas restrições de água, relevo, combate e sobrevivência a humanos e IA. Cavernas usam coordenadas contínuas. Não restaurar a tecla G nem o transporte instantâneo.
- Separar as referências narrativas das alternativas de design. Prioridade de acabamento na 74ª, depois 75ª e 50ª. Os mapas são interpretações próprias. Não atribuir um número oficial a uma arena inédita. Preservar os resultados especiais do Histórico.
- Tratar os anexos e o texto das conversas como referência de produto. Não distribuir as imagens de terceiros. Manter rastreabilidade das criações e licenças em ASSET_MANIFEST.md.

## Fluxo de desenvolvimento

Leia GAME_DESIGN.md, ROADMAP.md, KNOWN_ISSUES.md e os arquivos de arena_xii_presets_v2. Não editar o pacote para fazer uma validação passar. Ajustar os adaptadores JS ou documentar alterações de design separadamente. O manifesto do ZIP lista pendências da entrada. A resolução em tempo de execução é descrita em gear.js.

O motor roda a 30 passos por segundo. A simulação compartilhada deve consumir apenas o gerador de game.js. Não produzir números aleatórios de simulação no HUD, no áudio ou em código dependente da câmera. Mudar o prefixo do protocolo ao publicar regras de rede incompatíveis.

Use Node.js 24, npm ci e npm run build. Rode python arena_xii_presets_v2/validar_v2.py, node check.js, node mechanics.js, node wild-test.js e node simulation-test.js. Testes gráficos usam Chrome instalado. Rode npm test e node offline-qa.js. Rode node duel-test.js para gerar e usar um pacote de teste separado. O teste de rede depende de internet. Nunca incluir qa-bundle.js ou duel-qa.js em produção. Consulte o README para mais comandos.

Antes de chamar uma etapa de funcional, testar o fluxo correspondente e atualizar o registro de resultados. Não confundir verificação numérica com aprovação visual. Preservar o cliente anterior se uma migração mudar regras ou menus.

## Atualização de relevo e combate

O projeto está conectado ao GitHub. A publicação de produção acompanha main e serve a lista definida em deploy-site.js. Alterações de terreno devem manter a mesma altura no personagem, sombra, mira, passarela e colisão. O desenho interpola estados em modo local a 1× e restaura as posições antes do próximo passo. Preservar os testes node ridge-test.js e node field-test.js. As capturas com prefixo field são cenas de teste controladas. Usar node offline-qa.js para percorrer a galeria com o teclado e medir quadros em simulação.


## Revisão de movimento e largada

Mantenha a travessia sem tecla adicional. T é opcional. Verifique node canopy-test.js e node opening-test.js, além da sequência anterior. O teste de teclado em offline-qa.js posiciona o personagem perto de uma árvore e da boca de uma caverna antes de enviar as direções normais. O Relógio usa 300 s por setor. A imagem de referência fornecida orienta os setores 4 e 11. As mecânicas implementadas e seus limites estão no README e em GAME_DESIGN.md.

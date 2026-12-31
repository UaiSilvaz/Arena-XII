# Acervo da expansão

## Origem

O arquivo arena_xii_presets_v2.zip contém quinze documentos e scripts. Os 35 registros originais de asset_manifest.json têm estado missing_model, model_uri e license vazios. Esse arquivo foi preservado. Nenhum GLB, FBX, esqueleto, clipe de animação, mapa de materiais, mapa 3D pronto ou gravação sonora acompanhou o pacote. Os modelos de jogo são construídos localmente pelo código. A lista abaixo indica o que o motor consegue gerar. A qualidade artística final e a calibração de cada pose ainda estão em revisão.

| Arquivo | Uso e procedência |
|---|---|
| materials.png | Atlas original gerado para a revisão de relevo, com vegetação rasteira, calcário, solo pedregoso e tábuas de madeira. Os recortes são preparados no navegador por biome.js. |
| gallery.js, grotto.js, biome.js | Superfícies e volumes procedurais, degraus, colunas, passarela, raízes, lanternas, rochas, pontes e correntes de água. |
| survivors.png | Atlas de 24 rostos do projeto, conforme a segunda referência fornecida pelo jogador. A primeira referência de fantasia foi descartada para o elenco. |
| extra.png | Mais 24 rostos gerados para completar a edição de 48. |
| hero.png, platform.png, meadow.png | Arte do projeto para abertura, centro da arena e solo. |
| fabric.png, cavern.png | Texturas de vestuário e rocha usadas no jogo. |
| wildlife.png, trees.png | Atlas de vegetação, fauna e elementos naturais do projeto. Há elementos planos combinados com geometria 3D. |
| survivors.js, gear.js, studio.js | Malhas e articulações originais, equipamentos com materiais MeshStandardMaterial, encaixes, ícones e inspeção em WebGL. |
| audio.js | Síntese Web Audio e controle de volume. |
| licenses.txt | Licenças das dependências distribuídas e das fontes Anton, Barlow e Barlow Condensed. |

O autor deve confirmar a autorização de uso dos retratos e de qualquer arte anterior antes de distribuição comercial. O pacote de presets não concede licença de franquia. Nenhuma foto de produto dos links compartilhados foi colocada no jogo.

## Referências recebidas

Foram examinados os onze anexos visuais das conversas. Os quatro primeiros servem para conferir cabelo, malha e rosto, roupa de campo escura com detalhes vermelhos, mochila de expedição e leitura isométrica ao entardecer. Os sete seguintes orientam as silhuetas dos itens. Os nomes originais estão abaixo. As sugestões externas da resposta do ChatGPT foram consideradas pelos títulos disponíveis. Nem todas as miniaturas externas tiveram a imagem em resolução integral verificada.

- image(20261228-174146).webp → quiver
- image(20261228-174206).webp → longsword
- image(20261228-174218).webp → sai
- image(20261228-174234).webp → trident
- image(20261228-174253).webp → nunchaku
- image(20261228-174322).webp → spiked_club
- image(20261228-174417).webp → battle_axe

## Resolução dos 35 IDs

gear.js cria uma raiz por item, agrupa superfícies por material e reutiliza malhas em instâncias. O mesmo construtor atende a cena, ao corpo e ao Vestiário. A tabela identifica as famílias que compartilham perfis, texturas, poses ou detalhes. Para substituir, mantenha os IDs, valide a escala no Vestiário e refaça o teste de inventário. O slot lógico é definido em equipment.json. Itens dentro da mochila não ficam visíveis por fora.

| Item | ID passado a model | Encaixe de mão | Local de armazenamento previsto no preset |
|---|---|---|---|
| Mochila pequena | small_pack | — | back_pack |
| Mochila de expedição | large_pack | — | back_pack |
| Arco | bow | hand_l | back_weapon |
| Aljava | quiver | — | back_quiver |
| Flechas (unidade) | arrows | — | — |
| Faca | knife | hand_r | belt_r, belt_l |
| Machadinha | hatchet | hand_r | pack_side_r, belt_r |
| Cantil | canteen | — | belt_l, pack_side_l |
| Corda | rope | — | pack_side_l, pack_side_r |
| Kit de recuperação | medkit | — | belt_l, belt_r |
| Ração | food | — | — |
| Lanterna | torch | hand_r | belt_l, belt_r |
| Lança | spear | hand_r | back_weapon |
| Espada longa | longsword | hand_r | back_weapon |
| Espada curta | shortsword | hand_r | belt_r, back_weapon |
| Tridente | trident | hand_r | back_weapon |
| Machado | battle_axe | hand_r | back_weapon |
| Adaga | dagger | hand_r | belt_r, belt_l |
| Foice | sickle | hand_r | belt_r, belt_l |
| Sai | sai | hand_r | belt_r, belt_l |
| Nunchaku | nunchaku | hand_r | belt_r, belt_l |
| Clava espinhosa | spiked_club | hand_r | back_weapon |
| Escudo | shield | hand_l | back_weapon |
| Estilingue | slingshot | hand_r | belt_l, belt_r |
| Rede | net | hand_r | pack_side_l, pack_side_r |
| Saco de dormir | sleeping_bag | — | pack_side_l, pack_side_r |
| Extrator de água | spile | — | belt_l, belt_r |
| Binóculo | binoculars | hand_r | belt_l, belt_r |
| Lona | tarp | — | pack_side_l, pack_side_r |
| Curativo | bandage | — | — |
| Ração extra | rations_extra | — | — |
| Munição de estilingue | stones | — | — |
| Bobina de fio | wire | — | pack_side_l, pack_side_r |
| Zarabatana | blowgun | hand_r | back_weapon |
| Dardos de jogo | game_darts | — | — |

As armas de lâmina compartilham construção de punho. Hastes e flechas usam perfis torneados. Os demais itens incluem extrusões, cordões curvos, volumes de tecido, recipientes, ração em forma de fruta, curativo enrolado e munição. A aljava usa a quantidade calculada pelo inventário. Malhas, mãos, encaixes e animações ainda precisam de validação artística em todas as combinações. A tabela não equivale a 35 modelos externos licenciados.

## Conjuntos de largada

landmarks.js, palms.js e terrain.js criam a cobertura de painéis, o metal dobrado, a arquibancada, o entulho, as passarelas, a lagoa animada, as palmeiras e os canteiros. A textura das pétalas é gerada durante a construção da cena. As seis imagens da solicitação foram usadas como referências de composição. Não foram incluídas no pacote.

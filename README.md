# Cerco Z

**Cerco Z · Três Batidas** · Panzer Studios · [Versão pública](https://jeanbernardes.github.io/cerco-z/)

![Menu inicial de Cerco Z](inicio.png)

Em **Novo jogo**, escolha Campanha para seguir a história, Sandbox para treinar uma onda em qualquer região com créditos infinitos e base protegida, ou Sobrevivente para enfrentar níveis progressivos e um chefe a cada cinco níveis.

Use **M → Menu principal → Carregar/Salvar** para guardar a defesa em um dos três espaços locais, inclusive durante uma onda. Para voltar depois, abra o jogo no mesmo navegador e endereço e escolha Carregar/Salvar. Limpar os dados do site remove os arquivos salvos. A gravação da partida é manual.

Em **Configurações**, ajuste som, velocidade inicial e exibição da abertura. Em **Info**, reveja a introdução. **Sair** encerra a sessão. Se a aba permanecer aberta, feche-a manualmente.

Proteja a base por cinco ondas em cada região. Vença a Floresta Norte para liberar o Vale da Ferrugem e depois a Serra Glacial. Você começa cada região com 200 créditos e 10 pontos de vida.

Antes de posicionar a primeira defesa, use **Nova rota** para variar o caminho e os locais de construção. Reiniciar preserva o traçado. Recarregar a página restaura o padrão.

1. Escolha Sentinela para tiro rápido, Gelo para desacelerar grupos ou Morteiro para dano em área.
2. Clique ou toque em um **+** para construir. Inicie a onda quando estiver pronto.
3. Use os créditos dos abates para ampliar sua defesa. Selecione uma torre construída para melhorar ou vender.

4. Escolha Lia ou Bento e toque no cenário. O herói é gratuito e pode ser reposicionado pelo mesmo botão. Lia usa Precisão contra o inimigo com mais vida. Bento lança uma granada sobre a maior concentração de zumbis. O botão Especial recarrega em 16 segundos de combate.
5. Com 60 créditos, posicione uma barricada na estrada. Os soldados atiram enquanto a barreira resiste. No nível 3 de cada torre, escolha Força para aumentar o dano ou Rajada para aumentar a cadência.
6. Na quinta onda, impeça a chegada do chefe à base. O Carniceiro corre, o Blindado ativa armadura e o Arauto acelera a horda. Cada chefe causa 10 de dano ao escapar.

Use **1, 2 e 3** para selecionar torres, **Espaço** para pausar e **F** para alternar entre 1× e 2×. O botão Campanha exibe as regiões. Os desbloqueios ficam no armazenamento local do navegador quando disponível.

![Regiões da campanha](campanha.png)

## Menu e construção

Use **M** ou **☰** para abrir o menu e suspender o combate. Feche com **M** ou **Esc**. Toque numa placa para escolher a torre e consultar os valores. Para construir diretamente em sequência, selecione antes a torre pelo arsenal ou pelas teclas 1–3. Toque em uma torre construída para consultar atributos, melhorar ou vender.

## Testes

[Relate um problema ou dê sua opinião](https://github.com/jeanbernardes/cerco-z/issues/new). Inclua navegador, dispositivo, onda, torres usadas e o que aconteceu. Se venceu, quantos pontos de vida sobraram?

Para jogar offline, extraia o ZIP do repositório e abra index.html mantendo os scripts e estilos na mesma pasta. Para testar a lógica com Node.js, execute `node test.cjs`, `node campaign-test.cjs` e `node modes-test.cjs`.

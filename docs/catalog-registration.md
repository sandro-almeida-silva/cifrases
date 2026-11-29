# Cadastro de músicas a partir de partituras

Procedimento **obrigatório** para cadastrar músicas no catálogo (`src/domain/songs/catalog.ts`) a partir de fotos, PDFs ou textos fornecidos. Nasceu do #85/#86: o acorde precisa trocar no tempo certo, então ele deve ficar sobre a sílaba exata da partitura.

## Regras de fidelidade

1. **Tom:** manter exatamente o tom mostrado na partitura (`key`). Nunca transpor ao cadastrar.
2. **Letra e ordem:** usar a letra da partitura fornecida, na mesma ordem das seções. Não completar com texto de outras fontes sem avisar o usuário. Estrofes cortadas pela foto ficam incompletas e isso deve ser dito ao usuário.
3. **Posição:** `chord.position` é o índice do caractere da letra sob o acorde (ver `docs/song-format.md`). Acorde depois do fim da letra usa `position >= text.length`.
4. **Não chutar a olho.** Posição só com medição (abaixo) ou, para manuscrito, leitura estimada **declarada como estimada**.
5. Cifras só de conteúdo que o usuário tem autorização de usar (uso pessoal da própria partitura).

## Medição por tipo de partitura

Endireitar a imagem (rotação 90° e/ou deskew) antes de medir. Usar limiar adaptativo (pixel muito mais escuro que a vizinhança) quando houver sombra.

| Tipo | Método | Precisão |
| --- | --- | --- |
| Fonte monoespaçada (Courier, Roboto Mono) | `tools/catalog-measure/mono_grid.py`: ajusta posição e largura da célula de cada linha ao padrão letra/espaço e calcula `(x_acorde - x0) / cw`. Os índices caem em inteiros quase exatos (erro < 0,3). | exata |
| Fonte proporcional (Arial, Times) | `tools/catalog-measure/proportional.py`: agrupa os pixels em palavras, mapeia letras a faixas de pixels e escolhe o caractere sob o **centro da primeira letra** do acorde. Conferir a montagem gerada (caixa verde sob cada acorde). | ±1 letra dentro da mesma sílaba |
| Manuscrito | Ler a coordenada da borda esquerda do acorde nos recortes ampliados e converter por larguras da fonte. Acorde riscado/reescrito ao lado de um borrão fica estimado. | ±1 caractere, **avisar o usuário** |

Dicas aprendidas:
- Contar caracteres exatos do texto (inclusive pontuação, pontinhos de "San.....to,", hífens). Erro de contagem desloca todos os índices.
- Numeração "1. " faz parte da linha medida: subtrair o prefixo depois de medir.
- Acorde à esquerda da letra → índice 0; à direita → depois do fim.
- Fotos têm sombra e lixo nas bordas: limitar a faixa de x e usar limiar adaptativo.
- Linhas repetidas devem dar índices equivalentes; divergências grandes indicam erro de medição.

## Validação obrigatória

1. Teste de domínio (`catalog.test.ts`) fixando o caractere sob os acordes de trechos críticos (ex.: "libertar": Dm em "li", G em "ber", C em "tar").
2. Nenhum acorde sobreposto (o teste existente cobre) e todos dentro da linha.
3. E2E `tests/e2e/chord-alignment.spec.ts`: o acorde renderizado deve ficar a ≤ 1,5px do caractere em desktop e mobile.
4. Conferir visualmente no player (mobile) comparando com a foto.
5. `pnpm check` e `pnpm test:e2e`.

## Fontes da internet

Cifras de sites/PDFs de terceiros são conteúdo protegido: usar só como **referência** (tom, acordes, posição) para conferir a partitura do usuário, sem copiar letras que ele não forneceu e sem trocar o tom. Se o ambiente não alcançar o host (rede restrita), pedir ao usuário uma foto melhor ou o texto digitado.

## Atualização nos aparelhos (obrigatório) — #94

As músicas do catálogo são copiadas para o `localStorage` de cada aparelho na primeira abertura. `seedCatalog` **só substitui essa cópia quando `CATALOG_REVISION` (em `src/domain/songs/catalog.ts`) é maior que o `catalogRevision` gravado na cópia**. Por isso:

1. **Toda vez que a letra ou os acordes de qualquer música do catálogo mudarem, incremente `CATALOG_REVISION`.** Sem isso, as correções não chegam a quem já tem a música (foi o que manteve acordes fora da sílaba em celulares mesmo depois de #85/#86).
2. A versão anterior é guardada em `cifrases:catalog-backups:v1` (as 20 mais recentes) antes de ser substituída.
3. Cópias que o usuário editou no editor (`catalogCustomized`) e músicas do próprio usuário nunca são alteradas.
4. Músicas excluídas pelo usuário não são recriadas.
5. Teste em `catalog.test.ts` (revisão) e E2E `tests/e2e/catalog-upgrade.spec.ts` cobrem o fluxo.

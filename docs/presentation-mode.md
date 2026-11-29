# Modos de apresentação

## Modo Celebração 16:9

Experiência para TV, projetor ou outro dispositivo de apresentação.

Regras:

- reutiliza a mesma entidade `Song` do player;
- não mantém cópia paralela do conteúdo;
- prioriza legibilidade à distância;
- suporta tela cheia quando disponível;
- usa configuração de apresentação sem alterar a música persistida.

Relacionada às issues #22 e #23.

## Modo palco / teleprompter

Projeção de execução focada no músico em monitor de palco.

Regras:

- reutiliza `Song` e `SongTimeline`;
- remove navegação desnecessária;
- permite atalhos de teclado;
- acompanha a linha ativa e o auto-scroll quando houver timeline;
- funciona também sem timeline;
- não altera a música persistida;
- respeita acessibilidade e redução de movimento.

Atalhos da primeira versão:

| Tecla | Ação |
| --- | --- |
| Space | Pausar/retomar |
| ArrowDown / ArrowRight | Avançar |
| ArrowUp / ArrowLeft | Voltar |
| + / - | Aumentar/reduzir velocidade |
| 0 | Restaurar velocidade |
| F | Tela cheia |
| Esc | Sair do modo |

Relacionada à issue #37 e às capacidades das issues #9, #11, #12 e #28.

## Tela cheia do player em celular e tablet

Botão **Tela cheia** do player (issue #89). A estratégia é escolhida por detecção de capacidades em `src/lib/fullscreen.ts`:

| Navegador | Comportamento |
| --- | --- |
| Com Fullscreen API (desktop, Android/Chrome, iPad) | Tela cheia nativa; em seguida tenta `screen.orientation.lock("landscape")`. Ao sair, chama `unlock()`. |
| Sem Fullscreen API (iOS Safari/iPhone) | Tela cheia **simulada**: o player cobre toda a viewport (`fixed inset-0`, `100dvh`, respeitando safe-area) e esconde navegação e cabeçalho. `Esc` ou o botão **Sair da tela cheia** restauram o layout. |

Regras:

- falha no bloqueio de orientação nunca impede a tela cheia;
- se a tela cheia nativa for recusada, usa a simulada;
- em aparelho de toque em retrato, exibe o aviso "Gire o aparelho para a horizontal";
- sair da tela cheia (botão, `Esc`, gesto do sistema) ou deixar o player libera a orientação.

Limitação: o iOS não permite travar a orientação nem usar a Fullscreen API em páginas; ali o usuário precisa girar o aparelho manualmente (por isso o aviso).

Testes: `src/lib/fullscreen.test.ts` (estratégia) e `tests/e2e/fullscreen.spec.ts` (cenários em `tests/acceptance/home.feature`).

### Conteúdo em tela cheia (#91)

Em tela cheia (nativa ou simulada) o player mostra **somente a música**:

- ficam ocultos, sem desmontar (o áudio não é interrompido): botão Biblioteca, navegação do repertório, título/artista/ações, barra de ajustes, barra de áudio, cards de sincronização e rolagem automática e navegação entre seções;
- a letra usa a altura útil inteira (sem borda, sem raio, padding mínimo com safe-area; o limite de **Largura** é ignorado), com espaçamento compacto e fonte base 25% maior (`FULLSCREEN_FONT_BOOST`); **A−/A+** continuam valendo;
- o bloco da música fica **centralizado** na tela (#95): na horizontal, com a largura da linha mais larga, e na vertical quando a música cabe na tela. As linhas continuam alinhadas à esquerda dentro do bloco, para a cifra seguir legível sobre a letra; linhas mais largas que a tela rolam na horizontal;
- a página declara `viewport-fit=cover` (`src/app/layout.tsx`): em aparelhos com recorte (notch/câmera) o conteúdo ocupa também essa área, protegido por `env(safe-area-inset-*)` (no `body` e na tela cheia);
- controles flutuantes: **Sair da tela cheia** (sempre visível) e **Controles**, que abre um painel com A−/A+, −½/Original/+½ e Pausar/Retomar rolagem. O painel fica fechado por padrão;
- rolagem automática, linha ativa e áudio continuam funcionando;
- o aviso "Gire o aparelho" é uma etiqueta pequena na base da tela.

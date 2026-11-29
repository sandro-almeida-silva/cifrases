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

Feature: Biblioteca musical

  Scenario: músico encontra uma música e abre o player
    Given a biblioteca foi carregada
    When o músico abre uma música
    Then a cifra deve ser exibida no modo músico

  Scenario: músico cadastra uma música
    Given o editor está aberto
    When o músico informa o título e salva
    Then a música deve abrir no player

  Scenario: músico usa tela cheia em navegador sem Fullscreen API (celular)
    Given o navegador não oferece Fullscreen API
    And o músico está tocando uma música
    When o músico entra em tela cheia
    Then o player deve ocupar toda a viewport
    And o controle deve oferecer sair da tela cheia
    When o músico sai da tela cheia
    Then o layout normal deve ser restaurado

  Scenario: músico usa tela cheia nativa e a orientação é travada em paisagem
    Given o navegador oferece Fullscreen API e bloqueio de orientação
    And o músico está tocando uma música
    When o músico entra em tela cheia
    Then o navegador deve receber o pedido de orientação paisagem
    When o músico sai da tela cheia
    Then o bloqueio de orientação deve ser liberado

  Scenario: aviso para girar o aparelho em retrato
    Given o aparelho é de toque e está em retrato
    And o músico está tocando uma música em tela cheia
    Then o player deve pedir para girar o aparelho para a horizontal

  Scenario: tela cheia mostra somente a música
    Given o músico está tocando uma música
    When o músico entra em tela cheia
    Then somente a letra e a cifra devem aparecer com os botões Controles e Sair da tela cheia
    And a letra deve usar toda a largura da tela
    And o áudio não deve ser interrompido

  Scenario: ajustar fonte e tom sem sair da tela cheia
    Given o músico está em tela cheia
    When o músico abre Controles e aumenta a fonte e sobe meio tom
    Then a letra deve crescer e os acordes devem ser transpostos
    And a tela cheia deve continuar ativa

  Scenario: acorde acompanha a letra em qualquer fonte
    Given uma música com letras acentuadas
    And o aparelho substitui a fonte monoespaçada por uma proporcional
    When o músico abre o player
    Then cada acorde deve ficar sobre o caractere indicado na posição

  Scenario: catálogo corrigido chega ao aparelho que já tinha a música
    Given o aparelho tem uma cópia antiga de uma música do catálogo
    When o músico abre a biblioteca
    Then a cópia deve ser substituída pela versão corrigida do catálogo
    And a versão anterior deve ser guardada em backup
    But uma cópia editada pelo músico não deve ser alterada

  Scenario: música centralizada na tela cheia
    Given o músico está tocando uma música
    When o músico entra em tela cheia
    Then o bloco da música deve ficar centralizado na tela
    And a página deve usar a área do recorte da tela

  Scenario: letra e cifras com um único clique
    Given a biblioteca foi carregada
    When o músico clica em uma música
    Then a letra e as cifras devem aparecer imediatamente
    And não deve existir a tela de detalhes com a estrutura

  Scenario: ações da música sem passar por detalhes
    Given a biblioteca foi carregada
    Then o cartão da música deve oferecer editar, duplicar e excluir
    And o player deve oferecer apresentar e voltar para a biblioteca

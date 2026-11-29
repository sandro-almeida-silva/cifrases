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

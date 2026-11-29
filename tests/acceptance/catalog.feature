Feature: Catálogo inicial de músicas

  Scenario: biblioteca nova já traz as músicas do catálogo
    Given o músico abre o Cifrases pela primeira vez
    Then a biblioteca lista as 8 músicas do catálogo
    And cada música abre no player com os acordes no tom original

  Scenario: o catálogo não duplica nem recria músicas excluídas
    Given a biblioteca já foi carregada uma vez
    When o músico exclui uma música e recarrega a página
    Then a música excluída não volta e nenhuma outra é duplicada

  Scenario: deploy novo não deixa a página quebrada por cache antigo
    Given um service worker antigo com HTML em cache
    When o músico abre o Cifrases após um novo deploy
    Then a página carrega com estilo e a biblioteca é exibida

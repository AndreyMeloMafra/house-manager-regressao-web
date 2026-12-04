# language: pt
@pendente @refeicoes
Funcionalidade: Organizar o cardápio semanal da casa

  @HU-REF-001
  Cenário: Planejar uma refeição sem alterar a lista de compras
    Dado um cardápio semanal e uma lista de compras da mesma casa
    Quando um Morador salva "Sopa de legumes" no jantar
    Então o jantar aparece no cardápio
    E os itens da lista de compras permanecem como estavam

  @HU-REF-001
  Cenário: Deixar uma refeição em aberto
    Dado uma refeição planejada no cardápio da semana
    Quando um Morador limpa o plano daquela refeição
    Então a posição continua disponível para novos planos
    E as demais refeições e a lista de compras permanecem como estavam

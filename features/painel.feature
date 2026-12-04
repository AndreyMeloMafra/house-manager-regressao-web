# language: pt
@pendente @painel
Funcionalidade: Consultar pendências da casa ativa

  @HU-PAI-001
  Cenário: Acompanhar compras e tarefas pendentes
    Dado uma casa com itens a comprar e tarefas abertas de diferentes moradores
    Quando um participante abre o painel
    Então os cartões mostram as contagens atuais da casa
    E os atalhos abrem A comprar e Pendentes da casa

  @HU-PAI-001
  Cenário: Ocultar indicadores financeiros de um visitante
    Dado uma casa com Financeiro disponível e contas pendentes
    Quando um Visitante com vínculo consulta o painel
    Então os indicadores financeiros não são apresentados

  @HU-PAI-001
  Cenário: Distinguir ausência de pendências de falha de consulta
    Dado uma casa sem itens a comprar e com falha na consulta de tarefas
    Quando um morador abre o painel
    Então Itens a comprar apresenta zero
    E Tarefas em aberto apresenta Indisponível

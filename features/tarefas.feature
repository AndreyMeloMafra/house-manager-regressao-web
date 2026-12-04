# language: pt
@pendente @tarefas
Funcionalidade: Atribuição e acompanhamento de tarefas da casa

  @HU-ATV-001
  Cenário: Selecionar responsáveis na lista de moradores da casa
    Dado um morador autorizado no formulário de tarefa
    Quando ele abre a seleção de responsáveis
    Então pode escolher um ou mais moradores cadastrados com vínculo ativo na casa
    E não pode adicionar um nome por escrita livre

  @HU-ATV-002
  Cenário: Distinguir tarefas minhas, sem responsável e pendentes da casa
    Dado que a casa tem uma tarefa aberta atribuída a mim
    E uma tarefa aberta atribuída somente a outro morador
    E uma tarefa aberta sem responsável
    Quando consulto Minhas tarefas
    Então vejo apenas a tarefa da qual sou responsável
    Quando consulto Sem responsável
    Então vejo apenas a tarefa sem responsável
    Quando consulto Pendentes da casa
    Então vejo as três tarefas abertas

  @HU-ATV-003
  Cenário: Concluir uma tarefa atribuída a outro morador
    Dado uma tarefa semanal atribuída somente a outro morador da minha casa
    Quando eu, como Morador, registro sua realização em 2026-12-01
    Então meu usuário fica registrado como autor da conclusão
    E a próxima data é 2026-12-08

  @HU-ATV-003
  Cenário: Desfazer a última conclusão de uma tarefa recorrente
    Dado uma tarefa recorrente com data anterior prevista e uma conclusão registrada
    Quando um morador autorizado desfaz a conclusão mais recente
    Então a data prevista anterior é restaurada
    E a realização permanece registrada como desfeita

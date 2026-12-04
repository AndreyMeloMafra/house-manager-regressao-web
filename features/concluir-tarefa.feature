# language: pt
@sessao-teste @HU-ATV-003
Funcionalidade: Concluir e reabrir tarefa doméstica

  Cenário: Concluir uma tarefa semanal e restaurar o prazo anterior
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando cadastro uma tarefa eventual e outra recorrente atribuída a mim
    E concluo a tarefa recorrente na data de realização
    Então a próxima realização fica sete dias depois
    Quando desfaço a conclusão da tarefa recorrente
    Então a tarefa recupera a previsão anterior
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado

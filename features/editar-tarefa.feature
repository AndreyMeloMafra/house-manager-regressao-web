# language: pt
@sessao-teste @HU-ATV-004
Funcionalidade: Editar tarefa da casa

  Cenário: Corrigir uma tarefa sem duplicar o registro
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando cadastro uma tarefa eventual e outra recorrente atribuída a mim
    E corrijo a tarefa recorrente e retiro a atribuição
    Então a mesma tarefa aparece na lista sem responsável com o título corrigido
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado

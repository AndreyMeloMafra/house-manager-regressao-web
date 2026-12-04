# language: pt
@sessao-teste @HU-FIN-005
Funcionalidade: Registrar ou corrigir a própria renda na casa

  Cenário: Corrigir renda de um mês sem afetar outro mês
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando registro renda em dois meses e corrijo somente o primeiro
    Então os resumos mensais mostram as rendas de cada mês
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado

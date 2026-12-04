# language: pt
@sessao-teste @HU-COM-003
Funcionalidade: Editar item e acompanhar uma compra

  Cenário: Confirmar e devolver a compra recorrente
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando adiciono uma compra esporádica e uma recorrente com prazo de 7 dias
    E edito e confirmo a compra recorrente
    Então a compra aparece em Comprados com previsão de reposição
    Quando devolvo a compra recorrente à lista
    Então a compra volta a A comprar sem prazo ativo
    Quando confirmo a exclusão da casa de teste
    Então a casa é removida da minha lista e seu acesso é encerrado

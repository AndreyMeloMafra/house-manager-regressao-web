# language: pt
@sessao-teste @HU-CASA-001 @HU-CASA-002
Funcionalidade: Cadastrar casa pela API

  Cenário: Criar e localizar uma casa com endereço parcial
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    E a casa cadastrada aparece na minha lista

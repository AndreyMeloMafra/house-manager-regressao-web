# language: pt
@pendente @casas
Funcionalidade: Criar, acessar e excluir uma casa

  @HU-CASA-001
  Cenário: Criar a primeira casa só com o nome
    Dado um usuário autenticado sem casas acessíveis
    Quando ele cria uma casa informando apenas o nome "Casa do Ipê"
    Então a casa é cadastrada
    E ela abre automaticamente como casa ativa

  @HU-CASA-002 @HU-CASA-006
  Cenário: Recusar uma atualização para endereço equivalente a outra casa
    Dado que o usuário tem acesso a duas casas com endereços diferentes
    Quando altera uma casa para o endereço da outra com diferenças de caixa, acentos e espaços
    Então a atualização é recusada por duplicidade
    E o endereço anterior é preservado

  @HU-CASA-005
  Cenário: Selecionar uma casa quando há mais de uma acessível
    Dado um usuário com acesso a duas casas
    Quando ele abre a aplicação e escolhe uma delas
    Então somente a casa escolhida se torna ativa
    E os dados exibidos pertencem à casa escolhida

  @HU-CASA-007
  Cenário: Cancelar a exclusão na confirmação
    Dado o Morador criador na página de uma casa chamada "Casa do Ipê"
    Quando ele solicita a exclusão da casa
    Então a confirmação identifica a "Casa do Ipê" e informa os efeitos da remoção
    Quando ele cancela a exclusão
    Então a casa e seus dados continuam disponíveis

  @HU-CASA-007
  Cenário: Excluir uma casa após confirmação explícita
    Dado o Morador criador na confirmação de exclusão da "Casa do Ipê"
    Quando ele confirma explicitamente a exclusão
    Então a casa deixa de aparecer para todos os usuários previamente vinculados
    E o acesso aos dados da casa é encerrado

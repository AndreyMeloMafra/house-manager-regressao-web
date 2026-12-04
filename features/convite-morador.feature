# language: pt
@convite-teste @HU-CASA-003 @HU-MOR-001 @HU-MOR-002
Funcionalidade: Convidar morador com e-mail verificado

  Cenário: Um convite pendente só concede acesso após o aceite
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando envio um convite de Visitante à conta fictícia destinatária
    Então o destinatário ainda não tem acesso à casa
    Quando o destinatário aceita o convite
    Então a casa aparece para o destinatário no papel convidado

  Cenário: Reenviar um convite invalida o link original
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando envio um convite de Visitante à conta fictícia destinatária
    E reenvio o convite à mesma conta
    Então o link anterior deixa de ser aceito
    Quando o destinatário aceita o convite
    Então a casa aparece para o destinatário no papel convidado

  @HU-MOR-003
  Cenário: Promover um Morador infantil
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando envio um convite de Morador infantil à conta fictícia destinatária
    E o destinatário aceita o convite
    E promovo o destinatário a Morador
    Então o papel de Morador aparece na lista da casa

  @HU-MOR-004
  Cenário: Remover um participante após o aceite
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando envio um convite de Visitante à conta fictícia destinatária
    E o destinatário aceita o convite
    Então a casa aparece para o destinatário no papel convidado
    Quando confirmo a remoção do destinatário
    Então a casa deixa de aparecer para o destinatário e seu acesso é recusado

  @HU-MOR-005
  Cenário: Um morador encerra o próprio vínculo
    Dado uma sessão autenticada da aplicação em um ambiente de testes
    Quando cadastro uma casa com nome e somente logradouro
    Então o cadastro retorna a versão inicial da casa
    Quando envio um convite de Visitante à conta fictícia destinatária
    E o destinatário aceita o convite
    E o destinatário sai por conta própria da casa de teste
    Então a casa deixa de aparecer para o destinatário e seu acesso é recusado
    E o criador continua com acesso à casa

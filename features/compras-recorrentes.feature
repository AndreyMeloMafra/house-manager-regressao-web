# language: pt
@pendente
Funcionalidade: Reposição de compras da casa

  @HU-COM-001
  Cenário: Exigir prazo de reposição de item recorrente
    Dado que um morador autorizou o cadastro de um item recorrente
    Quando ele tenta salvar sem informar o prazo de reposição
    Então a tela indica que o prazo em dias é obrigatório
    E a lista não ganha um novo item

  @HU-COM-002 @HU-COM-003
  Cenário: Devolver um recorrente à lista no vencimento
    Dado um item recorrente comprado com prazo de reposição de 7 dias
    E um item esporádico comprado no mesmo instante
    Quando o relógio de teste chega exatamente ao vencimento de 7 dias
    Então o mesmo item recorrente aparece uma única vez na seção Recorrentes de A comprar
    E o item esporádico continua na seção Esporádicas de Comprados

  @HU-COM-003
  Cenário: Uma confirmação repetida não adia a reposição
    Dado um item recorrente comprado cujo vencimento já foi registrado
    Quando chega novamente a confirmação da mesma compra
    Então o vencimento continua igual ao da primeira confirmação

  @HU-COM-003
  Cenário: Começar um novo prazo após comprar novamente
    Dado um item recorrente que voltou a A comprar após o vencimento
    Quando um morador marca o item como comprado novamente
    Então o novo prazo é contado a partir da nova confirmação

  @HU-COM-001
  Cenário: Cadastrar uma compra esporádica apenas com o nome
    Dado um morador autorizado na lista de compras da casa ativa
    Quando ele cadastra um item esporádico informando apenas o nome "Arroz"
    Então o item aparece em A comprar na seção Esporádicas

  @HU-COM-004
  Cenário: Cancelar a remoção de um item
    Dado que o item "Tomate" está na lista de compras da casa
    Quando um morador solicita remover o item
    Então a confirmação identifica "Tomate"
    Quando o morador cancela a ação
    Então o item permanece na lista

  @HU-COM-004
  Cenário: Remover recorrente comprado e cancelar sua reposição
    Dado que um item recorrente comprado tem vencimento previsto
    Quando um morador autorizado confirma a remoção do item
    Então o item deixa de aparecer na lista compartilhada
    E após o vencimento anterior ele não reaparece em A comprar

# language: pt
@contrato
Funcionalidade: Contrato HTTP do vault

  Cenário: Preservar as operações da primeira entrega
    Dado o contrato OpenAPI do House Manager
    Então o contrato contém as operações críticas de sessão, casas, moradores, compras e tarefas
    E as escritas documentam proteção CSRF
    E os esquemas referenciados estão definidos

  Cenário: Preservar controles de concorrência e repetição
    Dado o contrato OpenAPI do House Manager
    Então a edição de casa e de item exige If-Match
    E a conclusão de tarefa exige uma chave de idempotência

  @HU-COM-001 @HU-COM-002 @HU-COM-003
  Cenário: Documentar prazo e retorno de recorrentes
    Dado o contrato OpenAPI do House Manager
    Então o contrato exige prazo positivo no cadastro recorrente
    E a consulta permite filtrar o tipo e retorna a previsão de reposição

  @HU-CASA-001 @HU-CASA-006
  Cenário: Aceitar cadastro sem endereço e edição de campos opcionais
    Dado o contrato OpenAPI do House Manager
    Então o contrato exige apenas o nome no cadastro da casa
    E o contrato permite remover campos opcionais de endereço

  @HU-CASA-003 @HU-MOR-001 @HU-MOR-005
  Cenário: Documentar ciclo do convite por e-mail e saída voluntária
    Dado o contrato OpenAPI do House Manager
    Então o contrato inclui convite por e-mail, reenvio, recusa e saída da casa

  @HU-COM-001 @HU-COM-004
  Cenário: Documentar cadastro simples e remoção de item
    Dado o contrato OpenAPI do House Manager
    Então a compra esporádica exige apenas nome e a remoção usa confirmação de versão

  @HU-ATV-001 @HU-ATV-002 @HU-ATV-003
  Cenário: Documentar filtros de tarefas, autoria e reabertura
    Dado o contrato OpenAPI do House Manager
    Então o contrato oferece as três visões de tarefas e identifica os responsáveis por ID
    E documenta autoria da conclusão e reabertura da última realização

  @HU-FIN-004
  Cenário: Documentar acesso às despesas individuais de outros moradores
    Dado o contrato OpenAPI do House Manager
    Então o contrato permite consultar despesas individuais dos demais moradores da casa

  @HU-FIN-003
  Cenário: Documentar renda individual no resumo mensal
    Dado o contrato OpenAPI do House Manager
    Então o resumo expõe a renda de referência de cada morador para os moradores da mesma casa

  @HU-FIN-005
  Cenário: Restringir a escrita de renda ao próprio titular
    Dado o contrato OpenAPI do House Manager
    Então o contrato permite a edição da renda somente ao próprio titular vinculado à casa

  @HU-FIN-001 @HU-FIN-002
  Cenário: Documentar autorização compartilhada para despesas
    Dado o contrato OpenAPI do House Manager
    Então o contrato permite que moradores da casa registrem, editem e marquem despesas como pagas

  @HU-FIN-002
  Cenário: Documentar data obrigatória e reversão da marcação
    Dado o contrato OpenAPI do House Manager
    Então o contrato exige data de pagamento e permite desfazer a marcação

  @HU-FIN-003 @HU-FIN-005
  Cenário: Preservar o escopo mensal do recálculo de rateio
    Dado o contrato OpenAPI do House Manager
    Então o contrato limita o recálculo ao mês editado

  @HU-FIN-003
  Cenário: Documentar rateio pendente e arredondamento por despesa
    Dado o contrato OpenAPI do House Manager
    Então o contrato distingue as parcelas pendentes e documenta o arredondamento em centavos

  @HU-FIN-002 @HU-FIN-004 @HU-FIN-005
  Cenário: Restringir Financeiro aos papéis autorizados e excluir vencimentos ausentes do mês
    Dado o contrato OpenAPI do House Manager
    Então as rotas financeiras aplicam a mesma regra de acesso e os totais excluem despesas sem vencimento

  @HU-MAN-001 @HU-MAN-002 @HU-MAN-003
  Cenário: Documentar o ciclo de manutenção e a autorização por papel
    Dado o contrato OpenAPI do House Manager
    Então o contrato documenta os campos, os estados e as permissões de manutenção

  @HU-AGE-001 @HU-AGE-002
  Cenário: Documentar privacidade da agenda e importação com prévia
    Dado o contrato OpenAPI do House Manager
    Então a agenda distingue eventos pessoais e exige confirmação para importar eventos externos

  @HU-REF-001
  Cenário: Documentar a edição independente do cardápio
    Dado o contrato OpenAPI do House Manager
    Então o contrato permite limpar a refeição e mantém a lista de compras separada

  @HU-PAI-001
  Cenário: Documentar indicadores atuais e ocultação financeira
    Dado o contrato OpenAPI do House Manager
    Então o painel separa contagem, falha de consulta e indicadores financeiros protegidos

  @HU-VIA-001 @HU-VIA-002
  Cenário: Documentar o cadastro simples de destino e roteiros
    Dado o contrato OpenAPI do House Manager
    Então Viagens usa apenas destino obrigatório e anotações opcionais de roteiro

  @HU-MET-001
  Cenário: Documentar o modelo simples de metas
    Dado o contrato OpenAPI do House Manager
    Então o contrato exige apenas o título da meta e limita a edição ao criador

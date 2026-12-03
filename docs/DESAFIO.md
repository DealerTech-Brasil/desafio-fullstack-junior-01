# DealerTech · Desafio técnico
## Desenvolvedor(a) Full Stack Júnior

### Mini CRM de uma loja de veículos

Desenvolva uma aplicação para uma loja fictícia cadastrar interessados em veículos, organizar o atendimento e acompanhar o envio desses contatos para um CRM externo simulado.

Queremos conhecer sua capacidade de construir um fluxo completo, organizar o código, lidar com erros e explicar suas decisões. Uma solução pequena e funcional atende ao objetivo.

**Prazo:** 24 horas a partir da confirmação do seu acesso ao repositório. A mensagem de início informará o horário exato da entrega, no horário de Brasília (UTC-03).

**Esforço sugerido:** 4 a 6 horas de trabalho. O prazo de 24 horas oferece flexibilidade de agenda; não pressupõe dedicação durante todo esse período. Se algo ficar incompleto, descreva no README o que falta e como continuaria.

**Uso de IA:** permitido para planejamento, código, testes e documentação. Informe no README quais ferramentas utilizou e em quais partes elas ajudaram. Você deverá compreender e conseguir explicar o código entregue.

## 1. Base fornecida

O repositório individual contém a estrutura e a configuração inicial de:

- Frontend com **React e TypeScript**.
- Backend com **Node.js e TypeScript**.
- **PostgreSQL**, esquema inicial e dados de exemplo.
- Vendedores fictícios e leads preparados para os cenários de teste.
- Serviço de CRM simulado e instruções para executar o ambiente local.

Sua tarefa é implementar as regras da aplicação e a interface. Use a base fornecida e documente qualquer ajuste necessário para executar sua solução.

## 2. Funcionalidades obrigatórias

### Cadastro e listagem

Permita cadastrar um lead com **nome, telefone e veículo de interesse**, todos obrigatórios. Os campos de texto não podem conter apenas espaços. O telefone pode ser digitado com máscara e deve conter entre 10 e 13 dígitos após a remoção da formatação.

Mostre uma lista com nome, telefone, veículo de interesse, vendedor responsável, status comercial e estado da integração. Os dados devem permanecer disponíveis após recarregar a página ou reiniciar a aplicação.

### Organização do atendimento

Todo lead começa com o status comercial (`sales_status`) `novo`. Permita alterar esse status e filtrar a lista pelas seguintes opções:

| Valor | Exibição sugerida |
|---|---|
| `novo` | Novo |
| `em_atendimento` | Em atendimento |
| `finalizado` | Finalizado |

Permita selecionar ou remover um vendedor entre os registros fornecidos. A atribuição é opcional no cadastro e pode ser feita depois. A aplicação deve rejeitar um vendedor inexistente.

### Acompanhamento da integração

O **status comercial** descreve o atendimento da loja. O **estado da integração** (`integration_status`) informa se o CRM externo confirmou o recebimento. Esses campos são independentes: atribuir um vendedor ou finalizar o atendimento não confirma a integração. O backend controla o estado da integração e o identificador externo.

| Estado | Significado |
|---|---|
| `pendente` | O lead ainda não foi enviado ao CRM. |
| `integrado` | O CRM confirmou o recebimento com um `external_id` válido. |
| `falhou` | A tentativa não recebeu uma confirmação válida. |

Inclua a ação **Enviar ao CRM** nos leads pendentes. Quando uma tentativa falhar, mostre **Tentar novamente**. Tanto o primeiro envio quanto as novas tentativas são acionados manualmente.

## 3. Regras da integração

O frontend solicita o envio ao backend; o backend chama o CRM simulado fornecido.

1. Registre cada tentativa com data/hora, resultado e mensagem de erro quando houver.
2. Marque o lead como `integrado` somente quando o CRM responder com sucesso e um `external_id` não vazio. Guarde esse identificador.
3. Em caso de erro de resposta ou comunicação, preserve o lead, registre a falha e permita uma nova tentativa manual.
4. Uma nova tentativa deve acrescentar um registro ao histórico, preservando as anteriores.
5. Um lead já integrado não deve ser enviado novamente. Se essa ação for solicitada outra vez ao backend, devolva o resultado existente sem chamar o CRM.
6. Durante uma solicitação em andamento, desabilite a ação correspondente na interface e mostre que ela está sendo processada.
7. A falha de um lead não pode impedir o usuário de trabalhar com os demais.

A interface deve permitir consultar o histórico de tentativas e o último erro de cada lead. Você pode usar uma seção expandida, um modal ou uma página de detalhe.

### Cenários fornecidos pelo CRM simulado

Os dados iniciais incluem três leads com comportamentos definidos. O mock usa o cenário do lead e o número da tentativa informado pelo backend; o resultado não é aleatório. As falhas simuladas ocorrem antes do cadastro externo. O cliente HTTP fornecido mantém a mesma chave da operação entre tentativas.

| Cenário | Primeira tentativa | Tentativa seguinte |
|---|---|---|
| Sucesso | Confirma com `external_id`. | A aplicação não deve reenviar. |
| Falha temporária | Retorna erro `503`. | Confirma com `external_id`. |
| Erro persistente | Retorna erro `503`. | Continua retornando erro. |

Novos leads cadastrados usam o cenário de sucesso por padrão. Não é necessário criar uma tela para configurar os cenários. O número da tentativa deve vir do histórico persistido e começar em 1; não deve ser reiniciado em cada clique.

## 4. Contrato de referência da API

As rotas abaixo são uma sugestão de organização. Você pode adaptar os nomes, desde que mantenha o comportamento esperado e documente a alteração.

| Método e rota | Comportamento |
|---|---|
| `GET /api/sellers` | Listar os vendedores disponíveis. |
| `POST /api/leads` | Cadastrar um lead. |
| `GET /api/leads?sales_status=novo` | Listar os leads, com filtro comercial opcional. |
| `PATCH /api/leads/:id` | Atualizar `sales_status` e/ou `seller_id`. |
| `GET /api/leads/:id/attempts` | Consultar o histórico de integração. |
| `POST /api/leads/:id/integrate` | Enviar ao CRM ou tentar novamente. |

Exemplo de cadastro:

```json
{
  "name": "Cliente Exemplo",
  "phone": "84999999999",
  "vehicle_interest": "SUV automático",
  "seller_id": null
}
```

Valide os dados também no backend. Use respostas HTTP coerentes e mensagens compreensíveis para campos inválidos, registros inexistentes e falhas de integração. O contrato específico do CRM simulado está documentado na base.

## 5. Interface e testes

A interface deve permitir concluir o fluxo com clareza: cadastrar, localizar, atribuir vendedor, atualizar o atendimento, enviar ao CRM e acompanhar o resultado. Mostre feedback de carregamento, lista vazia e falha quando esses estados ocorrerem.

Inclua **2 ou 3 testes automatizados relevantes**. Você pode priorizar, por exemplo:

- Cadastro inválido rejeitado pelo backend.
- Falha inicial seguida de sucesso, mantendo as duas tentativas no histórico.
- Solicitação para integrar novamente um lead já integrado, sem uma nova chamada ao CRM.

Não há meta de percentual de cobertura. Esperamos testes que verifiquem comportamentos importantes do fluxo.

## 6. Entrega

Trabalhe no repositório privado individual disponibilizado pela DealerTech. Crie a branch **`solucao/<seu-identificador>`** e abra um **pull request para `main`** até o horário informado. Mantenha o pull request aberto para revisão.

Inclua no README:

- Instruções para executar a aplicação e os testes.
- Resumo das decisões e de eventuais mudanças na base.
- Funcionalidades concluídas e limitações conhecidas.
- Tempo aproximado dedicado à atividade.
- Uso de IA: ferramentas utilizadas, como ajudaram e como você verificou o resultado.

Se necessário, poderemos pedir um breve esclarecimento sobre a entrega ou alguma decisão técnica.

## 7. Como avaliaremos

| Critério | Pontos |
|---|---:|
| Cadastro, listagem, filtro, status comercial e vendedor funcionando | 30 |
| Integração, confirmação válida, erros, histórico e nova tentativa | 25 |
| Persistência e validação dos dados no backend | 15 |
| Clareza da interface e feedback ao usuário | 10 |
| Organização do código e testes relevantes | 10 |
| README, explicação das decisões e domínio da solução | 10 |
| **Total** | **100** |

A avaliação considera o escopo solicitado. Funcionalidades extras não são necessárias e não compensam falhas no fluxo principal.

**Fora do escopo:** autenticação, múltiplas lojas, integração com serviços reais, webhooks, processamento automático em fila, deploy público, uso de IA paga dentro da aplicação, exclusão de leads e deduplicação de cadastros por telefone.

## Checklist antes de entregar

- [ ] Consigo executar a aplicação seguindo o README.
- [ ] Consigo cadastrar, listar e filtrar leads.
- [ ] Consigo atribuir um vendedor e alterar o status comercial.
- [ ] Os dados permanecem disponíveis após reiniciar a aplicação.
- [ ] O cenário de sucesso guarda o `external_id` e não reenvia o lead.
- [ ] O cenário de falha temporária funciona após uma nova tentativa.
- [ ] O erro persistente aparece com clareza e mantém o histórico.
- [ ] O backend rejeita os dados inválidos previstos no enunciado.
- [ ] Os testes relevantes podem ser executados pelo comando documentado.
- [ ] O README está atualizado e o pull request está aberto.

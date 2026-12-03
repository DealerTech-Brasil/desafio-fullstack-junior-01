# DealerTech | Desafio Full Stack Júnior

Base de código da **Mini Central de Leads**, uma avaliação individual com prazo de **24 horas após a confirmação de acesso**. O esforço sugerido é de 4 a 6 horas, dentro desse prazo. Consulte os requisitos e os critérios no [enunciado](docs/DESAFIO.md).

Esta é uma base de avaliação, **não uma aplicação concluída**. As rotas de leads retornam HTTP 501 com `TODO_CANDIDATO` até serem implementadas. A tela inicial sinaliza o ambiente e apresenta a área de trabalho.

## 1. O que está pronto

- React e TypeScript com Vite.
- API Node/TypeScript, tratamento HTTP básico e conexão PostgreSQL.
- Schema e dados fictícios de uma loja, três vendedores e três leads.
- Cliente HTTP e CRM simulado com cenários determinísticos.
- Testes do simulador e do cliente fornecido.
- Logo DealerTech para uso neste exercício.

## 2. Preparar o ambiente

Requisitos: **Node 24**, **npm 11 ou superior** e **Docker com Compose**. No Windows, Docker Desktop deve estar iniciado. Se já tiver um PostgreSQL local disponível, pode usá-lo ajustando `DATABASE_URL` e pular `db:up`.

1. Clone este repositório privado e entre na pasta.
2. Execute `npm ci`.
3. Copie `.env.example` para `.env`.
4. Execute `npm run db:up`.
5. Aguarde o banco ficar pronto (`docker compose ps`) e execute `npm run db:setup`.
6. Execute `npm run dev`.
7. Abra **http://127.0.0.1:5173**.

Copiar o arquivo de configuração:

```sh
# macOS / Linux
cp .env.example .env
```

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

Todos os valores do exemplo são fictícios e exclusivos do ambiente local. Os serviços escutam em `127.0.0.1`. Não é preciso criar conta, contratar serviço ou fornecer qualquer credencial de produção.

### Portas

| Serviço | Endereço padrão |
| --- | --- |
| Interface | http://127.0.0.1:5173 |
| API | http://127.0.0.1:3001/api/health |
| CRM simulado | http://127.0.0.1:3002/health |
| PostgreSQL | 127.0.0.1:54329 |

O proxy do Vite aponta para a porta 3001. Caso altere `API_PORT`, ajuste também `vite.config.ts`.

Se o banco ainda não estiver disponível, `/api/health` retorna 503 com `database: unavailable`; a interface mostra a orientação para iniciá-lo. As rotas TODO 501 são intencionais.

`npm run db:setup` pode ser executado novamente: cria estruturas ausentes e preserva os registros de seed que já existem. Isso **não redefine** os resultados de tentativas já realizadas. `npm run db:down` para o banco sem apagar o volume.

## 3. O que implementar

1. Cadastro com nome, telefone e veículo de interesse.
2. Listagem dos leads e filtro por status comercial.
3. Alteração de status comercial e vendedor responsável.
4. Envio manual ao CRM simulado.
5. Persistência do resultado e do histórico das tentativas.
6. Nova tentativa manual após uma falha.
7. Feedback de carregamento, sucesso, erro e lista vazia na interface.
8. Dois ou três testes relevantes para as regras que você implementar.

### Arquivos de entrada

| Local | Função |
| --- | --- |
| `web/App.tsx` | Tela inicial a substituir ou ampliar |
| `web/api.ts` | Cliente HTTP da interface |
| `web/styles.css` | Estilos iniciais, livres para adaptar |
| `server/leads.ts` | Funções TODO de negócio |
| `server/app.ts` | Rotas HTTP já conectadas aos TODOs |
| `server/db.ts` | Pool PostgreSQL para consultas parametrizadas |
| `server/crm-client.ts` | Cliente pronto para o CRM simulado |
| `shared/contracts.ts` | Contratos TypeScript |
| `db/001_schema.sql` | Tabelas e restrições iniciais |
| `db/002_seed.sql` | Vendedores e leads fictícios |
| `tests/` | Testes da infraestrutura fornecida |

Você pode reorganizar o código ou adicionar bibliotecas. Preserve o comportamento acordado no enunciado e mantenha o projeto executável pelos comandos documentados. Não é necessário implementar login, múltiplas lojas, fila, WhatsApp, IA paga ou deploy.

## 4. Contrato sugerido da API

| Método e rota | Comportamento |
| --- | --- |
| `GET /api/health` | Pronto: saúde da API e conexão do banco |
| `GET /api/sellers` | Pronto: `{ data: Seller[] }` |
| `GET /api/leads?sales_status=novo` | TODO: `{ data: Lead[] }`; filtro opcional |
| `POST /api/leads` | TODO: criar lead, responder 201 e `{ data: Lead }` |
| `PATCH /api/leads/:id` | TODO: alterar status e/ou responsável, responder `{ data: Lead }` |
| `POST /api/leads/:id/integrate` | TODO: tentar integrar e persistir o resultado |
| `GET /api/leads/:id/attempts` | TODO: `{ data: IntegrationAttempt[] }` |

Cadastro sugerido:

```json
{
  "name": "Cliente Exemplo",
  "phone": "84999990004",
  "vehicle_interest": "SUV automático",
  "seller_id": "seller-ana"
}
```

`name` e `vehicle_interest` são obrigatórios e não podem conter somente espaços. O telefone deve ser normalizado para **10 a 13 dígitos**, sem máscara. `seller_id` é opcional ou `null`; quando informado, precisa existir. Novos cadastros começam com `sales_status: novo`, `integration_status: pendente` e `mock_scenario: success`.

Atualização sugerida:

```json
{ "sales_status": "em_atendimento", "seller_id": "seller-bruno" }
```

Status comercial: `novo`, `em_atendimento`, `finalizado`. Estado da integração: `pendente`, `integrado`, `falhou`. **Alterar o status comercial não confirma uma integração.**

Erros devem ter status HTTP coerente e um corpo legível, por exemplo `{ "error": { "code": "VALIDATION_ERROR", "message": "Informe um telefone válido." } }`. Recursos inexistentes retornam 404. A rota de integração pode responder 502 quando o simulador falha, desde que o estado e a tentativa sejam preservados e a interface atualize o resultado.

## 5. Como o CRM simulado funciona

O candidato usa `sendLeadToCrm(lead, attemptNumber)`, disponível em `server/crm-client.ts`. A função faz a requisição HTTP, valida a confirmação e retorna `{ success: true, external_id }`; em falha, lança `CrmError`, com `code` e `message`.

O número da tentativa vem do histórico no PostgreSQL e começa em 1. **Ele não deve ser reiniciado em cada clique.** O mock recebe esse número para tornar o cenário reproduzível.

| Lead fornecido | Cenário interno | Resultado |
| --- | --- | --- |
| Cliente Exemplo A | `success` | Confirma o envio |
| Cliente Exemplo B | `fail_once` | Retorna 503 na tentativa 1; confirma na tentativa 2 em diante |
| Cliente Exemplo C | `always_fail` | Retorna 503 em todas as tentativas |

Novos leads usam `success`. Os cenários internos não precisam aparecer como configuração na interface.

O cliente fornecido envia a chave estável `lead:<id>` e o mock gera o mesmo `external_id` para a mesma operação. Essa idempotência está pronta na base. Mesmo assim, **a aplicação deve reconhecer um lead já integrado e impedir uma nova chamada externa desnecessária**.

Regras a implementar no backend:

- Confirmar `integrado` somente após resposta válida do cliente HTTP.
- Salvar o identificador externo no lead.
- Em falha, manter `falhou` e registrar o motivo e o número da tentativa.
- Preservar o histórico anterior ao tentar novamente.
- Evitar duas solicitações simultâneas por duplo clique na interface.
- Permitir que outro lead seja enviado mesmo quando um anterior falhou.

Neste simulador, toda resposta 503 acontece **antes** do cadastro externo. Uma falha de rede em uma integração real pode deixar o resultado desconhecido; esse cenário de reconciliação está fora da implementação exigida aqui. O mock deste exercício é seguro para repetir a mesma chave.

## 6. Verificação

```sh
npm run check
npm test
npm run build
```

Os testes fornecidos validam o simulador e o cliente HTTP. Eles **não comprovam que o desafio foi concluído**. Acrescente dois ou três testes seus, por exemplo: validação de cadastro, persistência de status/responsável e falha seguida de recuperação com histórico.

Confirme também os cenários do enunciado manualmente, incluindo recarregar a página e reiniciar a API para verificar a persistência dos dados. O frontend e o backend podem ser testados separadamente. Para a interface de desenvolvimento, use `npm run dev`; `npm run preview` serve apenas a compilação estática.

## 7. Organização da entrega

1. Crie uma branch `solucao/<seu-identificador>` a partir de `main`.
2. Faça commits do trabalho realizado.
3. Abra um pull request para `main` dentro deste repositório privado.
4. No PR, informe o que concluiu, o que ficou pendente, tempo aproximado e o uso de IA.

Não faça merge do próprio PR. Preserve o repositório privado e use somente dados fictícios. Este material não exige acesso a qualquer aplicação ou base real da DealerTech.

Se houver bloqueio de acesso ou execução da base, avise a pessoa responsável antes do início do prazo. O marco de início e o horário-limite serão confirmados por ela.

### Registro da sua entrega

Preencha esta seção ao finalizar:

- **Funcionalidades concluídas:**
- **Pendências ou limitações:**
- **Como verificar o fluxo:**
- **Decisões técnicas:**
- **Tempo aproximado de trabalho:**
- **Ferramentas de IA utilizadas e como você validou a saída:**

Documentação, pesquisa e IA são permitidas. A pessoa candidata continua responsável por compreender, testar e explicar o código entregue.

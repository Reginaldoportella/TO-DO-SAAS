# 📚 API Documentation

## 🔐 Autenticação

Todas as rotas de API requerem autenticação via Supabase Auth.

O token JWT é enviado automaticamente nos headers através do cliente Supabase.

## 📋 Endpoints

### GET /api/todos

Lista todas as tarefas do usuário autenticado.

**Request:**

```http
GET /api/todos
Authorization: Bearer {token}
```

**Response 200:**

```json
[
  {
    "id": "uuid",
    "user_id": "uuid",
    "title": "Comprar leite",
    "description": "Leite integral 1L",
    "due_date": "2026-02-10T14:00:00Z",
    "done": false,
    "created_at": "2026-02-05T10:00:00Z"
  }
]
```

**Response 401:**

```json
{
  "error": "Não autenticado"
}
```

---

### POST /api/todos

Cria uma nova tarefa.

**Request:**

```http
POST /api/todos
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Comprar leite",
  "description": "Leite integral 1L",
  "due_date": "2026-02-10T14:00:00Z"
}
```

**Body Parameters:**

- `title` (string, obrigatório): Título da tarefa
- `description` (string, opcional): Descrição detalhada
- `due_date` (string ISO 8601, opcional): Data de vencimento

**Response 201:**

```json
{
  "id": "uuid",
  "user_id": "uuid",
  "title": "Comprar leite",
  "description": "Leite integral 1L",
  "due_date": "2026-02-10T14:00:00Z",
  "done": false,
  "created_at": "2026-02-05T10:00:00Z"
}
```

**Response 400:**

```json
{
  "error": "Título é obrigatório"
}
```

**Response 401:**

```json
{
  "error": "Não autenticado"
}
```

**Side Effects:**

- Se `due_date` estiver presente, dispara webhook para serviço de lembretes

---

### PATCH /api/todos/:id

Atualiza uma tarefa existente.

**Request:**

```http
PATCH /api/todos/uuid-da-tarefa
Authorization: Bearer {token}
Content-Type: application/json

{
  "done": true
}
```

**Body Parameters (todos opcionais):**

- `title` (string): Novo título
- `description` (string): Nova descrição
- `due_date` (string ISO 8601): Nova data de vencimento
- `done` (boolean): Status de conclusão

**Response 200:**

```json
{
  "id": "uuid",
  "user_id": "uuid",
  "title": "Comprar leite",
  "description": "Leite integral 1L",
  "due_date": "2026-02-10T14:00:00Z",
  "done": true,
  "created_at": "2026-02-05T10:00:00Z"
}
```

**Response 404:**

```json
{
  "error": "Tarefa não encontrada"
}
```

**Response 401:**

```json
{
  "error": "Não autenticado"
}
```

---

### DELETE /api/todos/:id

Exclui uma tarefa.

**Request:**

```http
DELETE /api/todos/uuid-da-tarefa
Authorization: Bearer {token}
```

**Response 200:**

```json
{
  "message": "Tarefa excluída com sucesso"
}
```

**Response 404:**

```json
{
  "error": "Tarefa não encontrada"
}
```

**Response 401:**

```json
{
  "error": "Não autenticado"
}
```

---

## 🔌 Webhook (Outgoing)

Quando uma tarefa com `due_date` é criada, o sistema faz uma chamada POST para o webhook configurado.

**Endpoint:** Configurado em `N8N_WEBHOOK_URL`

**Request:**

```http
POST https://seu-webhook.com/endpoint
Content-Type: application/json

{
  "email": "usuario@email.com",
  "title": "Comprar leite",
  "description": "Leite integral 1L",
  "due_date": "2026-02-10T14:00:00Z",
  "todo_id": "uuid-da-tarefa"
}
```

**Campos:**

- `email`: E-mail do usuário para enviar lembrete
- `title`: Título da tarefa
- `description`: Descrição da tarefa
- `due_date`: Data de vencimento
- `todo_id`: ID da tarefa no banco

---

## 🔍 Códigos de Status

| Código | Descrição                |
| ------ | ------------------------ |
| 200    | Sucesso                  |
| 201    | Criado com sucesso       |
| 400    | Requisição inválida      |
| 401    | Não autenticado          |
| 404    | Recurso não encontrado   |
| 500    | Erro interno do servidor |

---

## 🧪 Exemplos de Uso

### JavaScript/Fetch

```javascript
// Criar tarefa
const response = await fetch("/api/todos", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    title: "Minha tarefa",
    description: "Descrição aqui",
    due_date: "2026-02-15T10:00:00Z",
  }),
});

const data = await response.json();
```

### cURL

```bash
# Listar tarefas
curl -X GET http://localhost:3000/api/todos \
  -H "Authorization: Bearer YOUR_TOKEN"

# Criar tarefa
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Nova tarefa",
    "description": "Descrição",
    "due_date": "2026-02-15T10:00:00Z"
  }'

# Atualizar tarefa
curl -X PATCH http://localhost:3000/api/todos/UUID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"done": true}'

# Deletar tarefa
curl -X DELETE http://localhost:3000/api/todos/UUID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🛡️ Segurança

- ✅ Todas as rotas validam autenticação
- ✅ RLS no Supabase impede acesso cross-user
- ✅ Validação de dados no servidor
- ✅ Tokens JWT com expiração
- ✅ HTTPS obrigatório em produção

---

## 📝 Rate Limits

Não há rate limiting implementado atualmente. Em produção, considere:

- Vercel: 100 requisições/10 segundos (plano gratuito)
- Supabase: Depende do plano
- Recomendação: Implementar throttling no cliente

---

**Dúvidas sobre a API?** Abra uma [issue](../../issues)!

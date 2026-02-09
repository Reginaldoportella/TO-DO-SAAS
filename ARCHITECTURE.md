# 🏗️ Arquitetura do Projeto

## 📊 Visão Geral

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENTE                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │          Next.js App Router (React)                 │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────────┐  │   │
│  │  │  Login   │  │  Signup  │  │    Dashboard     │  │   │
│  │  └──────────┘  └──────────┘  └──────────────────┘  │   │
│  │                                                      │   │
│  │  Components:                                         │   │
│  │  ├─ TodoForm   (Criar tarefa)                       │   │
│  │  ├─ TodoList   (Listar tarefas)                     │   │
│  │  └─ TodoItem   (Item individual)                    │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTP
┌─────────────────────────────────────────────────────────────┐
│                    API ROUTES (Backend)                      │
│  ┌─────────────────────────────────────────────────────┐   │
│  │   Next.js Route Handlers                            │   │
│  │                                                      │   │
│  │   GET    /api/todos       → Listar tarefas          │   │
│  │   POST   /api/todos       → Criar tarefa            │   │
│  │   PATCH  /api/todos/:id   → Atualizar tarefa        │   │
│  │   DELETE /api/todos/:id   → Excluir tarefa          │   │
│  │                                                      │   │
│  │   Middleware: Autenticação em todas rotas           │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
          ↕                           ↕
          ↓                           ↓
┌──────────────────┐        ┌─────────────────────┐
│    SUPABASE      │        │  WEBHOOK (Opcional) │
│                  │        │                     │
│  ┌────────────┐  │        │  ┌───────────────┐ │
│  │ PostgreSQL │  │        │  │  Make.com     │ │
│  │            │  │        │  │  ou           │ │
│  │   todos    │  │        │  │  Zapier       │ │
│  │   table    │  │        │  │  ou           │ │
│  └────────────┘  │        │  │  n8n          │ │
│                  │        │  └───────────────┘ │
│  ┌────────────┐  │        │         ↓          │
│  │ Auth       │  │        │  ┌───────────────┐ │
│  │ (users)    │  │        │  │ Email Service │ │
│  └────────────┘  │        │  │ (Gmail, etc)  │ │
│                  │        │  └───────────────┘ │
└──────────────────┘        └─────────────────────┘
```

## 🔐 Fluxo de Autenticação

```
1. Usuário → Acessa /login ou /signup
                    ↓
2. Next.js → Renderiza página de autenticação
                    ↓
3. Usuário → Preenche email/senha
                    ↓
4. Client → supabase.auth.signIn/signUp()
                    ↓
5. Supabase → Valida credenciais
                    ↓
6. Supabase → Cria sessão (JWT)
                    ↓
7. Client → Armazena token
                    ↓
8. Next.js → Redireciona para /dashboard
                    ↓
9. Dashboard → Carrega tarefas do usuário
```

## 📝 Fluxo de Criação de Tarefa

```
1. Usuário → Preenche formulário (TodoForm)
                    ↓
2. Client → POST /api/todos
                    ↓
3. API → Valida token de autenticação
                    ↓
4. API → Insere tarefa no Supabase
                    ↓
5. Supabase → RLS valida user_id
                    ↓
6. Supabase → Salva no banco
                    ↓
7. API → Se due_date existe:
         └→ POST para webhook (n8n/Make.com)
                    ↓
8. API → Retorna tarefa criada
                    ↓
9. Client → Atualiza lista de tarefas
```

## 🛡️ Segurança (Row Level Security)

```sql
-- Usuários só veem suas próprias tarefas
Policy: SELECT
  USING (auth.uid() = user_id)

-- Usuários só criam tarefas para si mesmos
Policy: INSERT
  WITH CHECK (auth.uid() = user_id)

-- Usuários só editam suas próprias tarefas
Policy: UPDATE
  USING (auth.uid() = user_id)

-- Usuários só deletam suas próprias tarefas
Policy: DELETE
  USING (auth.uid() = user_id)
```

## 📦 Estrutura de Dados

### Tabela: todos

| Campo       | Tipo      | Descrição                     |
| ----------- | --------- | ----------------------------- |
| id          | UUID      | Identificador único           |
| user_id     | UUID      | Referência ao usuário         |
| title       | TEXT      | Título da tarefa              |
| description | TEXT      | Descrição (opcional)          |
| due_date    | TIMESTAMP | Data de vencimento (opcional) |
| done        | BOOLEAN   | Status de conclusão           |
| created_at  | TIMESTAMP | Data de criação               |

### Índices

- `idx_todos_user_id` → Performance em queries por usuário
- `idx_todos_created_at` → Ordenação por data
- `idx_todos_done` → Filtros por status

## 🔄 Estado da Aplicação

```typescript
// Estado global (Context não usado, cada componente gerencia)
Dashboard {
  user: User | null
  todos: Todo[]
  loading: boolean
}

// Componentes comunicam via callbacks
TodoForm → onTodoCreated() → Dashboard → loadTodos()
TodoItem → onTodoUpdated() → Dashboard → loadTodos()
TodoItem → onTodoDeleted() → Dashboard → loadTodos()
```

## 🎨 Design Patterns

- **Component-Based:** Componentes reutilizáveis e isolados
- **API Routes:** Backend serverless com Next.js
- **Client-Side State:** Estado local com useState/useEffect
- **Security First:** Validação em múltiplas camadas
- **Separation of Concerns:** UI / Lógica / Dados separados

## 📱 Responsividade

```
Mobile First Approach:

- Base: Mobile (< 640px)
- sm: Tablet (≥ 640px)
- md: Desktop pequeno (≥ 768px)
- lg: Desktop (≥ 1024px)
- xl: Desktop grande (≥ 1280px)
```

## 🚀 Performance

- **SSR:** Páginas renderizadas no servidor (Next.js)
- **Code Splitting:** Carregamento sob demanda
- **Caching:** Browser cache + Vercel Edge Cache
- **Database Indexes:** Queries otimizadas
- **RLS:** Segurança sem impacto em performance

## 🧪 Testabilidade

```typescript
// Estrutura permite testes unitários

// Componentes puros
TodoItem → recebe props, retorna UI

// Funções isoladas
loadTodos() → chamada API isolada

// API Routes testáveis
GET /api/todos → mock do Supabase
```

---

**Esta arquitetura garante:**

- ✅ Escalabilidade
- ✅ Manutenibilidade
- ✅ Segurança
- ✅ Performance
- ✅ Testabilidade

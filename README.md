# 📋 To-Do List SaaS

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

Uma aplicação completa de gerenciamento de tarefas com autenticação, lembretes por e-mail e deploy na Vercel.

[Demo](#) • [Documentação](#-configuração-do-projeto) • [Contribuir](CONTRIBUTING.md)

</div>

---

## 🚀 Stack Tecnológica

- **Frontend:** Next.js 14 (App Router), React, Tailwind CSS
- **Backend:** Next.js API Routes
- **Banco de Dados:** Supabase PostgreSQL
- **Autenticação:** Supabase Auth
- **Automação:** n8n (webhooks para lembretes)
- **Deploy:** Vercel

## 📋 Funcionalidades

### 🎯 Core

- ✅ Autenticação completa (login/registro)
- ✅ CRUD de tarefas
- ✅ Marcar tarefas como concluídas
- ✅ Data de vencimento com indicação de tarefas atrasadas

### 🔍 Organização

- ✅ **Filtros inteligentes**: Todas, Pendentes, Concluídas, Atrasadas
- ✅ **Busca em tempo real** por título e descrição
- ✅ Separação visual de tarefas pendentes e concluídas

### 🎨 Interface

- ✅ **Dark Mode** com persistência (localStorage)
- ✅ Design responsivo e moderno
- ✅ Feedback visual para todas as ações

### 📊 Insights

- ✅ **Dashboard de Estatísticas** com 4 cards
- ✅ Barra de progresso visual
- ✅ Insights inteligentes personalizados
- ✅ Contadores em tempo real

### 👤 Perfil

- ✅ **Página de perfil** completa
- ✅ Alterar senha com validação
- ✅ Opção de deletar conta

### 🤖 Automações

- ✅ Integração com Make.com (webhooks)
- ✅ Lembretes por e-mail com timestamps
- ✅ Endpoint de resumo diário (`/api/todos/summary`)
- ✅ Suporte para Google Calendar, Telegram, WhatsApp

## 🛠️ Configuração do Projeto

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar Supabase

1. Acesse [supabase.com](https://supabase.com) e crie um novo projeto
2. No painel do Supabase, vá em **SQL Editor** e execute o seguinte script:

```sql
-- Criar tabela de tarefas
CREATE TABLE todos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  due_date TIMESTAMP WITH TIME ZONE,
  done BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índice para melhor performance
CREATE INDEX idx_todos_user_id ON todos(user_id);
CREATE INDEX idx_todos_created_at ON todos(created_at DESC);

-- Habilitar Row Level Security (RLS)
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança: usuários só podem ver/editar suas próprias tarefas
CREATE POLICY "Users can view their own todos"
  ON todos FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own todos"
  ON todos FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own todos"
  ON todos FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own todos"
  ON todos FOR DELETE
  USING (auth.uid() = user_id);
```

3. Pegue suas credenciais em **Settings > API**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 3. Configurar Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=sua-url-do-supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anonima

# n8n Webhook (opcional, para lembretes)
N8N_WEBHOOK_URL=https://seu-n8n.app/webhook/todo-reminder
```

### 4. Configurar Webhooks (Opcional - para lembretes por e-mail)

**A integração com webhooks é totalmente opcional.** O projeto funciona perfeitamente sem ela!

Se quiser adicionar lembretes por e-mail, você pode usar:

- **Make.com** (1.000 operações/mês grátis) - https://make.com
- **Zapier** (100 tarefas/mês grátis) - https://zapier.com
- **n8n self-hosted** (grátis ilimitado) - https://n8n.io

Configure um webhook que receba POST com:

```json
{
  "email": "usuario@exemplo.com",
  "title": "Título da tarefa",
  "description": "Descrição...",
  "due_date": "2026-02-15T14:00:00Z",
  "todo_id": "uuid-da-tarefa"
}
```

Adicione a URL do webhook em `.env.local`:

```env
N8N_WEBHOOK_URL=https://sua-url-webhook.com
```

### 5. Executar Localmente

```bash
npm run dev
```

Acesse: [http://localhost:3000](http://localhost:3000)

## 🚀 Deploy na Vercel

### Via Dashboard (Recomendado)

1. Acesse [vercel.com](https://vercel.com)
2. Clique em **Add New Project**
3. Importe seu repositório do GitHub
4. Configure as variáveis de ambiente:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `N8N_WEBHOOK_URL` (opcional)
5. Clique em **Deploy**

### Via CLI

```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel

# Deploy para produção
vercel --prod
```

## 📁 Estrutura do Projeto

```
├── app/
│   ├── api/
│   │   └── todos/
│   │       ├── route.ts          # GET, POST /api/todos
│   │       └── [id]/route.ts     # PATCH, DELETE /api/todos/:id
│   ├── dashboard/
│   │   └── page.tsx              # Dashboard protegido
│   ├── login/
│   │   └── page.tsx              # Página de login
│   ├── signup/
│   │   └── page.tsx              # Página de registro
│   ├── layout.tsx                # Layout raiz
│   ├── page.tsx                  # Página inicial (redireciona)
│   └── globals.css               # Estilos globais
├── components/
│   ├── TodoForm.tsx              # Formulário de criação
│   ├── TodoList.tsx              # Lista de tarefas
│   └── TodoItem.tsx              # Item individual
├── lib/
│   └── supabaseClient.ts         # Cliente Supabase
├── types/
│   └── index.ts                  # TypeScript types
├── middleware.ts                 # Proteção de rotas
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── next.config.js
```

## 🔒 Segurança

- ✅ Row Level Security (RLS) no Supabase
- ✅ Validação de usuário em todas as API routes
- ✅ Middleware para proteção de rotas
- ✅ Variáveis de ambiente para credenciais
- ✅ HTTPS obrigatório em produção

## 🎨 UI/UX

- Design limpo e profissional
- Responsivo (mobile-first)
- Feedback visual para ações
- Indicação de tarefas atrasadas
- Separação de tarefas pendentes e concluídas

## 📝 Como Usar

1. **Criar conta:** Acesse `/signup` e registre-se
2. **Fazer login:** Use suas credenciais em `/login`
3. **Criar tarefa:** Preencha o formulário no dashboard
4. **Definir lembrete:** Adicione uma data de vencimento
5. **Gerenciar:** Marque como concluída ou exclua

## 🤖 Automações Avançadas

Este projeto suporta automações poderosas via Make.com! Veja o guia completo: **[MAKE_AUTOMATION.md](MAKE_AUTOMATION.md)**

Automações disponíveis:

- 🕐 **Lembrete 1 hora antes** do prazo
- 📧 **Resumo diário** por email (8h da manhã)
- 📅 **Integração com Google Calendar** (adiciona tarefas automaticamente)
- 📱 **Notificações no Telegram/WhatsApp** em tempo real

Endpoint de resumo: `GET /api/todos/summary?email={seu-email}`

## 🐛 Troubleshooting

### Erro de autenticação

- Verifique se as variáveis do Supabase estão corretas
- Confirme que o projeto Supabase está ativo

### Tarefas não aparecem

- Verifique se o RLS está configurado corretamente
- Confira as políticas de segurança no Supabase

### Webhook n8n não funciona

- Teste o endpoint manualmente com curl/Postman
- Verifique os logs do n8n
- O webhook é opcional, a aplicação funciona sem ele

## 📚 Próximas Melhorias

- [ ] Modo Kanban (arrastar e soltar)
- [ ] Categorias/tags coloridas
- [ ] Tarefas recorrentes
- [ ] Compartilhamento de tarefas
- [ ] Notificações push
- [ ] Histórico de atividades
- [ ] Exportar para PDF/CSV

## 🎯 Roadmap

- [ ] Visualização em calendário
- [ ] Subtarefas (tarefas aninhadas)
- [ ] Prioridades (baixa, média, alta)
- [ ] Anexos de arquivos
- [ ] Comentários em tarefas
- [ ] Gamificação (pontos, streaks, badges)
- [ ] App mobile (React Native)
- [ ] Modo offline (PWA)

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 🤝 Contribuições

Contribuições são muito bem-vindas! Veja nosso [guia de contribuição](CONTRIBUTING.md).

1. Fork o projeto
2. Crie sua feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add: AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📞 Contato

- Abra uma [issue](../../issues)
- Faça um [pull request](../../pulls)

## ⭐ Mostre seu apoio

Se este projeto te ajudou, dê uma ⭐️!

---

<div align="center">

Desenvolvido com ❤️ usando [Next.js](https://nextjs.org), [Supabase](https://supabase.com) e [Tailwind CSS](https://tailwindcss.com)

</div>

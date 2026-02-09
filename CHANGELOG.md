# Changelog

Todas as mudanças notáveis do projeto serão documentadas aqui.

## [1.0.0] - 2026-02-05

### ✨ Adicionado

- Autenticação completa com Supabase (login/registro)
- CRUD de tarefas (criar, listar, editar, excluir)
- Marcar tarefas como concluídas
- Data de vencimento com indicação de tarefas atrasadas
- Dashboard responsivo com Tailwind CSS
- Proteção de rotas privadas
- Row Level Security (RLS) no banco de dados
- Separação visual de tarefas pendentes e concluídas
- API RESTful com Next.js Route Handlers
- Integração opcional com webhooks (n8n/Make.com)
- Suporte para lembretes por e-mail

### 🔒 Segurança

- Implementação de RLS no Supabase
- Validação de usuário em todas as rotas de API
- Proteção de variáveis de ambiente
- Políticas de segurança por usuário no banco de dados

### 📝 Documentação

- README completo com instruções de setup
- Script SQL para criação do banco de dados
- Exemplo de arquivo .env.local
- Documentação de API
- Guia de contribuição

---

## Formato

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

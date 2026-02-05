# ✅ Checklist para GitHub

Use este checklist antes de fazer push do projeto para o GitHub.

## 📋 Pré-requisitos

- [ ] Node.js instalado (v18+)
- [ ] Conta no GitHub
- [ ] Git configurado localmente
- [ ] Projeto Supabase criado e configurado

## 🔧 Configuração Local

- [x] `package.json` configurado
- [x] `tsconfig.json` configurado
- [x] `tailwind.config.js` configurado
- [x] `.gitignore` criado
- [x] `.env.local.example` criado
- [ ] `.env.local` configurado com suas credenciais
- [x] Dependências instaladas (`npm install`)
- [ ] Projeto rodando localmente (`npm run dev`)

## 📝 Documentação

- [x] `README.md` completo
- [x] `LICENSE` adicionado
- [x] `CONTRIBUTING.md` criado
- [x] `CHANGELOG.md` criado
- [x] `API.md` - Documentação da API
- [x] `ARCHITECTURE.md` - Arquitetura do projeto
- [x] `DEPLOY.md` - Guia de deploy
- [x] `SCREENSHOTS.md` - Guia de screenshots

## 🗄️ Banco de Dados

- [ ] Tabela `todos` criada no Supabase
- [ ] Políticas RLS configuradas
- [ ] Índices criados
- [x] Script SQL documentado (`supabase-schema.sql`)

## 🔐 Segurança

- [x] `.env.local` está no `.gitignore`
- [x] Variáveis sensíveis não estão no código
- [x] RLS habilitado no Supabase
- [x] Validação de autenticação em todas rotas

## 🧪 Testes

- [ ] Login funciona
- [ ] Registro funciona
- [ ] Criar tarefa funciona
- [ ] Listar tarefas funciona
- [ ] Marcar como concluída funciona
- [ ] Excluir tarefa funciona
- [ ] Logout funciona
- [ ] Proteção de rotas funciona

## 🎨 Código

- [x] Código limpo e comentado
- [x] TypeScript sem erros
- [x] Componentes organizados
- [x] Separação de responsabilidades
- [x] Nomenclatura consistente

## 📱 UI/UX

- [ ] Interface responsiva (mobile/desktop)
- [ ] Feedback visual para ações
- [ ] Mensagens de erro claras
- [ ] Loading states implementados
- [ ] Design consistente

## 🚀 GitHub

### Antes do Push

- [ ] Remover `node_modules/` e `.next/`
- [ ] Verificar `.gitignore`
- [ ] Commitar todas as mudanças
- [ ] Escrever mensagens de commit claras

### Comandos

```bash
# Inicializar Git (se ainda não fez)
git init

# Adicionar todos os arquivos
git add .

# Commit inicial
git commit -m "feat: Initial commit - To-Do List SaaS"

# Criar repositório no GitHub e conectar
git remote add origin https://github.com/seu-usuario/seu-repo.git

# Push para GitHub
git branch -M main
git push -u origin main
```

### No GitHub

- [ ] Criar repositório público/privado
- [ ] Adicionar descrição
- [ ] Adicionar tópicos (tags): `nextjs`, `supabase`, `typescript`, `tailwindcss`, `todo-app`
- [ ] Adicionar `README.md` na visualização inicial
- [ ] (Opcional) Adicionar screenshots em `docs/screenshots/`
- [ ] (Opcional) Configurar GitHub Pages para docs

## 🌐 Deploy

- [ ] Deploy na Vercel
- [ ] Configurar variáveis de ambiente no Vercel
- [ ] Testar aplicação em produção
- [ ] Adicionar link da demo no README

## 📊 Melhorias Opcionais

- [ ] Adicionar screenshots reais
- [ ] Gravar vídeo demo
- [ ] Configurar GitHub Actions (CI/CD)
- [ ] Adicionar badges ao README
- [ ] Criar issues de melhorias futuras
- [ ] Configurar Dependabot
- [ ] Adicionar analytics (Vercel Analytics)

## 🎯 README Checklist

Certifique-se que o README tem:

- [x] Título e descrição clara
- [x] Badges de tecnologias
- [x] Lista de funcionalidades
- [x] Instruções de instalação
- [x] Configuração do Supabase
- [x] Variáveis de ambiente
- [x] Como rodar localmente
- [x] Como fazer deploy
- [x] Estrutura do projeto
- [x] Stack tecnológica
- [x] Licença
- [x] Como contribuir

## ✨ Toques Finais

- [ ] Verificar links quebrados
- [ ] Testar em diferentes navegadores
- [ ] Validar acessibilidade básica
- [ ] Otimizar imagens (se houver)
- [ ] Adicionar meta tags (SEO)

## 🎉 Publicação

Quando tudo estiver pronto:

```bash
# Tag de versão
git tag -a v1.0.0 -m "Release 1.0.0"
git push origin v1.0.0

# Criar release no GitHub
# Vá em: Releases → Create new release
# Tag: v1.0.0
# Título: To-Do List SaaS v1.0.0
# Descrição: Copie do CHANGELOG.md
```

---

## 📝 Notas

- **Não commitar:** `.env.local`, `node_modules/`, `.next/`
- **Sempre commitar:** `package.json`, `package-lock.json`
- **Opcional:** `.env.local.example` (sim), `.env.local` (não)

---

**Dica:** Use este checklist como uma Issue no GitHub para acompanhar o progresso! 🎯

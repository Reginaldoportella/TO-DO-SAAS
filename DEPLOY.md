# 🚀 Guia de Deploy

Este guia mostra como fazer deploy do To-Do List SaaS em diferentes plataformas.

## 📦 Pré-requisitos

- Conta no GitHub
- Projeto Supabase configurado
- Variáveis de ambiente prontas

## 🟢 Deploy na Vercel (Recomendado)

### Método 1: Via Dashboard

1. Acesse [vercel.com](https://vercel.com)
2. Clique em **"Add New Project"**
3. Conecte sua conta do GitHub
4. Selecione o repositório do projeto
5. Configure as variáveis de ambiente:
   ```
   NEXT_PUBLIC_SUPABASE_URL=sua-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-key
   N8N_WEBHOOK_URL=sua-webhook-url (opcional)
   ```
6. Clique em **"Deploy"**

✅ **Pronto!** Seu app estará no ar em ~2 minutos

### Método 2: Via CLI

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy de preview
vercel

# Deploy de produção
vercel --prod
```

### Método 3: Deploy Button

Adicione ao README:

```markdown
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/seu-usuario/seu-repo)
```

## 🟦 Deploy na Netlify

1. Acesse [netlify.com](https://netlify.com)
2. Clique em **"Add new site"** → **"Import from Git"**
3. Conecte seu repositório
4. Configurações:
   - **Build command:** `npm run build`
   - **Publish directory:** `.next`
5. Adicione variáveis de ambiente
6. Clique em **"Deploy"**

## 🐳 Deploy com Docker

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

```bash
# Build
docker build -t todo-saas .

# Run
docker run -p 3000:3000 --env-file .env.local todo-saas
```

## ☁️ Deploy na Railway

1. Acesse [railway.app](https://railway.app)
2. Clique em **"New Project"** → **"Deploy from GitHub repo"**
3. Selecione o repositório
4. Adicione variáveis de ambiente
5. Railway detecta automaticamente Next.js e faz deploy

## 🔧 Variáveis de Ambiente Necessárias

Para qualquer plataforma, você precisa configurar:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-publica
N8N_WEBHOOK_URL=https://webhook-url.com (opcional)
NODE_ENV=production
```

## 🌐 Domínio Customizado

### Na Vercel:

1. Vá em **Settings** → **Domains**
2. Adicione seu domínio
3. Configure DNS conforme instruções

### Na Netlify:

1. Vá em **Domain settings**
2. Adicione domínio customizado
3. Configure DNS apontando para Netlify

## 📊 Monitoramento

Após deploy, monitore:

- ✅ Logs de erro (Vercel/Netlify dashboard)
- ✅ Performance (Vercel Analytics)
- ✅ Uso de recursos (Supabase dashboard)

## 🐛 Troubleshooting

### Erro: "Build failed"

- Verifique se todas as dependências estão no `package.json`
- Confira se não há erros de TypeScript

### Erro: "Cannot connect to Supabase"

- Confirme que as variáveis de ambiente estão corretas
- Verifique se o Supabase está online

### Página em branco

- Verifique console do browser (F12)
- Confirme que o build foi bem-sucedido
- Teste localmente primeiro

## 🎉 Pronto!

Seu app está no ar! Compartilhe o link e receba feedback.

---

**Dúvidas?** Abra uma [issue](../../issues) no GitHub!

# 🤖 Automações Make.com - To-Do List SaaS

Este documento contém instruções detalhadas para configurar 4 automações poderosas usando Make.com (anteriormente Integromat).

## 📋 Índice

1. [Lembrete 1 Hora Antes do Prazo](#1-lembrete-1-hora-antes-do-prazo)
2. [Resumo Diário por Email](#2-resumo-diário-por-email)
3. [Integração com Google Calendar](#3-integração-com-google-calendar)
4. [Notificações no Telegram/WhatsApp](#4-notificações-no-telegramwhatsapp)

---

## 🔧 Pré-requisitos

- Conta no [Make.com](https://make.com) (plano gratuito: 1.000 operações/mês)
- Webhook URL já configurado no `.env.local`: `N8N_WEBHOOK_URL`
- (Opcional) Service Role Key do Supabase para endpoint de resumo

### Variável de Ambiente Adicional

Adicione ao seu `.env.local`:

```env
SUPABASE_SERVICE_ROLE_KEY=seu_service_role_key_aqui
```

**Como obter**: Supabase Dashboard → Project Settings → API → `service_role` (secret)

---

## 1. 🕐 Lembrete 1 Hora Antes do Prazo

**Objetivo**: Enviar email 1 hora antes da tarefa vencer.

### Módulos do Cenário:

```
Webhook → Delay → Email
```

### Passo a Passo:

#### 1.1. Webhook Trigger

1. No Make.com, crie novo cenário
2. Adicione módulo **Webhooks → Custom webhook**
3. Copie o Webhook URL gerado
4. Configure este URL no `.env.local` como `N8N_WEBHOOK_URL`

#### 1.2. Filter (Filtrar apenas tarefas com prazo)

1. Adicione **Flow Control → Filter**
2. Condição: `due_date` existe (`one_hour_before` não está vazio)

#### 1.3. Delay (Aguardar até 1 hora antes)

1. Adicione **Tools → Sleep**
2. Tipo: **Until specific date/time**
3. Date: `{{one_hour_before}}`

#### 1.4. Enviar Email

1. Adicione **Email → Send an Email** (ou Gmail, Outlook)
2. Configure:
   - **To**: `{{email}}`
   - **Subject**: `⏰ Lembrete: {{title}} em 1 hora!`
   - **Body**:
   ```html
   <h2>🔔 Sua tarefa está próxima!</h2>
   <p><strong>Título:</strong> {{title}}</p>
   <p><strong>Descrição:</strong> {{description}}</p>
   <p><strong>Vence em:</strong> {{due_date_iso}}</p>
   <p>
     Acesse: <a href="http://localhost:3000/dashboard">Ir para Dashboard</a>
   </p>
   ```

### Dados Recebidos do Webhook:

```json
{
  "user_id": "uuid",
  "email": "user@example.com",
  "title": "Tarefa importante",
  "description": "Detalhes da tarefa",
  "due_date": "2026-02-09T15:00:00",
  "due_date_iso": "2026-02-09T15:00:00.000Z",
  "one_hour_before": "2026-02-09T14:00:00.000Z",
  "one_day_before": "2026-02-08T15:00:00.000Z",
  "todo_id": "uuid"
}
```

---

## 2. 📧 Resumo Diário por Email

**Objetivo**: Enviar email todo dia às 8h com resumo das tarefas.

### Módulos do Cenário:

```
Schedule → HTTP Request → Email
```

### Passo a Passo:

#### 2.1. Schedule (Agendador)

1. Adicione módulo **Schedule → Every day**
2. Configure:
   - **Time**: `08:00`
   - **Timezone**: `America/Sao_Paulo`

#### 2.2. HTTP Request (Buscar Resumo)

1. Adicione **HTTP → Make a request**
2. Configure:
   - **URL**: `http://localhost:3000/api/todos/summary?email={{seu_email}}`
   - **Method**: GET
   - **Headers**: Content-Type: `application/json`

> **Nota**: Em produção (Vercel), use a URL completa: `https://seu-app.vercel.app/api/todos/summary`

#### 2.3. Parse JSON

1. Adicione **Tools → Parse JSON**
2. JSON string: `{{2.data}}`

#### 2.4. Enviar Email com Resumo

1. Adicione **Email → Send an Email**
2. Configure:
   - **To**: `{{3.user.email}}`
   - **Subject**: `📊 Seu Resumo Diário - {{formatDate(3.date; "DD/MM/YYYY")}}`
   - **Body**:

   ```html
   <h1>🌅 Bom dia! Seu Resumo de Tarefas</h1>

   <h2>📈 Estatísticas:</h2>
   <ul>
     <li>Total de tarefas: <strong>{{3.stats.total}}</strong></li>
     <li>✅ Concluídas: <strong>{{3.stats.completed}}</strong></li>
     <li>⏳ Pendentes: <strong>{{3.stats.pending}}</strong></li>
     <li>
       🔥 Atrasadas: <strong style="color: red;">{{3.stats.overdue}}</strong>
     </li>
     <li>📅 Vencem hoje: <strong>{{3.stats.dueToday}}</strong></li>
   </ul>

   <h2>📋 Tarefas Atrasadas:</h2>
   {{#each 3.tasks.overdue}}
   <div
     style="background: #fee; padding: 10px; margin: 5px 0; border-left: 4px solid red;"
   >
     <strong>{{this.title}}</strong>
     <p>{{this.description}}</p>
     <small>Venceu em: {{formatDate(this.due_date; "DD/MM/YYYY HH:mm")}}</small>
   </div>
   {{/each}}

   <h2>🎯 Tarefas para Hoje:</h2>
   {{#each 3.tasks.dueToday}}
   <div
     style="background: #ffe; padding: 10px; margin: 5px 0; border-left: 4px solid orange;"
   >
     <strong>{{this.title}}</strong>
     <p>{{this.description}}</p>
     <small>Vence às: {{formatDate(this.due_date; "HH:mm")}}</small>
   </div>
   {{/each}}

   <p>
     <a
       href="http://localhost:3000/dashboard"
       style="background: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 20px;"
       >Acessar Dashboard</a
     >
   </p>
   ```

#### 2.5. Iterator (Para múltiplos usuários)

Para enviar para todos os usuários:

1. Antes do HTTP Request, adicione **Iterator**
2. Busque lista de usuários do Supabase
3. Loop para cada usuário

---

## 3. 📅 Integração com Google Calendar

**Objetivo**: Adicionar tarefa automaticamente ao Google Calendar quando criada com prazo.

### Módulos do Cenário:

```
Webhook → Google Calendar
```

### Passo a Passo:

#### 3.1. Webhook Trigger

1. Use o mesmo webhook do cenário 1 (ou crie novo)
2. Certifique-se que `N8N_WEBHOOK_URL` está configurado

#### 3.2. Filter (Apenas tarefas com prazo)

1. Adicione **Filter**
2. Condição: `due_date` existe

#### 3.3. Google Calendar - Create Event

1. Adicione **Google Calendar → Create an Event**
2. Conecte sua conta Google
3. Configure:
   - **Calendar**: Selecione o calendário
   - **Event Name**: `{{calendar_title}}` (inclui emoji 📋)
   - **Description**: `{{calendar_description}}`
   - **Start Date**: `{{calendar_start}}`
   - **End Date**: `{{calendar_end}}`
   - **Reminders**: Configure lembretes (15 min, 1 hora antes, etc)

#### Campos Disponíveis do Webhook:

```json
{
  "calendar_title": "📋 Nome da tarefa",
  "calendar_description": "Descrição completa",
  "calendar_start": "2026-02-09T15:00:00.000Z",
  "calendar_end": "2026-02-09T16:00:00.000Z"
}
```

### 🎨 Personalização Avançada:

Adicione cores baseadas em prioridade:

1. Após o Filter, adicione **Router**
2. Crie rotas com diferentes cores:
   - Se `title` contém "urgente" → Color: Red
   - Se `title` contém "importante" → Color: Orange
   - Padrão → Color: Blue

---

## 4. 📱 Notificações no Telegram/WhatsApp

**Objetivo**: Enviar notificações instantâneas quando tarefa é criada ou vence em breve.

### 4.1. Telegram

#### Configuração Inicial:

1. Abra o Telegram e procure por `@BotFather`
2. Envie `/newbot` e siga instruções
3. Copie o **Token** gerado
4. Procure por `@userinfobot` e pegue seu **Chat ID**

#### Módulos do Cenário:

```
Webhook → Filter → Telegram
```

#### Passo a Passo:

1. **Webhook**: Configure o mesmo webhook
2. **Filter**: `due_date` existe
3. **Telegram → Send a Message**:
   - **Bot Token**: Cole o token do BotFather
   - **Chat ID**: Seu Chat ID
   - **Message**:

   ```
   🔔 *Nova Tarefa Criada!*

   📋 *Título:* {{title}}
   📝 *Descrição:* {{description}}
   📅 *Vencimento:* {{formatDate(due_date_iso; "DD/MM/YYYY HH:mm")}}

   ⏰ Você receberá lembrete 1 hora antes!

   [Acessar Dashboard](http://localhost:3000/dashboard)
   ```

   - **Parse Mode**: Markdown

### 4.2. WhatsApp (via Twilio)

#### Configuração Inicial:

1. Crie conta no [Twilio](https://www.twilio.com)
2. Configure WhatsApp Sandbox ou número verificado
3. Pegue Account SID e Auth Token

#### Módulos do Cenário:

```
Webhook → Filter → Twilio
```

#### Passo a Passo:

1. **Webhook**: Configure o mesmo webhook
2. **Filter**: `due_date` existe
3. **Twilio → Send a WhatsApp Message**:
   - **Connection**: Configure com SID e Token
   - **To**: `whatsapp:+5511999999999` (seu número)
   - **From**: `whatsapp:+14155238886` (Twilio Sandbox)
   - **Message**:

   ```
   🔔 *Nova Tarefa!*

   📋 {{title}}
   📝 {{description}}
   📅 Vence: {{formatDate(due_date_iso; "DD/MM/YYYY HH:mm")}}

   Acesse: http://localhost:3000/dashboard
   ```

### 4.3. WhatsApp Business API (Gratuito via Evolution API)

Para alternativa gratuita:

1. Configure [Evolution API](https://github.com/EvolutionAPI/evolution-api)
2. Use **HTTP → Make a request**:
   - **URL**: `https://sua-evolution-api/message/sendText/instance`
   - **Method**: POST
   - **Body**:
   ```json
   {
     "number": "5511999999999",
     "text": "🔔 *Nova Tarefa!*\n\n📋 {{title}}\n📝 {{description}}\n📅 {{due_date}}"
   }
   ```

---

## 🔄 Cenários Avançados

### 5. Notificação Combinada (Multi-Canal)

Envie para Email + Telegram + WhatsApp simultaneamente:

```
Webhook → Router
         ├─→ Email
         ├─→ Telegram
         └─→ WhatsApp
```

### 6. Tarefas Recorrentes (Auto-criação)

```
Schedule (diário) → HTTP Request (criar tarefa)
```

Exemplo: Criar tarefa "Revisar emails" todo dia às 9h:

1. **Schedule**: Every day às 09:00
2. **HTTP → Make a request**:
   - **URL**: `http://localhost:3000/api/todos`
   - **Method**: POST
   - **Headers**:
     - Content-Type: `application/json`
     - Authorization: `Bearer {{seu_token}}`
   - **Body**:
   ```json
   {
     "title": "Revisar emails",
     "description": "Verificar e responder emails importantes",
     "due_date": "{{formatDate(addHours(now; 2); "YYYY-MM-DDTHH:mm:ss")}}"
   }
   ```

### 7. Integração com Slack

Notificar equipe sobre tarefas importantes:

```
Webhook → Filter → Slack
```

1. **Slack → Create a Message**:
   - **Channel**: #tarefas
   - **Message**:

   ```
   :bell: *Nova Tarefa Urgente*

   *Título:* {{title}}
   *Responsável:* {{email}}
   *Vencimento:* {{due_date}}

   <http://localhost:3000/dashboard|Ver no Dashboard>
   ```

---

## 🧪 Testando os Cenários

### Teste Local:

1. No Make.com, clique em **Run once** no cenário
2. No seu app, crie uma tarefa com prazo
3. Verifique os logs no Make.com

### Debug:

Se não funcionar:

1. **Webhook não recebe dados**: Verifique `.env.local`
2. **Email não chega**: Verifique spam
3. **Delay não funciona**: Certifique-se que o timestamp está em ISO 8601
4. **Google Calendar falha**: Reconecte a conta Google

### Logs:

Adicione módulo **Tools → Set Variable** para debug:

```
Variable: debug_data
Value: {{toJSON(1)}}
```

---

## 📊 Monitoramento

Crie um cenário de monitoramento:

```
Schedule (1x/dia) → HTTP Request (summary) → Email (relatório)
```

Envie relatório semanal com:

- Total de tarefas criadas
- Taxa de conclusão
- Tarefas mais atrasadas

---

## 💰 Otimização de Operações

O plano gratuito do Make.com tem 1.000 ops/mês. Economize:

1. **Batch Processing**: Agrupe múltiplas tarefas em 1 email
2. **Filtros inteligentes**: Envie apenas tarefas importantes
3. **Cache**: Armazene dados para evitar requisições duplicadas
4. **Webhooks únicos**: Reutilize o mesmo webhook em múltiplos cenários

---

## 🚀 Produção (Vercel)

Quando fizer deploy no Vercel:

1. Configure variáveis de ambiente no Vercel Dashboard
2. Atualize URLs nos cenários:
   - `http://localhost:3000` → `https://seu-app.vercel.app`
3. Teste cada cenário novamente
4. Configure domínio customizado (opcional)

---

## 📞 Suporte

- **Make.com Docs**: https://www.make.com/en/help
- **Twilio Docs**: https://www.twilio.com/docs
- **Google Calendar API**: https://developers.google.com/calendar
- **Telegram Bots**: https://core.telegram.org/bots

---

## ✅ Checklist de Implementação

- [ ] Webhook configurado no `.env.local`
- [ ] Cenário 1: Lembrete 1h antes ativo
- [ ] Cenário 2: Resumo diário configurado
- [ ] Cenário 3: Google Calendar integrado
- [ ] Cenário 4: Telegram/WhatsApp funcionando
- [ ] Testado localmente
- [ ] Deploy no Vercel
- [ ] URLs atualizadas para produção
- [ ] Monitoramento configurado

**Aproveite suas automações! 🎉**

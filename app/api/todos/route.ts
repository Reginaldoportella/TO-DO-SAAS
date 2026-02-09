import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { CreateTodoDto } from "@/types";

// Função para extrair o token de autenticação
function getAuthToken(request: NextRequest): string | null {
  // Tentar obter do header Authorization
  const authHeader = request.headers.get("Authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }

  // Fallback: tentar obter dos cookies do Supabase
  const cookies = request.cookies.getAll();
  for (const cookie of cookies) {
    if (cookie.name.startsWith("sb-") && cookie.name.endsWith("-auth-token")) {
      try {
        const parsed = JSON.parse(cookie.value);
        if (parsed && parsed.access_token) {
          return parsed.access_token;
        }
      } catch (e) {
        return cookie.value;
      }
    }
  }

  return null;
}

/**
 * GET /api/todos
 * Listar todas as tarefas do usuário autenticado
 */
export async function GET(request: NextRequest) {
  try {
    // Criar cliente Supabase com token do cookie
    const authToken = getAuthToken(request);

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
        },
      },
    );

    // Obter usuário autenticado
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(authToken || undefined);

    if (authError || !user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    // Buscar tarefas do usuário
    const { data, error } = await supabase
      .from("todos")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * POST /api/todos
 * Criar nova tarefa
 */
export async function POST(request: NextRequest) {
  try {
    // Criar cliente Supabase com token do cookie
    const authToken = getAuthToken(request);

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
        },
      },
    );

    // Obter usuário autenticado
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(authToken || undefined);

    if (authError || !user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const body: CreateTodoDto = await request.json();

    // Validar dados obrigatórios
    if (!body.title || body.title.trim() === "") {
      return NextResponse.json(
        { error: "Título é obrigatório" },
        { status: 400 },
      );
    }

    // Criar tarefa
    const { data, error } = await supabase
      .from("todos")
      .insert({
        user_id: user.id,
        title: body.title,
        description: body.description || null,
        due_date: body.due_date || null,
        done: false,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Se tiver due_date, chamar webhook Make.com
    if (body.due_date && process.env.N8N_WEBHOOK_URL) {
      try {
        // Calcular timestamps para lembretes
        const dueDate = new Date(body.due_date);
        const oneHourBefore = new Date(dueDate.getTime() - 60 * 60 * 1000);
        const oneDayBefore = new Date(dueDate.getTime() - 24 * 60 * 60 * 1000);

        await fetch(process.env.N8N_WEBHOOK_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_id: user.id,
            email: user.email,
            title: body.title,
            description: body.description,
            due_date: body.due_date,
            due_date_iso: dueDate.toISOString(),
            one_hour_before: oneHourBefore.toISOString(),
            one_day_before: oneDayBefore.toISOString(),
            todo_id: data.id,
            event_type: "task_created",
            // URLs para integração com Google Calendar
            calendar_title: `📋 ${body.title}`,
            calendar_description:
              body.description || "Tarefa do To-Do List SaaS",
            calendar_start: dueDate.toISOString(),
            calendar_end: new Date(
              dueDate.getTime() + 60 * 60 * 1000,
            ).toISOString(), // 1 hora de duração
          }),
        });
      } catch (webhookError) {
        console.error("Erro ao chamar webhook Make.com:", webhookError);
        // Não falhar a requisição se o webhook falhar
      }
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Função para extrair o token de autenticação
function getAuthToken(request: NextRequest): string | null {
  const authHeader = request.headers.get("Authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }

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
 * GET /api/todos/summary
 * Retorna resumo das tarefas para envio por email
 * Query params:
 * - email: email do usuário (para webhooks externos)
 * - date: data específica (formato YYYY-MM-DD), padrão: hoje
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const emailParam = searchParams.get("email");
    const dateParam = searchParams.get("date");

    let user;

    if (emailParam) {
      // Para webhooks externos que passam o email como query param
      const supabaseServiceRole = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
      );

      const { data: userData, error: userError } = await supabaseServiceRole
        .from("auth.users")
        .select("id, email")
        .eq("email", emailParam)
        .single();

      if (userError || !userData) {
        return NextResponse.json(
          { error: "Usuário não encontrado" },
          { status: 404 },
        );
      }

      user = userData;
    } else {
      // Autenticação normal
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

      const {
        data: { user: authUser },
        error: authError,
      } = await supabase.auth.getUser(authToken || undefined);

      if (authError || !authUser) {
        return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
      }

      user = authUser;
    }

    // Buscar tarefas do usuário
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );

    const { data: todos, error } = await supabase
      .from("todos")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Calcular estatísticas
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const pending = todos.filter((t) => !t.done);
    const completed = todos.filter((t) => t.done);

    const dueToday = pending.filter((t) => {
      if (!t.due_date) return false;
      const dueDate = new Date(t.due_date);
      return dueDate >= today && dueDate < tomorrow;
    });

    const overdue = pending.filter((t) => {
      if (!t.due_date) return false;
      return new Date(t.due_date) < today;
    });

    const dueTomorrow = pending.filter((t) => {
      if (!t.due_date) return false;
      const dueDate = new Date(t.due_date);
      const dayAfterTomorrow = new Date(tomorrow);
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);
      return dueDate >= tomorrow && dueDate < dayAfterTomorrow;
    });

    // Calcular produtividade da última semana
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const completedThisWeek = completed.filter(
      (t) => new Date(t.created_at) >= oneWeekAgo,
    ).length;

    const summary = {
      user: {
        id: user.id,
        email: user.email,
      },
      date: dateParam || today.toISOString().split("T")[0],
      stats: {
        total: todos.length,
        pending: pending.length,
        completed: completed.length,
        overdue: overdue.length,
        dueToday: dueToday.length,
        dueTomorrow: dueTomorrow.length,
        completedThisWeek,
      },
      tasks: {
        dueToday: dueToday.map((t) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          due_date: t.due_date,
        })),
        overdue: overdue.map((t) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          due_date: t.due_date,
        })),
        dueTomorrow: dueTomorrow.map((t) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          due_date: t.due_date,
        })),
      },
    };

    return NextResponse.json(summary);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { UpdateTodoDto } from "@/types";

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
 * PATCH /api/todos/[id]
 * Atualizar tarefa específica
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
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

    const body: UpdateTodoDto = await request.json();
    const todoId = params.id;

    // Verificar se a tarefa existe e pertence ao usuário
    const { data: existingTodo, error: fetchError } = await supabase
      .from("todos")
      .select("*")
      .eq("id", todoId)
      .eq("user_id", user.id)
      .single();

    if (fetchError || !existingTodo) {
      return NextResponse.json(
        { error: "Tarefa não encontrada" },
        { status: 404 },
      );
    }

    // Atualizar tarefa
    const { data, error } = await supabase
      .from("todos")
      .update({
        title: body.title !== undefined ? body.title : existingTodo.title,
        description:
          body.description !== undefined
            ? body.description
            : existingTodo.description,
        due_date:
          body.due_date !== undefined ? body.due_date : existingTodo.due_date,
        done: body.done !== undefined ? body.done : existingTodo.done,
      })
      .eq("id", todoId)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * DELETE /api/todos/[id]
 * Excluir tarefa específica
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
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

    const todoId = params.id;

    // Excluir tarefa (apenas se pertencer ao usuário)
    const { error } = await supabase
      .from("todos")
      .delete()
      .eq("id", todoId)
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: "Tarefa excluída com sucesso" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

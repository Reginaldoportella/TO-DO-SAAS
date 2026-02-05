import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { CreateTodoDto } from '@/types';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

/**
 * GET /api/todos
 * Listar todas as tarefas do usuário autenticado
 */
export async function GET(request: NextRequest) {
  try {
    // Obter usuário autenticado
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    // Buscar tarefas do usuário
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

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
    // Obter usuário autenticado
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const body: CreateTodoDto = await request.json();

    // Validar dados obrigatórios
    if (!body.title || body.title.trim() === '') {
      return NextResponse.json({ error: 'Título é obrigatório' }, { status: 400 });
    }

    // Criar tarefa
    const { data, error } = await supabase
      .from('todos')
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

    // Se tiver due_date, chamar webhook n8n
    if (body.due_date && process.env.N8N_WEBHOOK_URL) {
      try {
        await fetch(process.env.N8N_WEBHOOK_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: user.email,
            title: body.title,
            description: body.description,
            due_date: body.due_date,
            todo_id: data.id,
          }),
        });
      } catch (webhookError) {
        console.error('Erro ao chamar webhook n8n:', webhookError);
        // Não falhar a requisição se o webhook falhar
      }
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

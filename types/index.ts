// Tipos para o banco de dados
export interface Todo {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  done: boolean;
  created_at: string;
}

// Tipo para criar nova tarefa
export interface CreateTodoDto {
  title: string;
  description?: string;
  due_date?: string;
}

// Tipo para atualizar tarefa
export interface UpdateTodoDto {
  title?: string;
  description?: string;
  due_date?: string;
  done?: boolean;
}

// Tipo para usuário autenticado
export interface AuthUser {
  id: string;
  email: string;
}

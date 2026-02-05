'use client';

import { Todo } from '@/types';
import TodoItem from './TodoItem';

interface TodoListProps {
  todos: Todo[];
  onTodoUpdated: () => void;
  onTodoDeleted: () => void;
}

export default function TodoList({ todos, onTodoUpdated, onTodoDeleted }: TodoListProps) {
  if (todos.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma tarefa</h3>
        <p className="mt-1 text-sm text-gray-500">
          Comece criando sua primeira tarefa.
        </p>
      </div>
    );
  }

  // Separar tarefas concluídas e não concluídas
  const pendingTodos = todos.filter(todo => !todo.done);
  const completedTodos = todos.filter(todo => todo.done);

  return (
    <div className="space-y-6">
      {/* Tarefas Pendentes */}
      {pendingTodos.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3">
            Pendentes ({pendingTodos.length})
          </h3>
          <div className="space-y-3">
            {pendingTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onTodoUpdated={onTodoUpdated}
                onTodoDeleted={onTodoDeleted}
              />
            ))}
          </div>
        </div>
      )}

      {/* Tarefas Concluídas */}
      {completedTodos.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-3">
            Concluídas ({completedTodos.length})
          </h3>
          <div className="space-y-3">
            {completedTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onTodoUpdated={onTodoUpdated}
                onTodoDeleted={onTodoDeleted}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

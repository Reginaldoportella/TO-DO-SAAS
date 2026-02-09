"use client";

import { useState } from "react";
import { Todo } from "@/types";
import TodoItem from "./TodoItem";

interface TodoListProps {
  todos: Todo[];
  onTodoUpdated: () => void;
  onTodoDeleted: () => void;
}

type FilterType = "all" | "pending" | "completed" | "overdue";

export default function TodoList({
  todos,
  onTodoUpdated,
  onTodoDeleted,
}: TodoListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");

  // Função para verificar se tarefa está atrasada
  const isOverdue = (todo: Todo) => {
    if (!todo.due_date || todo.done) return false;
    return new Date(todo.due_date) < new Date();
  };

  // Filtrar tarefas
  const filteredTodos = todos.filter((todo) => {
    // Filtro por texto
    const matchesSearch =
      todo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (todo.description?.toLowerCase().includes(searchTerm.toLowerCase()) ??
        false);

    if (!matchesSearch) return false;

    // Filtro por status
    switch (filter) {
      case "pending":
        return !todo.done;
      case "completed":
        return todo.done;
      case "overdue":
        return isOverdue(todo);
      case "all":
      default:
        return true;
    }
  });

  // Separar tarefas
  const pendingTodos = filteredTodos.filter((todo) => !todo.done);
  const completedTodos = filteredTodos.filter((todo) => todo.done);

  // Contar por categoria
  const counts = {
    all: todos.length,
    pending: todos.filter((t) => !t.done).length,
    completed: todos.filter((t) => t.done).length,
    overdue: todos.filter((t) => isOverdue(t)).length,
  };

  if (todos.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        <svg
          className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500"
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
        <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
          Nenhuma tarefa
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Comece criando sua primeira tarefa.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Barra de Busca */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg
            className="h-5 w-5 text-gray-400 dark:text-gray-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
        <input
          type="text"
          placeholder="Buscar tarefas..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        />
      </div>

      {/* Filtros */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            filter === "all"
              ? "bg-indigo-600 dark:bg-indigo-500 text-white"
              : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          Todas ({counts.all})
        </button>
        <button
          onClick={() => setFilter("pending")}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            filter === "pending"
              ? "bg-indigo-600 dark:bg-indigo-500 text-white"
              : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          Pendentes ({counts.pending})
        </button>
        <button
          onClick={() => setFilter("completed")}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            filter === "completed"
              ? "bg-indigo-600 dark:bg-indigo-500 text-white"
              : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          Concluídas ({counts.completed})
        </button>
        {counts.overdue > 0 && (
          <button
            onClick={() => setFilter("overdue")}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
              filter === "overdue"
                ? "bg-red-600 dark:bg-red-500 text-white"
                : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50"
            }`}
          >
            Atrasadas ({counts.overdue})
          </button>
        )}
      </div>

      {/* Resultados */}
      {filteredTodos.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <p className="text-sm">
            Nenhuma tarefa encontrada com os filtros aplicados.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Tarefas Pendentes */}
          {pendingTodos.length > 0 &&
            (filter === "all" ||
              filter === "pending" ||
              filter === "overdue") && (
              <div>
                <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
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
          {completedTodos.length > 0 &&
            (filter === "all" || filter === "completed") && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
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
      )}
    </div>
  );
}

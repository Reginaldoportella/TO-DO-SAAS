"use client";

import { useState } from "react";
import { Todo } from "@/types";
import { supabase } from "@/lib/supabaseClient";

interface TodoItemProps {
  todo: Todo;
  onTodoUpdated: () => void;
  onTodoDeleted: () => void;
}

export default function TodoItem({
  todo,
  onTodoUpdated,
  onTodoDeleted,
}: TodoItemProps) {
  const [loading, setLoading] = useState(false);

  const toggleDone = async () => {
    setLoading(true);
    try {
      // Obter token de autenticação
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        alert("Sessão expirada. Faça login novamente.");
        return;
      }

      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ done: !todo.done }),
      });

      if (!response.ok) throw new Error("Erro ao atualizar tarefa");

      onTodoUpdated();
    } catch (error) {
      console.error("Erro ao atualizar tarefa:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteTodo = async () => {
    if (!confirm("Tem certeza que deseja excluir esta tarefa?")) return;

    setLoading(true);
    try {
      // Obter token de autenticação
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        alert("Sessão expirada. Faça login novamente.");
        return;
      }

      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) throw new Error("Erro ao excluir tarefa");

      onTodoDeleted();
    } catch (error) {
      console.error("Erro ao excluir tarefa:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isOverdue = () => {
    if (!todo.due_date || todo.done) return false;
    return new Date(todo.due_date) < new Date();
  };

  return (
    <div
      className={`border rounded-lg p-4 ${todo.done ? "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600" : "bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"}`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={todo.done}
          onChange={toggleDone}
          disabled={loading}
          className="mt-1 h-5 w-5 rounded border-gray-300 dark:border-gray-600 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
        />

        {/* Conteúdo */}
        <div className="flex-1 min-w-0">
          <h4
            className={`text-sm font-medium ${todo.done ? "line-through text-gray-500 dark:text-gray-400" : "text-gray-900 dark:text-white"}`}
          >
            {todo.title}
          </h4>

          {todo.description && (
            <p
              className={`mt-1 text-sm ${todo.done ? "line-through text-gray-400 dark:text-gray-500" : "text-gray-600 dark:text-gray-300"}`}
            >
              {todo.description}
            </p>
          )}

          {todo.due_date && (
            <div className="mt-2 flex items-center gap-1">
              <svg
                className={`h-4 w-4 ${isOverdue() ? "text-red-500 dark:text-red-400" : "text-gray-400 dark:text-gray-500"}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span
                className={`text-xs ${isOverdue() ? "text-red-600 dark:text-red-400 font-medium" : "text-gray-500 dark:text-gray-400"}`}
              >
                {formatDate(todo.due_date)}
                {isOverdue() && " (Atrasada)"}
              </span>
            </div>
          )}
        </div>

        {/* Botão Excluir */}
        <button
          onClick={deleteTodo}
          disabled={loading}
          className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50"
          title="Excluir tarefa"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

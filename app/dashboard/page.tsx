"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Todo } from "@/types";
import TodoList from "@/components/TodoList";
import TodoForm from "@/components/TodoForm";
import ThemeToggle from "@/components/ThemeToggle";
import Statistics from "@/components/Statistics";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    setUser(user);
    loadTodos();
  };

  const loadTodos = async () => {
    try {
      setLoading(true);

      // Obter token de autenticação
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      const response = await fetch("/api/todos", {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) throw new Error("Erro ao carregar tarefas");

      const data = await response.json();
      setTodos(data);
    } catch (error) {
      console.error("Erro ao carregar tarefas:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const handleTodoCreated = () => {
    loadTodos();
  };

  const handleTodoUpdated = () => {
    loadTodos();
  };

  const handleTodoDeleted = () => {
    loadTodos();
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            To-Do List SaaS
          </h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/profile")}
              className="text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium"
            >
              {user.email}
            </button>
            <ThemeToggle />
            <button
              onClick={handleLogout}
              className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 px-4 py-2 rounded text-sm font-medium"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Estatísticas */}
        <div className="mb-8">{!loading && <Statistics todos={todos} />}</div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulário de criação */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Nova Tarefa
              </h2>
              <TodoForm onTodoCreated={handleTodoCreated} />
            </div>
          </div>

          {/* Lista de tarefas */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Minhas Tarefas
              </h2>
              {loading ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  Carregando...
                </div>
              ) : (
                <TodoList
                  todos={todos}
                  onTodoUpdated={handleTodoUpdated}
                  onTodoDeleted={handleTodoDeleted}
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

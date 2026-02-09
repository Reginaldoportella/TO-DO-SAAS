"use client";

import { useMemo } from "react";
import { Todo } from "@/types";

interface StatisticsProps {
  todos: Todo[];
}

export default function Statistics({ todos }: StatisticsProps) {
  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.done).length;
    const pending = todos.filter((t) => !t.done).length;

    const overdue = todos.filter((t) => {
      if (!t.due_date || t.done) return false;
      return new Date(t.due_date) < new Date();
    }).length;

    const completionRate =
      total > 0 ? Math.round((completed / total) * 100) : 0;

    // Tarefas criadas nos últimos 7 dias
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const recentTasks = todos.filter(
      (t) => new Date(t.created_at) >= weekAgo,
    ).length;

    // Tarefas concluídas nos últimos 7 dias
    const recentCompleted = todos.filter((t) => {
      if (!t.done) return false;
      return new Date(t.created_at) >= weekAgo;
    }).length;

    return {
      total,
      completed,
      pending,
      overdue,
      completionRate,
      recentTasks,
      recentCompleted,
    };
  }, [todos]);

  const StatCard = ({
    title,
    value,
    icon,
    color = "blue",
    subtitle,
  }: {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color?: "blue" | "green" | "yellow" | "red" | "purple";
    subtitle?: string;
  }) => {
    const colorClasses = {
      blue: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
      green:
        "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400",
      yellow:
        "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400",
      red: "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400",
      purple:
        "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400",
    };

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {title}
            </p>
            <p className="mt-2 text-3xl font-semibold text-gray-900 dark:text-white">
              {value}
            </p>
            {subtitle && (
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {subtitle}
              </p>
            )}
          </div>
          <div className={`p-3 rounded-full ${colorClasses[color]}`}>
            {icon}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Estatísticas
        </h2>

        {/* Cards de Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            title="Total de Tarefas"
            value={stats.total}
            color="blue"
            subtitle={`${stats.recentTasks} criadas esta semana`}
            icon={
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            }
          />

          <StatCard
            title="Concluídas"
            value={stats.completed}
            color="green"
            subtitle={`${stats.recentCompleted} esta semana`}
            icon={
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            }
          />

          <StatCard
            title="Pendentes"
            value={stats.pending}
            color="yellow"
            icon={
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            }
          />

          <StatCard
            title="Atrasadas"
            value={stats.overdue}
            color="red"
            icon={
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            }
          />
        </div>

        {/* Taxa de Conclusão */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white">
              Taxa de Conclusão
            </h3>
            <span className="text-2xl font-bold text-gray-900 dark:text-white">
              {stats.completionRate}%
            </span>
          </div>

          {/* Barra de Progresso */}
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 to-purple-600 h-4 rounded-full transition-all duration-500"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>

          <div className="mt-3 flex justify-between text-xs text-gray-600 dark:text-gray-400">
            <span>{stats.completed} concluídas</span>
            <span>{stats.total} total</span>
          </div>
        </div>

        {/* Insights */}
        {stats.total > 0 && (
          <div className="mt-6 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-lg p-6 border border-indigo-200 dark:border-indigo-800">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <svg
                className="h-5 w-5 text-indigo-600 dark:text-indigo-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Insights
            </h3>
            <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
              {stats.completionRate >= 80 && (
                <li className="flex items-start gap-2">
                  <span className="text-green-600 dark:text-green-400 mt-0.5">
                    ✓
                  </span>
                  <span>Excelente! Você tem uma alta taxa de conclusão.</span>
                </li>
              )}
              {stats.overdue > 0 && (
                <li className="flex items-start gap-2">
                  <span className="text-red-600 dark:text-red-400 mt-0.5">
                    !
                  </span>
                  <span>
                    Você tem {stats.overdue} tarefa
                    {stats.overdue > 1 ? "s" : ""} atrasada
                    {stats.overdue > 1 ? "s" : ""}. Considere revisar seus
                    prazos.
                  </span>
                </li>
              )}
              {stats.pending > 10 && (
                <li className="flex items-start gap-2">
                  <span className="text-yellow-600 dark:text-yellow-400 mt-0.5">
                    ⚠
                  </span>
                  <span>
                    Você tem muitas tarefas pendentes. Considere priorizar as
                    mais importantes.
                  </span>
                </li>
              )}
              {stats.recentTasks === 0 && stats.total > 0 && (
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 dark:text-blue-400 mt-0.5">
                    ℹ
                  </span>
                  <span>
                    Nenhuma tarefa criada esta semana. Que tal planejar suas
                    próximas atividades?
                  </span>
                </li>
              )}
              {stats.total === 0 && (
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 dark:text-blue-400 mt-0.5">
                    ℹ
                  </span>
                  <span>
                    Começe criando sua primeira tarefa para ver suas
                    estatísticas!
                  </span>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

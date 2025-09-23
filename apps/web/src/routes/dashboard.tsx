import { useEffect, useState } from "react";
import { createTask, getTasks } from "../services/api";
import { Cards } from "../components/cards";
import { MagnifyingGlass, Plus } from "@phosphor-icons/react";
import { CreateTaskForm } from "../components/CreateTaskForm";
import type { TaskFormData } from "../components/CreateTaskForm";
import { useNavigate } from "@tanstack/react-router";

type Task = {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status: "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";
  assignees: number[];
  comments?: string;
  history: string[];
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);

  useEffect(() => {
    getTasks().then((data) => {
      setTasks(data);
      setLoading(false);
    });
  }, []);

  const handleCreateTask = async (taskData: TaskFormData) => {
    try {
      setLoading(true);
      await createTask(taskData);

      // Atualiza a lista de tasks após criar uma nova tarefa
      const updatedTasks = await getTasks();
      setTasks(updatedTasks);
      setIsCreateTaskModalOpen(false);
    } catch (error) {
      console.error("Erro ao criar task:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskClick = (taskId: number) => {
    navigate({ to: "/task/$taskId", params: { taskId: String(taskId) } });
  };

  if (loading) {
    return <div className="mt-8 text-center text-gray-500">Carregando...</div>;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <button
          onClick={() => setIsCreateTaskModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus size={20} weight="bold" />
          Criar Tarefa
        </button>
      </div>

      <Cards />

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-2">Tarefas Recentes</h2>
        <p className="text-gray-500">
          Gerencie e acompanhe todas as tarefas da sua equipe
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder="Pesquisar tarefas..."
              className="w-full p-2 border border-gray-300 rounded pr-10"
            />
            <MagnifyingGlass
              size={20}
              className="absolute right-3 text-gray-400"
            />
          </div>
          <select className="w-full p-2 border border-gray-300 rounded mt-2">
            <option value="">Filtrar por status...</option>
            <option value="TODO">A Fazer</option>
            <option value="IN_PROGRESS">Em Progresso</option>
            <option value="REVIEW">Revisão</option>
            <option value="DONE">Concluída</option>
          </select>
          <select className="w-full p-2 border border-gray-300 rounded mt-2">
            <option value="">Filtrar por prioridade...</option>
            <option value="LOW">Baixa</option>
            <option value="MEDIUM">Média</option>
            <option value="HIGH">Alta</option>
            <option value="URGENT">Urgente</option>
          </select>
        </div>

        {/* Grid de cards de tarefas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 flex flex-col gap-3 min-h-[200px] relative cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleTaskClick(task.id)}
            >
              <div className="flex items-center justify-between">
                <h3
                  className="font-semibold text-lg truncate"
                  title={task.title}
                >
                  {task.title}
                </h3>
                <span
                  className={
                    task.status === "IN_PROGRESS"
                      ? "bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium"
                      : task.status === "TODO"
                        ? "bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-medium"
                        : task.status === "REVIEW"
                          ? "bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-medium"
                          : "bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium"
                  }
                >
                  {task.status === "IN_PROGRESS"
                    ? "In Progress"
                    : task.status === "TODO"
                      ? "To Do"
                      : task.status === "REVIEW"
                        ? "Review"
                        : "Done"}
                </span>
              </div>
              <div className="text-gray-500 text-sm line-clamp-2">
                {task.description}
              </div>
              <div className="flex items-center gap-2 text-xs mt-2">
                {task.dueDate && (
                  <>
                    <svg
                      width="18"
                      height="18"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      className="inline mr-1"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="4" />
                      <path d="M16 2v4M8 2v4M3 10h18" />
                    </svg>
                    <span>{task.dueDate}</span>
                    {/* Overdue */}
                    {task.dueDate &&
                      new Date(task.dueDate.split("/").reverse().join("-")) <
                        new Date() &&
                      task.status !== "DONE" && (
                        <span className="text-red-500 ml-2">(Overdue)</span>
                      )}
                  </>
                )}
              </div>
              <div className="flex items-center justify-between mt-2">
                <span
                  className={
                    task.priority === "HIGH"
                      ? "bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-medium"
                      : task.priority === "URGENT"
                        ? "bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-medium"
                        : task.priority === "MEDIUM"
                          ? "bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-medium"
                          : "bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium"
                  }
                >
                  {task.priority.charAt(0) +
                    task.priority.slice(1).toLowerCase()}
                </span>
                {/* Avatar fake (iniciais) */}
                <span className="bg-blue-100 text-blue-700 font-bold rounded-full w-9 h-9 flex items-center justify-center text-base">
                  {task.assignees && task.assignees.length > 0 ? `AD` : `DE`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <CreateTaskForm
        isOpen={isCreateTaskModalOpen}
        onClose={() => setIsCreateTaskModalOpen(false)}
        onSubmit={handleCreateTask}
      />
    </div>
  );
}

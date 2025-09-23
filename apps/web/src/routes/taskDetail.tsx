import {
  ArrowLeft,
  Clock,
  PencilSimple,
  PaperPlaneRight,
  User,
  DotsThreeOutline,
} from "@phosphor-icons/react";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getTasksById } from "../services/api";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";

const CommentSchema = z.object({
  id: z.number(),
  userId: z.number(),
  text: z.string(),
  createdAt: z.string(),
});

const HistorySchema = z.object({
  id: z.number(),
  action: z.string(),
  userId: z.number(),
  timestamp: z.string(),
  from: z.string().optional(),
  to: z.string().optional(),
});

const TaskSchema = z.object({
  id: z.union([z.string(), z.number()]),
  title: z.string(),
  description: z.string(),
  dueDate: z.string(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  status: z.enum(["TODO", "IN_PROGRESS", "REVIEW", "DONE"]),
  assignees: z.array(z.number()),
  comments: z.array(CommentSchema).default([]),
  history: z.array(HistorySchema).default([]),
});

type Task = z.infer<typeof TaskSchema>;

export function TaskDetail() {
  const navigate = useNavigate();
  const { taskId } = useParams({ from: "/task/$taskId" });
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    const fetchTask = async () => {
      if (!taskId) return;

      try {
        setLoading(true);
        setError(null);

        const data = await getTasksById(taskId);
        const validatedTask = TaskSchema.safeParse(data);

        if (!validatedTask.success) {
          console.error("Erro de validação:", validatedTask.error);
          throw new Error("Dados da tarefa inválidos");
        }

        setTask(validatedTask.data);
      } catch (err) {
        console.error("Erro ao carregar tarefa:", err);
        setError(
          err instanceof Error ? err.message : "Erro ao carregar tarefa"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [taskId]);

  const getStatusText = (status: Task["status"]) => {
    const statusMap = {
      TODO: "A Fazer",
      IN_PROGRESS: "Em Andamento",
      REVIEW: "Em Revisão",
      DONE: "Concluído",
    };
    return statusMap[status];
  };

  const getPriorityText = (priority: Task["priority"]) => {
    const priorityMap = {
      LOW: "Baixa",
      MEDIUM: "Média",
      HIGH: "Alta",
      URGENT: "Urgente",
    };
    return priorityMap[priority];
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="h-48 bg-gray-200 rounded mb-6"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-2">
          <ArrowLeft
            size={24}
            className="cursor-pointer"
            onClick={() => navigate({ to: "/" })}
          />
          <span>Voltar ao Dashboard</span>
        </div>
        <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-2">
          <ArrowLeft
            size={24}
            className="cursor-pointer"
            onClick={() => navigate({ to: "/" })}
          />
          <span>Voltar ao Dashboard</span>
        </div>
        <p className="mt-4">Tarefa não encontrada.</p>
      </div>
    );
  }

  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== "DONE";

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate({ to: "/" })}
          className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 rounded-md"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao Dashboard
        </button>

        <button className="p-1 rounded-md hover:bg-gray-100">
          <DotsThreeOutline size={25} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Task Info */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <CardTitle className="text-2xl">{task.title}</CardTitle>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">
                      {getStatusText(task.status)}
                    </span>
                    <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-sm">
                      {getPriorityText(task.priority)}
                    </span>
                    {task.dueDate && (
                      <span
                        className={`text-sm flex items-center ${
                          isOverdue ? "text-red-600" : "text-gray-600"
                        }`}
                      >
                        Vencimento: {formatDate(task.dueDate)}
                        {isOverdue && <span className="ml-1">(Atrasado)</span>}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 whitespace-pre-wrap">
                {task.description}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Comentários ({task.comments.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <textarea
                  placeholder="Adicione um comentário..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full border rounded-lg p-3 min-h-[100px] resize-none"
                />
                <div className="flex justify-end">
                  <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <PaperPlaneRight className="w-4 h-4" />
                    Enviar Comentário
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {task.comments.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-sm text-gray-500">
                      Nenhum comentário ainda
                    </p>
                  </div>
                ) : (
                  task.comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">admin</span>
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(comment.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{comment.text}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="gap-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <button
                className="flex items-center gap-2 w-full px-4 py-2 text-gray-700 border rounded-md hover:bg-gray-50 justify-start"
                onClick={() => {}}
              >
                <PencilSimple className="w-4 h-4" />
                Editar Tarefa
              </button>
              <button
                className="flex items-center gap-2 w-full px-4 py-2 text-gray-700 border rounded-md hover:bg-gray-50 justify-start"
                onClick={() => {}}
              >
                <User className="w-4 h-4" />
                Atribuir Usuários
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

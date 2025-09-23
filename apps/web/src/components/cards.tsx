import { useEffect, useState } from "react";
import { getTasks } from "../services/api";

type CardProps = {
  title: string;
  qtd: number;
  subtitle: string;
  color?: string;
};

type Task = {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status: "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";
  comments?: string;
  history: string[];
};

export function Card({ title, qtd, subtitle, color }: CardProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="text-gray-500 text-sm">{title}</div>
      <div className={`text-3xl font-bold ${color ?? ""}`}>{qtd}</div>
      <div className="text-xs text-gray-400 mt-1">{subtitle}</div>
    </div>
  );
}

export function Cards() {
  const [totalTasks, setTotalTasks] = useState(0);
  const [inProgress, setInProgress] = useState(0);
  const [review, setReview] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tasks = await getTasks();

        setTotalTasks(tasks.length);
        setInProgress(
          tasks.filter((task: Task) => task.status === "IN_PROGRESS").length
        );
        setReview(
          tasks.filter((task: Task) => task.status === "REVIEW").length
        );
        setCompleted(
          tasks.filter((task: Task) => task.status === "DONE").length
        );
      } catch (error) {
        console.error("Erro ao buscar tasks:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
      <Card
        title="Total Tasks"
        qtd={totalTasks}
        subtitle="Active projects"
        color="text-blue-600"
      />
      <Card
        title="In Progress"
        qtd={inProgress}
        subtitle="Currently working"
        color="text-yellow-600"
      />
      <Card
        title="Review"
        qtd={review}
        subtitle="Pending review"
        color="text-orange-600"
      />
      <Card
        title="Completed"
        qtd={completed}
        subtitle="This month"
        color="text-green-600"
      />
    </div>
  );
}

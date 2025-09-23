import { api } from "../lib/axios";

export async function getTasks() {
  const response = await api.get("/tasks");
  return response.data;
}

export async function getUsers() {
  const response = await api.get("/users");
  return response.data;
}

export async function createTask(taskData: {
  title: string;
  description: string;
  dueDate: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
}) {
  const response = await api.post("/tasks", taskData);
  return response.data;
}

export async function getTaskInProgressCount() {
  const response = await api.get("/tasks?status=IN_PROGRESS");
  return response.data.length;
}

export async function getCompletedTasksCount() {
  const response = await api.get("/tasks?status=DONE");
  return response.data.length;
}

export async function getTaskReviewCount() {
  const response = await api.get("/tasks?status=REVIEW");
  return response.data.length;
}

export async function getTasksById(taskId: string) {
  const response = await api.get(`/tasks/${taskId}`);
  return response.data;
}

export async function putTaskStatus(taskId: number, status: string) {
  const response = await api.put(`/tasks/${taskId}/status`, { status });
  return response.data;
}

import {
  RouterProvider,
  createRouter,
  RootRoute,
  Route,
} from "@tanstack/react-router";
import RootLayout from "./routes/__root";
import Dashboard from "./routes/dashboard";
import { TaskDetail } from "./routes/taskDetail";
import { getTasksById } from "./services/api";

const rootRoute = new RootRoute({
  component: RootLayout,
});

const dashboardRoute = new Route({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Dashboard,
});

export const taskDetailRoute = new Route({
  getParentRoute: () => rootRoute,
  path: "/task/$taskId",
  component: TaskDetail,
  loader: async ({ params }) => {
    try {
      const task = await getTasksById(params.taskId);
      return task;
    } catch (error) {
      console.error("Erro ao carregar tarefa:", error);
      throw new Error("Não foi possível carregar a tarefa");
    }
  },
});

const routeTree = rootRoute.addChildren([dashboardRoute, taskDetailRoute]);

const router = createRouter({
  routeTree,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export { router, RouterProvider };

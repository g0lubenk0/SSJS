export interface Task {
  id: number;
  title: string;
  description: string | null;
  isDone: boolean;
  priority: number;
  projectId: number;
}

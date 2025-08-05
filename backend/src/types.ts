export interface TaskFolder {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface Dependency {
  id: string;
  person: string;
  task: string;
  completed: boolean;
}

type TaskType = "task" | "note" | "follow-up"
type TaskStatus = "todo" | "in-progress" | "completed" | "waiting" | "blocked"
type TaskPriority = "low" | "medium" | "high" | "urgent"

export interface Task {
  id: string
  title: string
  description: string
  type: TaskType
  status: TaskStatus
  priority: TaskPriority
  dueDate?: string
  dependencies: Dependency[]
  notes: string
  folderId: string
  tags: string[]
  estimatedHours?: number | undefined
  isStarred: boolean
  createdAt: string
  updatedAt: string
}
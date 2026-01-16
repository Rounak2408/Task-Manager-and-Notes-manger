
export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export enum Status {
  TODO = 'todo',
  IN_PROGRESS = 'in-progress',
  COMPLETED = 'completed'
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  category: string;
  createdAt: number;
  dueDate?: number; // Optional due date as timestamp
  subTasks: SubTask[];
}

export type FilterType = 'all' | 'todo' | 'completed' | 'high-priority' | 'urgent';

export interface AIAnalysisResult {
  suggestedPriority: Priority;
  reasoning: string;
  subtasks: string[];
}

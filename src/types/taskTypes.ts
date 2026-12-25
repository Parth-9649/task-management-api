export interface TaskInput {
    title: string;
    description?: string;
}

export interface UpdateTaskInput {
    title?: string;
    description?: string;
    completed?: boolean;
}

export interface Task {
    id: number;
    title: string;
    description: string | null;
    completed: boolean;
    userId: number;
    createdAt: Date;
    updatedAt: Date;
}
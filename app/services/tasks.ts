import { Task } from "@/backend/src/types";
import { backendConfig } from "@/config/appConfig";

export async function fetchTasks(): Promise<Task[]> {
    try {
        const response = await fetch(`${backendConfig.apiBaseUrl}/tasks`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data as Task[];
    } catch (error) {
        console.error('Failed to fetch tasks:', error);
        throw error;
    }
}

export async function createTask(task: Task): Promise<void>{
    try {
        const response = await fetch(`${backendConfig.apiBaseUrl}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(task),
        });
    } catch (error) {
        console.error('Failed to create folder:', error);
        throw error;
    }
}

export async function updateTask(taskId: string, task: Partial<Task>): Promise<void> {
    try {
        const response = await fetch(`${backendConfig.apiBaseUrl}/tasks/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(task),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
    } catch (error) {
        console.error('Failed to update task:', error);
        throw error;
    }
}

export async function deleteTask(taskId: string): Promise<void> {
    try {
        const response = await fetch(`${backendConfig.apiBaseUrl}/tasks/${taskId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
    } catch (error) {
        console.error('Failed to delete task:', error);
        throw error;
    }
}
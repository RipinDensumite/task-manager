import { TaskFolder } from "@/backend/src/types";
import { backendConfig } from "@/config/appConfig";

export async function fetchFolders(): Promise<TaskFolder[]> {
    try {
        const response = await fetch(`${backendConfig.apiBaseUrl}/folders`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data as TaskFolder[];
    } catch (error) {
        console.error('Failed to fetch folders:', error);
        throw error;
    }
}

export async function createFolder(folder: TaskFolder): Promise<void>{
    try {
        const response = await fetch(`${backendConfig.apiBaseUrl}/folders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(folder),
        });
    } catch (error) {
        console.error('Failed to create folder:', error);
        throw error;
    }
}

// Alternative with additional options
export async function fetchFoldersWithOptions(): Promise<TaskFolder[]> {
    const response = await fetch(`${backendConfig.apiBaseUrl}/folders`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            // Add authorization if needed
            // 'Authorization': `Bearer ${token}`
        },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch folders: ${response.statusText}`);
    }

    return response.json();
}
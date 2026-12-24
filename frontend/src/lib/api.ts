import type { Module, NewModule } from "../types";

const API_URL = "http://localhost:8000/api";

export class ApiError extends Error{
    status: number;
    constructor(status: number, message: string){
        super(message);
        this.status = status;
    }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },  
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const message = typeof body?.detail === "string" ? body.detail : `Request failed (${res.status})`;
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;   
  return (await res.json()) as T;
}

export const api = {
  listModules: () => request<Module[]>("/modules"),

  createModule: (data: NewModule) =>
    request<Module>("/modules", { method: "POST", body: JSON.stringify(data) }),

  deleteModule: (id: number) =>
    request<void>(`/modules/${id}`, { method: "DELETE" }),

  updateExamDate: (id: number, examDate: string | null) =>
    request<Module>(`/modules/${id}`, { method: "PATCH", body: JSON.stringify({ examDate }) }),
};
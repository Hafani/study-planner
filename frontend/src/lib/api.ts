import type { Module, NewModule, User } from "../types";

const API_URL = "http://localhost:8000/api";
const TOKEN_KEY = "studyPlannertoken";

//token storage (localStorage)
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

let onUnauthorized: () => void = () => {};
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

export class ApiError extends Error{
    status: number;
    constructor(status: number, message: string){
        super(message);
        this.status = status;
    }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = tokenStore.get();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers, 
    },  
  });

  if (res.status === 401 && token) {
    tokenStore.clear();
    onUnauthorized();
  }

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const message = typeof body?.detail === "string" ? body.detail : `Request failed (${res.status})`;
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;   
  return (await res.json()) as T;
}

export const api = {
  // auth
  register: (email: string, password: string) =>
    request<User>("/auth/register", { method: "POST", body: JSON.stringify({ email, password }) }),

  //Login
  login: async (email: string, password:string) => {
    const form = new URLSearchParams({ username: email, password });
    const data = await request<{ access_token: string }>("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
    });
    tokenStore.set(data.access_token);
  },
  me: () => request<User>("/auth/me"),
  
  listModules: () => request<Module[]>("/modules"),

  createModule: (data: NewModule) =>
    request<Module>("/modules", { method: "POST", body: JSON.stringify(data) }),

  deleteModule: (id: number) =>
    request<void>(`/modules/${id}`, { method: "DELETE" }),

  updateExamDate: (id: number, examDate: string | null) =>
    request<Module>(`/modules/${id}`, { method: "PATCH", body: JSON.stringify({ examDate }) }),
};
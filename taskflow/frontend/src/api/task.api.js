import api from "./client";

export const getTasksApi = (params) => api.get("/tasks", { params });
export const getTaskDetailApi = (id) => api.get(`/tasks/${id}`);
export const createTaskApi = (payload) => api.post("/tasks", payload);
export const updateTaskApi = (id, payload) => api.put(`/tasks/${id}`, payload);
export const deleteTaskApi = (id) => api.delete(`/tasks/${id}`);

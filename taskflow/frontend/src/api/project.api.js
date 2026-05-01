import api from "./client";

export const getProjectsApi = () => api.get("/projects");
export const createProjectApi = (payload) => api.post("/projects", payload);
export const getProjectDetailApi = (id) => api.get(`/projects/${id}`);
export const updateProjectApi = (id, payload) => api.put(`/projects/${id}`, payload);
export const addProjectMemberApi = (id, payload) => api.post(`/projects/${id}/members`, payload);
export const removeProjectMemberApi = (id, userId) => api.delete(`/projects/${id}/members/${userId}`);

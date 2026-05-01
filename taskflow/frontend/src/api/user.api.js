import api from "./client";

export const getUsersApi = () => api.get("/users");
export const updateUserRoleApi = (id, payload) => api.put(`/users/${id}/role`, payload);

import { axiosClient } from "./axiosClient";

export async function getAllRoles() {
  const res = await axiosClient.get("/super-admin/roles");
  return res.data;
}

export async function getUserRoles(userId: string) {
  const res = await axiosClient.get(`/super-admin/users/${userId}/roles`);
  return res.data;
}

export async function assignRoleToUser(userId: string, roleName: string) {
  const res = await axiosClient.post(`/super-admin/users/${userId}/roles`, { roleName });
  return res.data;
}

export async function removeRoleFromUser(userId: string, roleName: string) {
  const res = await axiosClient.delete(`/super-admin/users/${userId}/roles/${roleName}`);
  return res.data;
}

export async function updateUserRoles(userId: string, roleNames: string[]) {
  const res = await axiosClient.put(`/super-admin/users/${userId}/roles`, roleNames);
  return res.data;
}

export async function getUsersByRole(roleName: string) {
  const res = await axiosClient.get(`/super-admin/users/by-role/${roleName}`);
  return res.data;
}

export async function promoteToAdmin(userId: string) {
  const res = await axiosClient.post(`/super-admin/users/${userId}/promote-to-admin`);
  return res.data;
}

export async function promoteToSuperAdmin(userId: string) {
  const res = await axiosClient.post(`/super-admin/users/${userId}/promote-to-super-admin`);
  return res.data;
}

export async function demoteToUser(userId: string) {
  const res = await axiosClient.post(`/super-admin/users/${userId}/demote-to-user`);
  return res.data;
}

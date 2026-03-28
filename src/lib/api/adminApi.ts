import { axiosClient } from "./axiosClient";

export async function getAllUsers(page = 0, size = 10) {
  const res = await axiosClient.get(`/admin/users?page=${page}&size=${size}`);
  return res.data;
}

export async function getUserById(userId: string) {
  const res = await axiosClient.get(`/admin/users/${userId}`);
  return res.data;
}

export async function searchUsers(query: string) {
  const res = await axiosClient.get(`/admin/users/search?query=${encodeURIComponent(query)}`);
  return res.data;
}

export async function deleteUser(userId: string) {
  const res = await axiosClient.delete(`/admin/users/${userId}`);
  return res.data;
}

export async function verifyUser(userId: string) {
  const res = await axiosClient.put(`/admin/users/${userId}/verify`);
  return res.data;
}

export async function restoreUser(userId: string) {
  const res = await axiosClient.put(`/admin/users/${userId}/restore`);
  return res.data;
}

export async function getUnverifiedUsers() {
  const res = await axiosClient.get("/admin/users/unverified");
  return res.data;
}

export async function getDeletedUsers() {
  const res = await axiosClient.get("/admin/users/deleted");
  return res.data;
}

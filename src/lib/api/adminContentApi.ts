import { axiosClient } from "./axiosClient";

export const getReviewQueue = (page = 0, size = 10) =>
  axiosClient.get("/admin/content/articles/review-queue", { params: { page, size } }).then((r) => r.data);

export const getArticlesByStatus = (status: string, page = 0, size = 10) =>
  axiosClient.get(`/admin/content/articles/status/${status}`, { params: { page, size } }).then((r) => r.data);

export const approveAndPublish = (id: string) =>
  axiosClient.put(`/admin/content/articles/${id}/approve-publish`).then((r) => r.data);

export const approveOnly = (id: string) => axiosClient.put(`/admin/content/articles/${id}/approve`).then((r) => r.data);

export const unpublishArticle = (id: string) => axiosClient.put(`/admin/content/articles/${id}/unpublish`).then((r) => r.data);

export async function requestRevision(id: string, reviewNote: string, media?: File) {
  const formData = new FormData();
  formData.append("reviewNote", reviewNote);
  if (media) formData.append("media", media);
  const res = await axiosClient.put(`/admin/content/articles/${id}/revision`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function rejectArticle(id: string, reviewNote: string, media?: File) {
  const formData = new FormData();
  formData.append("reviewNote", reviewNote);
  if (media) formData.append("media", media);
  const res = await axiosClient.put(`/admin/content/articles/${id}/reject`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function uploadMedia(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await axiosClient.post("/admin/content/media/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export const getMediaList = (page = 0, size = 20, type?: string) =>
  axiosClient.get("/admin/content/media", { params: { page, size, type } }).then((r) => r.data);

export const deleteMedia = (id: string) => axiosClient.delete(`/admin/content/media/${id}`).then((r) => r.data);

export const getAnalyticsOverview = () => axiosClient.get("/admin/content/analytics/overview").then((r) => r.data);

export const getTopArticles = (days = 30, limit = 10) =>
  axiosClient.get("/admin/content/analytics/top-articles", { params: { days, limit } }).then((r) => r.data);

export const getDailyViews = (days = 30) =>
  axiosClient.get("/admin/content/analytics/daily-views", { params: { days } }).then((r) => r.data);

export const getArticlesByCategory = () => axiosClient.get("/admin/content/analytics/by-category").then((r) => r.data);

export const getAllComments = (page = 0, size = 10, status?: string) =>
  axiosClient.get("/admin/content/comments", { params: { page, size, status } }).then((r) => r.data);

export const approveComment = (id: string) => axiosClient.put(`/admin/content/comments/${id}/approve`).then((r) => r.data);

export const markCommentSpam = (id: string) => axiosClient.put(`/admin/content/comments/${id}/spam`).then((r) => r.data);

export const adminDeleteComment = (id: string) => axiosClient.delete(`/admin/content/comments/${id}`).then((r) => r.data);


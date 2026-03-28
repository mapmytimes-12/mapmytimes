import { axiosClient } from "./axiosClient";

export const getPublishedArticles = (page = 0, size = 10, sort?: string) =>
  axiosClient.get("/content/articles", { params: { page, size, sort } }).then((r) => r.data);

export const getArticleBySlug = (slug: string) =>
  axiosClient.get(`/content/articles/slug/${slug}`).then((r) => r.data);

export const getArticleById = (id: string) =>
  axiosClient.get(`/content/articles/${id}`).then((r) => r.data);

export const getFeaturedArticle = () => axiosClient.get("/content/articles/featured").then((r) => r.data);

export const getBreakingArticles = () => axiosClient.get("/content/articles/breaking").then((r) => r.data);

export const searchArticles = (q: string, page = 0, size = 10) =>
  axiosClient.get("/content/articles/search", { params: { q, page, size } }).then((r) => r.data);

export const getArticlesByCategory = (slug: string, page = 0, size = 10) =>
  axiosClient.get(`/content/articles/category/${slug}`, { params: { page, size } }).then((r) => r.data);

export const getArticlesByTag = (tag: string, page = 0, size = 10) =>
  axiosClient.get(`/content/articles/tag/${tag}`, { params: { page, size } }).then((r) => r.data);

export const getArticlesByAuthor = (authorId: string, page = 0, size = 10) =>
  axiosClient.get(`/content/articles/author/${authorId}`, { params: { page, size } }).then((r) => r.data);

export const getMyArticles = (page = 0, size = 10, status?: string) =>
  axiosClient.get("/content/articles/my", { params: { page, size, status } }).then((r) => r.data);

export const submitArticleForReview = (id: string) =>
  axiosClient.put(`/content/articles/${id}/submit`).then((r) => r.data);

export const trackArticleView = (articleId: string) =>
  axiosClient.post("/content/analytics/track-view", { articleId }).then((r) => r.data);

export const getCategories = () => axiosClient.get("/content/categories").then((r) => r.data);

export const getCategoryBySlug = (slug: string) => axiosClient.get(`/content/categories/${slug}`).then((r) => r.data);

export const getAllTags = () => axiosClient.get("/content/tags").then((r) => r.data);

export const getTrendingTags = () => axiosClient.get("/content/tags/trending").then((r) => r.data);

export const getTagBySlug = (slug: string) => axiosClient.get(`/content/tags/${slug}`).then((r) => r.data);

export const getMyBookmarks = (page = 0, size = 10) =>
  axiosClient.get("/content/bookmarks", { params: { page, size } }).then((r) => r.data);

export const addBookmark = (articleId: string) => axiosClient.post("/content/bookmarks", { articleId }).then((r) => r.data);

export const removeBookmark = (articleId: string) =>
  axiosClient.delete(`/content/bookmarks/${articleId}`).then((r) => r.data);

export const checkBookmark = (articleId: string) =>
  axiosClient.get(`/content/bookmarks/check/${articleId}`).then((r) => r.data);

export const getArticleComments = (articleId: string, page = 0, size = 10) =>
  axiosClient.get(`/content/comments/article/${articleId}`, { params: { page, size } }).then((r) => r.data);

export const deleteComment = (id: string) => axiosClient.delete(`/content/comments/${id}`).then((r) => r.data);

export async function createArticle(data: {
  title: string;
  titleHindi?: string;
  excerpt?: string;
  content: string;
  language: "EN" | "HI" | "BOTH";
  categoryId: string;
  tags?: string[];
  region?: string;
  isFeatured?: boolean;
  isBreaking?: boolean;
  image?: File | null;
  video?: File | null;
  gallery?: File[];
}) {
  const formData = new FormData();
  formData.append(
    "request",
    new Blob(
      [
        JSON.stringify({
          title: data.title,
          titleHindi: data.titleHindi,
          excerpt: data.excerpt,
          content: data.content,
          language: data.language,
          categoryId: data.categoryId,
          tags: data.tags || [],
          region: data.region,
          isFeatured: data.isFeatured || false,
          isBreaking: data.isBreaking || false,
        }),
      ],
      { type: "application/json" }
    )
  );
  if (data.image) formData.append("image", data.image);
  if (data.video) formData.append("video", data.video);
  data.gallery?.forEach((f) => formData.append("gallery", f));
  const res = await axiosClient.post("/content/articles", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function updateArticle(
  id: string,
  data: {
    title?: string;
    titleHindi?: string;
    excerpt?: string;
    content?: string;
    language?: "EN" | "HI" | "BOTH";
    categoryId?: string;
    tags?: string[];
    region?: string;
    isFeatured?: boolean;
    isBreaking?: boolean;
    image?: File | null;
    video?: File | null;
    gallery?: File[];
  }
) {
  const formData = new FormData();
  formData.append(
    "request",
    new Blob(
      [
        JSON.stringify({
          title: data.title,
          titleHindi: data.titleHindi,
          excerpt: data.excerpt,
          content: data.content,
          language: data.language,
          categoryId: data.categoryId,
          tags: data.tags,
          region: data.region,
          isFeatured: data.isFeatured,
          isBreaking: data.isBreaking,
        }),
      ],
      { type: "application/json" }
    )
  );
  if (data.image) formData.append("image", data.image);
  if (data.video) formData.append("video", data.video);
  data.gallery?.forEach((f) => formData.append("gallery", f));
  const res = await axiosClient.put(`/content/articles/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function createComment(articleId: string, content: string, media?: File) {
  const formData = new FormData();
  formData.append("request", new Blob([JSON.stringify({ content })], { type: "application/json" }));
  if (media) formData.append("media", media);
  const res = await axiosClient.post(`/content/comments/article/${articleId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

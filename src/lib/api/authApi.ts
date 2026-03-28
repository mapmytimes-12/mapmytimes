import { axiosClient } from "./axiosClient";

export async function registerUser(data: {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
}) {
  const res = await axiosClient.post("/auth/register", data);
  return res.data;
}

export async function verifyOtp(email: string, otp: string) {
  const res = await axiosClient.post("/auth/verify-otp", { email, otp });
  return res.data;
}

export async function resendOtp(email: string) {
  const res = await axiosClient.post("/auth/resend-otp", { email });
  return res.data;
}

export async function loginUser(data: { email: string; password: string }) {
  const res = await axiosClient.post("/auth/login", data);
  if (typeof window !== "undefined") {
    window.localStorage.setItem("mmt_access_token", res.data.accessToken);
    window.localStorage.setItem("mmt_refresh_token", res.data.refreshToken);
    window.localStorage.setItem("mmt_user", JSON.stringify(res.data.user));
    window.document.cookie = `mmt_access_token=${encodeURIComponent(res.data.accessToken)}; path=/; samesite=lax`;
  }
  return res.data;
}

export async function logoutUser() {
  const token = typeof window !== "undefined" ? window.localStorage.getItem("mmt_access_token") : null;
  if (token) {
    await axiosClient.post(
      "/auth/logout",
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
  }
  if (typeof window !== "undefined") {
    window.localStorage.removeItem("mmt_access_token");
    window.localStorage.removeItem("mmt_refresh_token");
    window.localStorage.removeItem("mmt_user");
    window.document.cookie = "mmt_access_token=; Max-Age=0; path=/; samesite=lax";
  }
}

export async function forgotPassword(email: string) {
  const res = await axiosClient.post("/auth/forgot-password", { email });
  return res.data;
}

export async function resetPassword(data: { token: string; newPassword: string; confirmPassword: string }) {
  const res = await axiosClient.post("/auth/reset-password", data);
  return res.data;
}

export async function changePassword(data: { currentPassword: string; newPassword: string; confirmPassword: string }) {
  const res = await axiosClient.post("/auth/change-password", data);
  return res.data;
}

export async function getUserProfile() {
  const res = await axiosClient.get("/user/profile");
  return res.data;
}

export async function updateUserProfile(data: { firstName?: string; lastName?: string; phoneNumber?: string }) {
  const res = await axiosClient.put("/user/update-profile", data);
  return res.data;
}

export async function uploadProfileImage(file: File) {
  const formData = new FormData();
  formData.append("image", file);
  const res = await axiosClient.post("/user/upload-profile-image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function deleteProfileImage() {
  const res = await axiosClient.delete("/user/delete-profile-image");
  return res.data;
}

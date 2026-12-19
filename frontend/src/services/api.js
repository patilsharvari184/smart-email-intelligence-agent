
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
  timeout: 30000,
});

// Get dashboard statistics
export const getDashboardStats = async () => {
  const response = await api.get("/api/dashboard/stats");
  return response.data;
};

// Get emails
export const getEmails = async () => {
  const response = await api.get("/api/emails");
  return response.data;
};

// Analyze email using Gemini AI
export const analyzeEmail = async (emailContent) => {
  const response = await api.post("/api/emails/analyze", {
    email_content: emailContent,
  });

  return response.data;
};

export default api;
import axios from "axios";



export const API_BASE_URL = "http://127.0.0.1:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});


// Auth
export const authService = {
  register: (data: { full_name: string; email: string; password: string }) =>
    api.post("/register", data),
  login: (data: { email: string; password: string }) => api.post("/login", data),
};

// Upload
export const uploadService = {
  upload: (formData: FormData) =>
    api.post("/upload", formData, { headers: { "Content-Type": "multipart/form-data" } }),
};

export const uploadHistoryService = {
  getUploads: (userId: number) =>
    api.get(`/uploads/${userId}`),
  deleteUpload: (uploadId: number) =>
    api.delete(`/upload/${uploadId}`),
};


// Chat / Ask
export const chatService = {
  ask: (data: { subject_name: string; question: string }) => api.post("/ask", data),
};

export const studyGuideService = {
  generate: (data: { subject_name: string; unit_name: string }) => api.post("/study-guide", data),
};

export const quizService = {
  generate: (data: { subject_name: string; unit_name: string; difficulty: string }) =>
    api.post("/quiz", data),
  evaluate: (data: unknown) => api.post("/submit-quiz", data),
};

export const flashcardService = {
  generate: (data: { subject_name: string; unit_name: string }) => api.post("/flashcards", data),
};

export const plannerService = {
  generate: (data: {
    user_id: number;
    subject_name: string;
    total_units: number;
    days_left: number;
    hours_per_day: number;
  }) =>
    api.post("/study-planner", data),

  getCurrentPlan: (userId: number) =>
    api.get(`/study-plan/${userId}`),

  updateProgress: (
  userId: number,
  progress: Record<number, boolean>
) =>
  api.put("/study-plan-progress", {
    user_id: userId,
    progress,
  }),
  deletePlan: (userId: number) =>
    api.delete(`/study-plan/${userId}`),

};

export const progressService = {
  fetch: (userId: number) => api.get(`/progress/${userId}`),
};

export const dashboardService = {
  getStats: (userId: number) =>
    api.get(`/dashboard/${userId}`),
};

export const activityService = {
  getRecent: (userId: number) =>
    api.get(`/recent-activity/${userId}`),
};

export const topicService = {
  getTopics: (data: {
    subject_name: string;
    unit_name: string;
  }) =>
    api.post("/unit-topics", data),

  getTopicDetails: (data: {
    subject_name: string;
    unit_name: string;
    topic: string;
  }) =>
    api.post("/topic-details", data),
};

export const subjectService = {
  getSubjects: () => api.get("/subjects"),
};

export const profileService = {
  updateProfile: (
    userId: number,
    full_name: string
  ) =>
    api.put(`/profile/${userId}`, {
      full_name,
    }),
};
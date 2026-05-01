const AUTH_STORAGE_KEY = "appliflow_auth";

function getAuthToken() {
  try {
    const stored = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return stored ? JSON.parse(stored)?.token : null;
  } catch {
    return null;
  }
}

function toQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== "all") {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(path, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  if (response.status === 204) return null;

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(payload.error?.message || "Request failed.");
    error.status = response.status;
    error.details = payload.error?.details;
    throw error;
  }

  return payload;
}

export const api = {
  applications: {
    list: (params) => apiRequest(`/api/applications${toQueryString(params)}`),
    get: (id) => apiRequest(`/api/applications/${id}`).then((payload) => payload.data),
    create: (body) => apiRequest("/api/applications", { method: "POST", body }).then((payload) => payload.data),
    update: (id, body) => apiRequest(`/api/applications/${id}`, { method: "PATCH", body }).then((payload) => payload.data),
    remove: (id) => apiRequest(`/api/applications/${id}`, { method: "DELETE" }),
    updateStatus: (id, status) => apiRequest(`/api/applications/${id}/status`, { method: "PATCH", body: { status } }).then((payload) => payload.data),
    archive: (id, archived) => apiRequest(`/api/applications/${id}/archive`, { method: "PATCH", body: { archived } }).then((payload) => payload.data),
    updateReminders: (id, body) => apiRequest(`/api/applications/${id}/reminders`, { method: "PATCH", body }).then((payload) => payload.data),
    addNote: (id, body) => apiRequest(`/api/applications/${id}/notes`, { method: "POST", body }).then((payload) => payload.data),
    addFlag: (id, body) => apiRequest(`/api/applications/${id}/flags`, { method: "POST", body }).then((payload) => payload.data),
    addRecommendation: (id, body) => apiRequest(`/api/applications/${id}/recommendations`, { method: "POST", body }).then((payload) => payload.data)
  },
  users: {
    list: (params) => apiRequest(`/api/users${toQueryString(params)}`),
    get: (id) => apiRequest(`/api/users/${id}`).then((payload) => payload.data),
    remove: (id) => apiRequest(`/api/users/${id}`, { method: "DELETE" }),
    resetPassword: (id) => apiRequest(`/api/users/${id}/password-reset`, { method: "POST" }).then((payload) => payload.data)
  },
  categories: {
    list: () => apiRequest("/api/categories"),
    create: (body) => apiRequest("/api/categories", { method: "POST", body }).then((payload) => payload.data),
    update: (id, body) => apiRequest(`/api/categories/${id}`, { method: "PATCH", body }).then((payload) => payload.data),
    remove: (id) => apiRequest(`/api/categories/${id}`, { method: "DELETE" })
  },
  tickets: {
    list: (params) => apiRequest(`/api/tickets${toQueryString(params)}`),
    updateStatus: (id, status) => apiRequest(`/api/tickets/${id}/status`, { method: "PATCH", body: { status } }).then((payload) => payload.data),
    addResponse: (id, body) => apiRequest(`/api/tickets/${id}/responses`, { method: "POST", body }).then((payload) => payload.data)
  },
  issues: {
    list: (params) => apiRequest(`/api/issues${toQueryString(params)}`),
    update: (id, body) => apiRequest(`/api/issues/${id}`, { method: "PATCH", body }).then((payload) => payload.data)
  },
  audit: {
    list: () => apiRequest("/api/audit")
  },
  dashboard: {
    admin: () => apiRequest("/api/dashboard/admin").then((payload) => payload.data)
  }
};

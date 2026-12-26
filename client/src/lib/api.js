const API_BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const { headers = {}, token, timeoutMs = 8000, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      signal: controller.signal,
      ...rest,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  bootstrap: () => request("/bootstrap"),
  health: () => request("/health"),
  joinWaitlist: (payload) =>
    request("/waitlist", { method: "POST", body: JSON.stringify(payload) }),
  submitSponsorInquiry: (payload) =>
    request("/sponsors/inquire", { method: "POST", body: JSON.stringify(payload) }),
  submitContact: (payload) =>
    request("/contact", { method: "POST", body: JSON.stringify(payload) }),

  /* Participant Authentication & Digital Pass APIs */
  authSignup: (payload) =>
    request("/auth/signup", { method: "POST", body: JSON.stringify(payload) }),
  authLogin: (payload) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  authMe: (token) =>
    request("/auth/me", { token }),
  passRegister: (token, payload) =>
    request("/pass/register", { method: "POST", token, body: JSON.stringify(payload) }),
  teamCreate: (token, payload) =>
    request("/pass/teams/create", { method: "POST", token, body: JSON.stringify(payload) }),
  teamJoin: (token, payload) =>
    request("/pass/teams/join", { method: "POST", token, body: JSON.stringify(payload) }),
  teamLeave: (token) =>
    request("/pass/teams/leave", { method: "POST", token }),
  verifyPass: (code) =>
    request(`/pass/verify/${encodeURIComponent(code)}`),

  /* Protected Admin APIs (x-admin-key) */
  adminOverview: (key) =>
    request("/admin/overview", { headers: { "x-admin-key": key } }),
  adminAddPerson: (key, payload) =>
    request("/admin/people", {
      method: "POST",
      headers: { "x-admin-key": key },
      body: JSON.stringify(payload),
    }),
  adminDeletePerson: (key, id) =>
    request(`/admin/people/${id}`, {
      method: "DELETE",
      headers: { "x-admin-key": key },
    }),
  adminAddSponsor: (key, payload) =>
    request("/admin/sponsors", {
      method: "POST",
      headers: { "x-admin-key": key },
      body: JSON.stringify(payload),
    }),
  adminDeleteSponsor: (key, id) =>
    request(`/admin/sponsors/${id}`, {
      method: "DELETE",
      headers: { "x-admin-key": key },
    }),
  adminUpdateInquiryStatus: (key, id, status) =>
    request(`/admin/sponsor-inquiries/${id}`, {
      method: "PATCH",
      headers: { "x-admin-key": key },
      body: JSON.stringify({ status }),
    }),
  adminUpdateMessageStatus: (key, id, status) =>
    request(`/admin/messages/${id}`, {
      method: "PATCH",
      headers: { "x-admin-key": key },
      body: JSON.stringify({ status }),
    }),
};

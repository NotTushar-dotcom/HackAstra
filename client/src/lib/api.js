const API_BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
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

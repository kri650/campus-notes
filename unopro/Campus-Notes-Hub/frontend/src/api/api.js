const BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const getToken = () => localStorage.getItem("token");

const headers = (isJson = true) => {
  const h = {};
  if (isJson) h["Content-Type"] = "application/json";
  const t = getToken();
  if (t) h["Authorization"] = `Bearer ${t}`;
  return h;
};

export const apiGet = async (path) => {
  const res = await fetch(`${BASE}${path}`, { headers: headers(true) });
  return res.json();
};

export const apiPost = async (path, body, isJson = true) => {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: headers(isJson),
    body: isJson ? JSON.stringify(body) : body,
  });
  return res.json();
};

// Upload (FormData) — DO NOT set Content-Type, browser sets boundary
export const apiUpload = async (path, formData) => {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  return res.json();
};

export const apiDelete = async (path) => {
  const res = await fetch(`${BASE}${path}`, {
    method: "DELETE",
    headers: headers(true),
  });
  return res.json();
};
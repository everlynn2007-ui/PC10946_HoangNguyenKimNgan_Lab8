const TOKEN_KEY = "token";
const USERNAME_KEY = "username";
const ROLE_KEY = "role";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function getUsername() {
  return localStorage.getItem(USERNAME_KEY) || "";
}

export function getRole() {
  return localStorage.getItem(ROLE_KEY) || "";
}

export function saveLogin(token, username, role) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USERNAME_KEY, username);
  localStorage.setItem(ROLE_KEY, role);
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USERNAME_KEY);
  localStorage.removeItem(ROLE_KEY);
}

function withStatus(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function firstError(errors) {
  if (!errors || typeof errors !== "object") return null;
  const first = Object.values(errors)[0];
  return Array.isArray(first) ? first[0] : first;
}

export async function callApi(path, method = "GET", body) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "";
  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw withStatus(
      0,
      "Không kết nối được máy chủ API. Hãy kiểm tra BE đã chạy chưa.",
    );
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      // Auth errors come back as text/plain, not JSON.
      data = text;
    }
  }

  if (response.ok) {
    return data;
  }

  if (response.status === 401 && !text) {
    throw withStatus(401, "Phiên đăng nhập hết hạn, hãy đăng nhập lại.");
  }
  if (response.status === 403) {
    throw withStatus(403, "Bạn không có quyền thực hiện thao tác này.");
  }

  const message =
    (typeof data === "string" ? data : null) ||
    data?.message ||
    firstError(data?.errors) ||
    `Lỗi ${response.status}`;
  throw withStatus(response.status, message);
}

import test from "node:test";
import assert from "node:assert/strict";

process.env.NEXT_PUBLIC_API_URL = "http://localhost:5080";

const store = new Map();
globalThis.localStorage = {
  getItem: (key) => store.get(key) ?? null,
  setItem: (key, value) => store.set(key, value),
  removeItem: (key) => store.delete(key),
};

const { callApi, saveLogin, logout, getRole } = await import("../lib/api.js");

test("204 returns null without reading json", async () => {
  globalThis.fetch = async () => ({
    status: 204,
    text: () => {
      throw new Error("204 has no body");
    },
  });

  const result = await callApi("/api/characters/1", "DELETE");
  assert.equal(result, null);
});

test("sends Bearer token in Authorization header", async () => {
  saveLogin("abc.def.ghi", "trainer01");
  let sentHeaders = null;
  globalThis.fetch = async (_url, init) => {
    sentHeaders = init.headers;
    return { status: 200, ok: true, text: async () => '{"ok":true}' };
  };

  await callApi("/api/characters");
  assert.equal(sentHeaders.Authorization, "Bearer abc.def.ghi");
  logout();
});

test("throws Error with status and message from body", async () => {
  globalThis.fetch = async () => ({
    status: 409,
    ok: false,
    text: async () => '{"message":"Tên đăng nhập đã tồn tại"}',
  });

  await assert.rejects(
    () => callApi("/api/auth/register", "POST", { username: "x" }),
    (error) =>
      error.status === 409 && error.message === "Tên đăng nhập đã tồn tại",
  );
});

test("network failure becomes status 0 with server-down message", async () => {
  globalThis.fetch = async () => {
    throw new TypeError("Failed to fetch");
  };

  await assert.rejects(
    () => callApi("/api/characters"),
    (error) =>
      error.status === 0 &&
      error.message ===
        "Không kết nối được máy chủ API. Hãy kiểm tra BE đã chạy chưa.",
  );
});

test("409 text/plain body uses the server message", async () => {
  globalThis.fetch = async () => ({
    status: 409,
    ok: false,
    text: async () => "Tên đăng nhập đã tồn tại",
  });

  await assert.rejects(
    () => callApi("/api/auth/register", "POST", {}),
    (error) => error.status === 409 && error.message === "Tên đăng nhập đã tồn tại",
  );
});

test("403 has a fixed permission message", async () => {
  globalThis.fetch = async () => ({
    status: 403,
    ok: false,
    text: async () => "",
  });

  await assert.rejects(
    () => callApi("/api/admin/accounts"),
    (error) =>
      error.status === 403 &&
      error.message === "Bạn không có quyền thực hiện thao tác này.",
  );
});

test("saveLogin stores role and logout clears it", () => {
  saveLogin("abc", "trainer01", "Admin");
  assert.equal(getRole(), "Admin");
  logout();
  assert.equal(getRole(), "");
});

test("400 validation errors use the first message", async () => {
  globalThis.fetch = async () => ({
    status: 400,
    ok: false,
    text: async () =>
      '{"errors":{"Password":["Mật khẩu phải từ 6 đến 100 ký tự"]}}',
  });

  await assert.rejects(
    () => callApi("/api/auth/register", "POST", {}),
    (error) => error.status === 400 && error.message.includes("Mật khẩu"),
  );
});

test("401 with empty body reports expired session", async () => {
  globalThis.fetch = async () => ({
    status: 401,
    ok: false,
    text: async () => "",
  });

  await assert.rejects(
    () => callApi("/api/characters"),
    (error) =>
      error.status === 401 &&
      error.message === "Phiên đăng nhập hết hạn, hãy đăng nhập lại.",
  );
});

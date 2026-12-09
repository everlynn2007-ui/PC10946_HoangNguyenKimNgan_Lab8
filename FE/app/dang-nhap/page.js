"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { callApi, saveLogin } from "@/lib/api";

export default function DangNhapPage() {
  const router = useRouter();
  const [loginError, setLoginError] = useState("");
  const [registerMessage, setRegisterMessage] = useState("");
  const [registerOk, setRegisterOk] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [registerBusy, setRegisterBusy] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setLoginError("");
    setLoginBusy(true);
    try {
      const result = await callApi("/api/auth/login", "POST", {
        username: data.get("username"),
        password: data.get("password"),
      });
      saveLogin(result.token, result.username, result.role);
      router.push(result.role === "Admin" ? "/quan-tri" : "/tai-khoan");
    } catch (error) {
      setLoginError(
        error.status === 401
          ? "Sai tên đăng nhập hoặc mật khẩu"
          : error.message,
      );
      setLoginBusy(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const username = String(data.get("username") || "");
    setRegisterMessage("");
    setRegisterBusy(true);
    try {
      const created = await callApi("/api/auth/register", "POST", {
        username,
        password: data.get("password"),
      });
      setRegisterOk(true);
      setRegisterMessage(
        `Đã tạo tài khoản ${username} – mã tài khoản ${created.accountCode}. Hãy đăng nhập ở form bên cạnh`,
      );
      form.reset();
    } catch (error) {
      setRegisterOk(false);
      setRegisterMessage(error.message);
    } finally {
      setRegisterBusy(false);
    }
  }

  return (
    <main className="container section">
      <h1 className="section-title">Đăng nhập hoặc tạo tài khoản</h1>
      <p className="section-lead">
        Tài khoản dùng để lưu linh thú của bạn trên máy chủ Pet Adventure.
      </p>
      <p className="demo-note">Tài khoản này dùng chung cho web và game Unity.</p>

      <div className="form-grid">
        <section className="panel">
          <h2>Đăng nhập</h2>
          <form onSubmit={handleLogin}>
            <div className="field">
              <label htmlFor="login-username">Tên đăng nhập</label>
              <input
                id="login-username"
                name="username"
                autoComplete="username"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="login-password">Mật khẩu</label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </div>
            <button className="button" type="submit" disabled={loginBusy}>
              {loginBusy ? "Đang đăng nhập…" : "Đăng nhập"}
            </button>
            <p className="message message-error" role="alert">
              {loginError}
            </p>
          </form>
        </section>

        <section className="panel">
          <h2>Tạo tài khoản</h2>
          <form onSubmit={handleRegister}>
            <div className="field">
              <label htmlFor="register-username">Tên đăng nhập</label>
              <input
                id="register-username"
                name="username"
                autoComplete="username"
                required
                minLength={3}
                maxLength={50}
              />
            </div>
            <div className="field">
              <label htmlFor="register-password">Mật khẩu</label>
              <input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                maxLength={100}
              />
            </div>
            <button className="button" type="submit" disabled={registerBusy}>
              {registerBusy ? "Đang tạo…" : "Tạo tài khoản"}
            </button>
            <p
              className={`message ${registerOk ? "message-success" : "message-error"}`}
              role="status"
            >
              {registerMessage}
            </p>
          </form>
        </section>
      </div>

      <p className="message">
        <Link href="/">Về trang chủ Pet Adventure</Link>
      </p>
    </main>
  );
}

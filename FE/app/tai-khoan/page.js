"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { callApi, getToken, logout } from "@/lib/api";
import { formatTime, formatXu } from "@/lib/format";

export default function TaiKhoanPage() {
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [classes, setClasses] = useState([]);
  const [pets, setPets] = useState([]);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [classId, setClassId] = useState(1);
  const [createError, setCreateError] = useState("");
  const [createBusy, setCreateBusy] = useState(false);
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordOk, setPasswordOk] = useState(false);

  const handleFailure = useCallback(
    (error) => {
      if (error.status === 401) {
        logout();
        router.replace("/dang-nhap");
        return true;
      }
      return false;
    },
    [router],
  );

  const load = useCallback(async () => {
    setStatus("loading");
    setErrorMessage("");
    try {
      const [account, list, classList] = await Promise.all([
        callApi("/api/accounts/me"),
        callApi("/api/characters"),
        callApi("/api/classes"),
      ]);
      setMe(account);
      setPets(list || []);
      setClasses(classList || []);
      if (classList?.length) setClassId(classList[0].id);
      setStatus("ready");
    } catch (error) {
      if (handleFailure(error)) return;
      setErrorMessage(error.message);
      setStatus("error");
    }
  }, [handleFailure]);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/dang-nhap");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu tài khoản sau khi mount
    load();
  }, [router, load]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(me?.accountCode || "");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function handleCreate(event) {
    event.preventDefault();
    setCreateError("");
    setCreateBusy(true);
    try {
      const created = await callApi("/api/characters", "POST", {
        name: name.trim(),
        classId,
      });
      setPets((current) => [...current, created]);
      setStatus("ready");
      setName("");
    } catch (error) {
      if (!handleFailure(error)) setCreateError(error.message);
    } finally {
      setCreateBusy(false);
    }
  }

  async function handleDelete(pet) {
    if (!window.confirm(`Xóa nhân vật ${pet.name} ? Không khôi phục được.`)) return;
    try {
      await callApi(`/api/characters/${pet.id}`, "DELETE");
      setPets((current) => current.filter((item) => item.id !== pet.id));
    } catch (error) {
      if (!handleFailure(error)) window.alert(error.message);
    }
  }

  async function handlePassword(event) {
    event.preventDefault();
    setPasswordMessage("");
    if (passwords.next !== passwords.confirm) {
      setPasswordOk(false);
      setPasswordMessage("Mật khẩu nhập lại không khớp");
      return;
    }
    try {
      await callApi("/api/accounts/me/password", "PUT", {
        currentPassword: passwords.current,
        newPassword: passwords.next,
      });
      setPasswordOk(true);
      setPasswordMessage("Đã đổi mật khẩu");
      setPasswords({ current: "", next: "", confirm: "" });
    } catch (error) {
      if (!handleFailure(error)) {
        setPasswordOk(false);
        setPasswordMessage(error.message);
      }
    }
  }

  function handleLogout() {
    logout();
    router.push("/");
  }

  return (
    <main className="container section">
      <div className="nav-inner">
        <h1 className="section-title">Tài khoản {me?.username || ""}</h1>
        <button className="button button-secondary" onClick={handleLogout}>
          Đăng xuất
        </button>
      </div>

      <section className="panel">
        <h2>Thông tin tài khoản</h2>
        {status === "loading" && <p>Đang tải thông tin…</p>}
        {status === "error" && (
          <>
            <p className="message message-error">{errorMessage}</p>
            <button className="button button-secondary" onClick={load}>
              Thử lại
            </button>
          </>
        )}
        {status === "ready" && me && (
          <div className="account-grid">
            <p>
              <strong>Tên đăng nhập:</strong> {me.username}
              <br />
              <strong>Vai trò:</strong> {me.role}
            </p>
            <p>
              <strong>Mã tài khoản</strong>
              <br />
              <span className="account-code">{me.accountCode}</span>
              <button className="button button-secondary" onClick={copyCode}>
                {copied ? "Đã chép" : "Sao chép"}
              </button>
            </p>
            <p>
              <strong>Số dư:</strong> {formatXu(me.balance)}
              <br />
              <strong>Ngày tạo:</strong> {formatTime(me.createdAt)}
            </p>
            <p>
              <Link href="/nap-tien" className="button">
                Nạp thêm
              </Link>
            </p>
          </div>
        )}
      </section>

      <section className="panel">
        <h2>Đổi mật khẩu</h2>
        <form onSubmit={handlePassword}>
          <div className="field">
            <label htmlFor="current-password">Mật khẩu hiện tại</label>
            <input
              id="current-password"
              type="password"
              value={passwords.current}
              onChange={(event) =>
                setPasswords({ ...passwords, current: event.target.value })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="new-password">Mật khẩu mới</label>
            <input
              id="new-password"
              type="password"
              minLength={6}
              maxLength={100}
              value={passwords.next}
              onChange={(event) =>
                setPasswords({ ...passwords, next: event.target.value })
              }
              required
            />
          </div>
          <div className="field">
            <label htmlFor="confirm-password">Nhập lại mật khẩu mới</label>
            <input
              id="confirm-password"
              type="password"
              minLength={6}
              maxLength={100}
              value={passwords.confirm}
              onChange={(event) =>
                setPasswords({ ...passwords, confirm: event.target.value })
              }
              required
            />
          </div>
          <button className="button" type="submit">
            Đổi mật khẩu
          </button>
          <p
            className={`message ${passwordOk ? "message-success" : "message-error"}`}
            role="status"
          >
            {passwordMessage}
          </p>
        </form>
      </section>

      <div className="form-grid">
        <section className="panel">
          <h2>Tạo nhân vật</h2>
          <form onSubmit={handleCreate}>
            <div className="field">
              <label htmlFor="pet-name">Tên nhân vật</label>
              <input
                id="pet-name"
                required
                minLength={2}
                maxLength={50}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="pet-class">Lớp</label>
              <select
                id="pet-class"
                value={classId}
                onChange={(event) => setClassId(Number(event.target.value))}
              >
                {classes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <button className="button" type="submit" disabled={createBusy}>
              {createBusy ? "Đang tạo…" : "Tạo nhân vật"}
            </button>
            <p className="message message-error" role="alert">
              {createError}
            </p>
          </form>
        </section>

        <section className="panel">
          <h2>Linh thú của bạn</h2>
          {status === "ready" && pets.length === 0 && (
            <p>Chưa có nhân vật nào…</p>
          )}
          {status === "ready" && pets.length > 0 && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tên</th>
                    <th>Lớp</th>
                    <th className="number">Cấp</th>
                    <th className="number">HP</th>
                    <th className="number">Công</th>
                    <th className="number">Thủ</th>
                    <th>
                      <span className="sr-only">Xóa</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {pets.map((pet) => (
                    <tr key={pet.id}>
                      <td>{pet.name}</td>
                      <td>{pet.className}</td>
                      <td className="number">{pet.level}</td>
                      <td className="number">{pet.hp}</td>
                      <td className="number">{pet.attack}</td>
                      <td className="number">{pet.defense}</td>
                      <td>
                        <button
                          className="button button-danger"
                          aria-label={`Xóa ${pet.name}`}
                          onClick={() => handleDelete(pet)}
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { callApi, getToken, logout } from "@/lib/api";
import { formatMoney, formatTime, formatXu } from "@/lib/format";

const filters = [
  ["Pending", "Chờ duyệt"],
  ["Approved", "Đã duyệt"],
  ["Rejected", "Từ chối"],
  ["Cancelled", "Đã hủy"],
  ["", "Tất cả"],
];

const labels = {
  Pending: { text: "Chờ duyệt", cls: "badge-warning" },
  Approved: { text: "Đã duyệt", cls: "badge-success" },
  Rejected: { text: "Từ chối", cls: "badge-danger" },
  Cancelled: { text: "Đã hủy", cls: "badge-muted" },
};

export default function QuanTriPage() {
  const router = useRouter();
  const [tab, setTab] = useState("orders");
  const [filter, setFilter] = useState("Pending");
  const [orders, setOrders] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [characters, setCharacters] = useState([]);
  const [forbidden, setForbidden] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const handleFailure = useCallback(
    (error) => {
      if (error.status === 401) {
        logout();
        router.replace("/dang-nhap");
        return true;
      }
      if (error.status === 403) {
        setForbidden(true);
        return true;
      }
      return false;
    },
    [router],
  );

  const loadOrders = useCallback(async () => {
    try {
      const query = filter ? `?status=${filter}` : "";
      const data = await callApi(`/api/admin/topups${query}`);
      setOrders(data || []);
    } catch (error) {
      handleFailure(error);
    }
  }, [filter, handleFailure]);

  const loadAccounts = useCallback(async () => {
    try {
      setAccounts((await callApi("/api/admin/accounts")) || []);
    } catch (error) {
      handleFailure(error);
    }
  }, [handleFailure]);

  const loadCharacters = useCallback(async () => {
    try {
      setCharacters((await callApi("/api/admin/characters")) || []);
    } catch (error) {
      handleFailure(error);
    }
  }, [handleFailure]);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/dang-nhap");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải đơn nạp sau khi mount
    loadOrders();
  }, [router, loadOrders]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu theo tab đang chọn
    if (tab === "accounts") loadAccounts();
    if (tab === "characters") loadCharacters();
  }, [tab, loadAccounts, loadCharacters]);

  async function approve(order) {
    const message = `Xác nhận đã nhận ${formatMoney(order.amount)} với nội dung ${order.transferContent}? Tài khoản ${order.username} sẽ được cộng ${formatXu(order.xuReceived)}.`;
    if (!window.confirm(message)) return;
    setBusyId(order.id);
    try {
      await callApi(`/api/admin/topups/${order.id}/approve`, "PUT");
      await loadOrders();
    } catch (error) {
      if (!handleFailure(error)) {
        window.alert(error.message);
        await loadOrders();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function reject(order) {
    const note = window.prompt("Lý do từ chối đơn nạp:");
    if (!note || !note.trim()) return;
    setBusyId(order.id);
    try {
      await callApi(`/api/admin/topups/${order.id}/reject`, "PUT", {
        note: note.trim(),
      });
      await loadOrders();
    } catch (error) {
      if (!handleFailure(error)) {
        window.alert(error.message);
        await loadOrders();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function deleteCharacter(character) {
    const message = `Xóa nhân vật ${character.name} của ${character.ownerUsername}? Không khôi phục được.`;
    if (!window.confirm(message)) return;
    try {
      await callApi(`/api/admin/characters/${character.id}`, "DELETE");
      setCharacters((current) => current.filter((item) => item.id !== character.id));
    } catch (error) {
      if (!handleFailure(error)) window.alert(error.message);
    }
  }

  if (forbidden) {
    return (
      <main className="container section">
        <h1 className="section-title">Quản trị</h1>
        <p>Trang này chỉ dành cho quản trị viên.</p>
        <Link href="/" className="button">
          Về trang chủ
        </Link>
      </main>
    );
  }

  return (
    <main className="container section">
      <h1 className="section-title">Quản trị</h1>
      <div className="button-row">
        <button
          className={tab === "orders" ? "button" : "button button-secondary"}
          onClick={() => setTab("orders")}
        >
          Đơn nạp
        </button>
        <button
          className={tab === "accounts" ? "button" : "button button-secondary"}
          onClick={() => setTab("accounts")}
        >
          Tài khoản
        </button>
        <button
          className={tab === "characters" ? "button" : "button button-secondary"}
          onClick={() => setTab("characters")}
        >
          Nhân vật
        </button>
      </div>

      {tab === "orders" && (
        <section className="panel">
          <div className="button-row">
            {filters.map(([value, label]) => (
              <button
                key={value}
                className={
                  filter === value ? "button" : "button button-secondary"
                }
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Tài khoản</th>
                  <th>Gói</th>
                  <th className="number">Số tiền</th>
                  <th className="number">Xu</th>
                  <th>Nội dung CK</th>
                  <th>Thời gian</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const badge = labels[order.status] || labels.Pending;
                  return (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td>
                        {order.username}
                        <br />
                        <span className="account-code">{order.accountCode}</span>
                      </td>
                      <td>{order.packageName}</td>
                      <td className="number">{formatMoney(order.amount)}</td>
                      <td className="number">{formatXu(order.xuReceived)}</td>
                      <td>{order.transferContent}</td>
                      <td>{formatTime(order.createdAt)}</td>
                      <td>
                        <span className={`badge ${badge.cls}`}>{badge.text}</span>
                      </td>
                      <td>
                        {order.status === "Pending" ? (
                          <>
                            <button
                              className="button"
                              disabled={busyId === order.id}
                              onClick={() => approve(order)}
                            >
                              Duyệt
                            </button>
                            <button
                              className="button button-danger"
                              disabled={busyId === order.id}
                              onClick={() => reject(order)}
                            >
                              Từ chối
                            </button>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "accounts" && (
        <section className="panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Id</th>
                  <th>Tên đăng nhập</th>
                  <th>Vai trò</th>
                  <th>Mã TK</th>
                  <th className="number">Số dư</th>
                  <th className="number">Số nhân vật</th>
                  <th>Ngày tạo</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr key={account.id}>
                    <td>{account.id}</td>
                    <td>{account.username}</td>
                    <td>{account.role}</td>
                    <td>{account.accountCode}</td>
                    <td className="number">{formatXu(account.balance)}</td>
                    <td className="number">{account.characterCount}</td>
                    <td>{formatTime(account.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "characters" && (
        <section className="panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Id</th>
                  <th>Tên</th>
                  <th>Lớp</th>
                  <th className="number">Cấp</th>
                  <th className="number">HP</th>
                  <th>Chủ sở hữu</th>
                  <th>Xóa</th>
                </tr>
              </thead>
              <tbody>
                {characters.map((character) => (
                  <tr key={character.id}>
                    <td>{character.id}</td>
                    <td>{character.name}</td>
                    <td>{character.className}</td>
                    <td className="number">{character.level}</td>
                    <td className="number">{character.hp}</td>
                    <td>{character.ownerUsername}</td>
                    <td>
                      <button
                        className="button button-danger"
                        onClick={() => deleteCharacter(character)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}

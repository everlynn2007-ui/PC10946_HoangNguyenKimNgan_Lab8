"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { callApi, getToken, logout } from "@/lib/api";
import { formatMoney, formatTime, formatXu } from "@/lib/format";
import { bankDemo } from "@/lib/bank-demo";

const labels = {
  Pending: { text: "Chờ duyệt", cls: "badge-warning" },
  Approved: { text: "Đã duyệt", cls: "badge-success" },
  Rejected: { text: "Từ chối", cls: "badge-danger" },
  Cancelled: { text: "Đã hủy", cls: "badge-muted" },
};

export default function NapTienPage() {
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [packages, setPackages] = useState([]);
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [createMessage, setCreateMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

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
      const [account, list, history] = await Promise.all([
        callApi("/api/accounts/me"),
        callApi("/api/topup-packages"),
        callApi("/api/topups"),
      ]);
      setMe(account);
      setPackages(list || []);
      setOrders(history || []);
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
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu nạp tiền sau khi mount
    load();
  }, [router, load]);

  const pending = orders.find((order) => order.status === "Pending");

  async function createOrder(item) {
    setCreateMessage("");
    if (
      !window.confirm(
        `Tạo đơn nạp ${item.name} – ${formatMoney(item.price)}?`,
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      await callApi("/api/topups", "POST", { packageId: item.id });
      const history = await callApi("/api/topups");
      setOrders(history || []);
    } catch (error) {
      if (!handleFailure(error)) setCreateMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function cancelOrder() {
    if (!pending) return;
    if (!window.confirm(`Hủy đơn nạp ${formatMoney(pending.amount)} ?`)) return;
    setBusy(true);
    try {
      await callApi(`/api/topups/${pending.id}/cancel`, "PUT");
      const history = await callApi("/api/topups");
      setOrders(history || []);
    } catch (error) {
      if (!handleFailure(error)) setCreateMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function copyContent() {
    try {
      await navigator.clipboard.writeText(pending?.transferContent || "");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className="container section">
      <h1 className="section-title">Nạp Xu</h1>
      <p className="demo-note">Bản demo phục vụ học tập – không thu tiền thật.</p>

      {status === "loading" && <p>Đang tải…</p>}
      {status === "error" && (
        <>
          <p className="message message-error">{errorMessage}</p>
          <button className="button button-secondary" onClick={load}>
            Thử lại
          </button>
        </>
      )}
      {status === "ready" && (
        <>
          <div className="nav-inner">
            <p>
              Số dư: <strong>{formatXu(me?.balance)}</strong>
              <br />
              Mã tài khoản: <strong className="account-code">{me?.accountCode}</strong>
            </p>
            <button className="button button-secondary" onClick={load}>
              Làm mới
            </button>
          </div>

          <p className="message message-error" role="alert">
            {createMessage}
          </p>

          <section className="panel">
            <h2>Chọn gói</h2>
            <div className="grid">
              {packages.map((item) => (
                <article className="card" key={item.id}>
                  <h3>{item.name}</h3>
                  <p>
                    {formatMoney(item.price)}
                    <br />
                    {formatXu(item.xu)}
                    {item.bonusXu > 0 && ` + ${formatXu(item.bonusXu)} thưởng`}
                    <br />
                    <strong>Tổng {formatXu(item.totalXu)}</strong>
                  </p>
                  <button
                    className="button"
                    disabled={Boolean(pending) || busy}
                    onClick={() => createOrder(item)}
                  >
                    Chọn gói này
                  </button>
                </article>
              ))}
            </div>
            {pending && (
              <p className="message message-error">
                Bạn đang có đơn nạp chờ duyệt. Hãy chờ admin xử lý hoặc hủy đơn đó.
              </p>
            )}
          </section>

          {pending && (
            <section className="panel">
              <h2>Hướng dẫn chuyển khoản <span className="badge badge-demo">DEMO</span></h2>
              <p>Không chuyển tiền thật — đây là bài lab.</p>
              <p>
                <strong>Ngân hàng:</strong> {bankDemo.bank}
                <br />
                <strong>Số tài khoản:</strong> {bankDemo.accountNumber}
                <br />
                <strong>Chủ tài khoản:</strong> {bankDemo.accountName}
                <br />
                <strong>Số tiền:</strong> {formatMoney(pending.amount)}
              </p>
              <p>
                <strong>Nội dung chuyển khoản:</strong>
                <br />
                <span className="account-code">{pending.transferContent}</span>
                <button className="button button-secondary" onClick={copyContent}>
                  {copied ? "Đã chép" : "Sao chép"}
                </button>
              </p>
              <p>Sau khi admin xác nhận, Xu sẽ được cộng vào tài khoản.</p>
              <button
                className="button button-danger"
                onClick={cancelOrder}
                disabled={busy}
              >
                Hủy đơn
              </button>
            </section>
          )}

          <section className="panel">
            <h2>Lịch sử đơn nạp</h2>
            {orders.length === 0 ? (
              <p>Chưa có đơn nạp nào.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Mã đơn</th>
                      <th>Gói</th>
                      <th className="number">Số tiền</th>
                      <th className="number">Xu</th>
                      <th>Trạng thái</th>
                      <th>Thời gian</th>
                      <th>Ghi chú</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => {
                      const badge = labels[order.status] || labels.Pending;
                      return (
                        <tr key={order.id}>
                          <td>{order.id}</td>
                          <td>{order.packageName}</td>
                          <td className="number">{formatMoney(order.amount)}</td>
                          <td className="number">{formatXu(order.xuReceived)}</td>
                          <td>
                            <span className={`badge ${badge.cls}`}>{badge.text}</span>
                          </td>
                          <td>{formatTime(order.createdAt)}</td>
                          <td>{order.note || "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}

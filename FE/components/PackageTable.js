"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { callApi } from "@/lib/api";
import { formatMoney, formatXu } from "@/lib/format";

export default function PackageTable() {
  const [packages, setPackages] = useState([]);
  const [status, setStatus] = useState("loading");

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const data = await callApi("/api/topup-packages");
      setPackages(data || []);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải bảng giá sau khi component mount
    load();
  }, [load]);

  if (status === "loading") return <p>Đang tải bảng giá…</p>;
  if (status === "error") {
    return (
      <div>
        <p className="message message-error">Chưa tải được bảng giá, hãy thử lại sau.</p>
        <button className="button button-secondary" onClick={load}>
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Gói</th>
              <th className="number">Giá</th>
              <th className="number">Xu</th>
              <th className="number">Thưởng</th>
              <th className="number">Tổng Xu</th>
            </tr>
          </thead>
          <tbody>
            {packages.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td className="number">{formatMoney(item.price)}</td>
                <td className="number">{formatXu(item.xu)}</td>
                <td className="number">
                  {item.bonusXu > 0 ? (
                    <strong className="bonus">+{formatXu(item.bonusXu)}</strong>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="number">{formatXu(item.totalXu)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="button-row">
        <Link href="/nap-tien" className="button">
          Nạp ngay
        </Link>
      </p>
      <p className="demo-note">Bản demo phục vụ học tập – không thu tiền thật.</p>
    </>
  );
}

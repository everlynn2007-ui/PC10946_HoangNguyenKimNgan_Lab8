"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { getRole, getToken, logout } from "@/lib/api";

export default function NavLinks() {
  const pathname = usePathname();
  const router = useRouter();
  const [token, setToken] = useState("");
  const [role, setRole] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- đọc localStorage sau khi điều hướng đổi
    setToken(getToken());
    setRole(getRole());
  }, [pathname]);

  return (
    <nav className="nav-links" aria-label="Điều hướng chính">
      <Link href="/#lop">Ba lớp</Link>
      <Link href="/nap-tien">Nạp tiền</Link>
      <Link href="/tai-khoan">Tài khoản</Link>
      {role === "Admin" && <Link href="/quan-tri">Quản trị</Link>}
      {token ? (
        <button
          className="link-button"
          type="button"
          onClick={() => {
            logout();
            router.push("/");
          }}
        >
          Đăng xuất
        </button>
      ) : (
        <Link href="/dang-nhap">Đăng nhập</Link>
      )}
    </nav>
  );
}

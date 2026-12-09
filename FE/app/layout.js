import { Barlow, Barlow_Condensed } from "next/font/google";
import Link from "next/link";
import NavLinks from "@/components/NavLinks";
import "./globals.css";

const barlow = Barlow({
  subsets: ["vietnamese"],
  weight: ["400", "600", "700"],
  variable: "--font-barlow",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["vietnamese"],
  weight: ["400", "600", "700"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

export const metadata = {
  title: "Pet Adventure: Thế Giới Thú Cưng",
  description:
    "Pet Adventure — game nhập vai thú cưng 2D top-down. Khám phá làng Greenleaf, thu thập và quản lý linh thú.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className={`${barlow.variable} ${barlowCondensed.variable}`}>
      <body>
        <header className="site-header">
          <div className="nav-inner">
            <Link href="/" className="brand">
              Pet <span>Adventure</span>
            </Link>
            <NavLinks />
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="footer-inner">
            <strong>Pet Adventure: Thế Giới Thú Cưng</strong>
            <div className="footer-links">
              <Link href="/dang-nhap">Đăng nhập</Link>
              <Link href="/tai-khoan">Tài khoản</Link>
              <Link href="/nap-tien">Nạp tiền</Link>
            </div>
            <Link href="/nguon-anh">Nguồn ảnh và giấy phép</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}

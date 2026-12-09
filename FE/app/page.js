import Image from "next/image";
import Link from "next/link";
import ClassStats from "@/components/ClassStats";
import PackageTable from "@/components/PackageTable";

export default function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="hero-media">
          <Image
            src="/images/anh-nen-rung-suong.jpg"
            alt="Khu rừng sương mù làm nền trang chủ Pet Adventure"
            fill
            preload
            sizes="100vw"
          />
        </div>
        <div className="hero-shade" />
        <div className="hero-content">
          <h1>Pet Adventure: Thế Giới Thú Cưng</h1>
          <p>
            Game nhập vai thú cưng 2D top-down. Chọn lớp, huấn luyện linh thú và
            cùng khám phá làng Greenleaf.
          </p>
          <div className="button-row">
            <Link href="/dang-nhap" className="button">
              Tạo tài khoản
            </Link>
            <Link href="#goi-nap" className="button button-secondary">
              Xem bảng giá
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">Thế giới game</h2>
          <p className="section-lead">
            Làng Greenleaf là điểm xuất phát. Trò chuyện với NPC và mang theo
            linh thú đồng hành.
          </p>
          <div className="grid grid-two">
            <div className="card">
              <div className="media-frame">
                <Image
                  src="/images/lang-greenleaf.jpg"
                  alt="Ngôi nhà bên thảm cỏ xanh của làng Greenleaf"
                  fill
                  sizes="(max-width: 960px) 100vw, 50vw"
                />
              </div>
              <h3>Làng Greenleaf</h3>
              <p>Nơi người chơi bắt đầu hành trình huấn luyện.</p>
            </div>
            <div className="card">
              <div className="media-frame">
                <Image
                  src="/images/lau-dai.jpg"
                  alt="Tranh phong cảnh lâu đài cổ tích"
                  fill
                  sizes="(max-width: 960px) 100vw, 50vw"
                />
              </div>
              <h3>Vùng đất phía xa</h3>
              <p>Những vùng đất mới chờ được khám phá.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt" id="lop">
        <div className="container">
          <h2 className="section-title">Ba lớp nhân vật</h2>
          <p className="section-lead">
            Chỉ số cấp 1 và mức tăng mỗi cấp lấy trực tiếp từ API.
          </p>
          <ClassStats />
        </div>
      </section>

      <section className="section" id="goi-nap">
        <div className="container">
          <h2 className="section-title">Bảng giá nạp Xu</h2>
          <p className="section-lead">
            Nạp tiền là giả lập để học tập. Admin sẽ duyệt đơn trước khi cộng Xu.
          </p>
          <PackageTable />
        </div>
      </section>

      <section className="section section-alt">
        <div className="container grid grid-two">
          <div>
            <h2 className="section-title">Ba bước vào game</h2>
            <ol className="steps">
              <li>Đăng ký tài khoản.</li>
              <li>Đăng nhập để nhận phiên chơi.</li>
              <li>Tạo nhân vật và bắt đầu huấn luyện.</li>
            </ol>
            <div className="button-row">
              <Link href="/dang-nhap" className="button">
                Tạo tài khoản
              </Link>
            </div>
          </div>
          <div className="card">
            <div className="media-frame">
              <Image
                src="/images/ba-buoc.jpg"
                alt="Đường mòn trong rừng dẫn vào game"
                fill
                sizes="(max-width: 960px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

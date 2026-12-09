const images = [
  {
    file: "anh-nen-rung-suong.jpg",
    title: "Misty Forest",
    author: "Steve Partridge",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    source:
      "https://commons.wikimedia.org/wiki/File:Misty_Forest._-_geograph.org.uk_-_300189.jpg",
  },
  {
    file: "lang-greenleaf.jpg",
    title: "Cottages on the Village Green",
    author: "Simon Carey",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    source:
      "https://commons.wikimedia.org/wiki/File:Cottages_on_the_Village_Green_-_geograph.org.uk_-_778735.jpg",
  },
  {
    file: "lau-dai.jpg",
    title: "Fantasy landscape with Zuylen castle",
    author: "Cornelis Snellinck",
    license: "Public domain",
    licenseUrl: "",
    source:
      "https://commons.wikimedia.org/wiki/File:Cornelis_Snellinck_-_Fantasy_landscape_with_Zuylen_castle_and_city_profile_of_Rotterdam.jpg",
  },
  {
    file: "firefox.jpg",
    title: "Red Fox (Vulpes vulpes) (4)",
    author: "Ken Billington",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    source:
      "https://commons.wikimedia.org/wiki/File:Red_Fox_(Vulpes_vulpes)_(4).jpg",
  },
  {
    file: "aqua.jpg",
    title: "Cat fountain",
    author: "April Killingsworth",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    source: "https://commons.wikimedia.org/wiki/File:Cat_fountain.jpg",
  },
  {
    file: "leafy.jpg",
    title: "Lizard on leaf",
    author: "Moise Nicu",
    license: "CC BY 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
    source: "https://commons.wikimedia.org/wiki/File:Lizard_on_leaf.jpg",
  },
  {
    file: "chi-so.jpg",
    title: "Knight armor",
    author: "Dmitry Kalinin",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    source:
      "https://commons.wikimedia.org/wiki/File:Knight_armor_(37135188230).jpg",
  },
  {
    file: "ba-buoc.jpg",
    title: "Forest path, Haye Park",
    author: "Richard Webb",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    source:
      "https://commons.wikimedia.org/wiki/File:Forest_path,_Haye_Park._-_geograph.org.uk_-_42941.jpg",
  },
];

export const metadata = {
  title: "Nguồn ảnh — Pet Adventure",
  description: "Tác giả, giấy phép và link gốc của các ảnh dùng trên web Pet Adventure.",
};

export default function NguonAnhPage() {
  return (
    <main className="container section">
      <h1 className="section-title">Nguồn ảnh và giấy phép</h1>
      <p className="section-lead">
        Ảnh dùng trên web Pet Adventure đều lấy từ Wikimedia Commons theo giấy
        phép cho phép dùng lại. Không dùng ảnh chụp từ game thương mại hay từ
        tài liệu hướng dẫn. Ảnh CC BY và CC BY-SA đều ghi rõ tác giả.
      </p>
      <div className="table-wrap">
        <table className="source-table">
          <thead>
            <tr>
              <th>Tên file</th>
              <th>Tên ảnh</th>
              <th>Tác giả</th>
              <th>Giấy phép</th>
              <th>Trang gốc</th>
            </tr>
          </thead>
          <tbody>
            {images.map((image) => (
              <tr key={image.file}>
                <td>{image.file}</td>
                <td>{image.title}</td>
                <td>{image.author}</td>
                <td>
                  {image.licenseUrl ? (
                    <a href={image.licenseUrl} target="_blank" rel="noreferrer">
                      {image.license}
                    </a>
                  ) : (
                    image.license
                  )}
                </td>
                <td>
                  <a href={image.source} target="_blank" rel="noreferrer">
                    Xem trên Wikimedia Commons
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

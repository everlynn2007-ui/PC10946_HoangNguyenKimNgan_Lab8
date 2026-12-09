# Bằng chứng chấm Lab 8 – Front-End

Chạy trong `FE/`, backend ở `http://localhost:5080`. Output dán nguyên văn.

## 1. `lib/api.js` (role, 403), `lib/format.js`, thanh điều hướng theo vai trò (1,0)

Chỉ `lib/api.js` gọi `fetch`. Kiểm bằng cách quét toàn bộ mã nguồn:

```
PS> Select-String -Path (Get-ChildItem -Recurse -Include *.js,*.jsx -File |
      Where-Object { $_.FullName -notmatch 'node_modules' }).FullName -Pattern '\bfetch\('
D:\Unity\Pet Adventure\_NopBai\Lab8\FE\lib\api.js
```

Nội dung `lib/api.js`:

```
3:  const ROLE_KEY = "role";
5:  export function getToken()
13: export function getRole()
17: export function saveLogin(token, username, role)
23: export function logout()
41: export async function callApi(path, method = "GET", body)
45:   headers.Authorization = `Bearer ${token}`;
85:   if (response.status === 403) {
86:     throw withStatus(403, "Bạn không có quyền thực hiện thao tác này.");
```

`lib/format.js`:

```
14: export function formatMoney(value)
18: export function formatXu(value)
22: export function formatTime(value)
```

Điều hướng theo vai trò, `components/NavLinks.js`:

```
25: {role === "Admin" && <Link href="/quan-tri">Quản trị</Link>}
```

Sau khi đăng nhập, role quyết định trang đích, `app/dang-nhap/page.js`:

```
27: saveLogin(result.token, result.username, result.role);
28: router.push(result.role === "Admin" ? "/quan-tri" : "/tai-khoan");
```

## 2. Trang chủ: chỉ số lớp, bảng giá từ API, vẫn hiển thị khi BE tắt (1,5)

```
components/ClassStats.js:26:   const data = await callApi("/api/classes");
components/PackageTable.js:15: const data = await callApi("/api/topup-packages");
app/page.js:79:                <ClassStats />
app/page.js:89:                <PackageTable />
```

Khi tắt backend (`Stop-Process` tiến trình cổng 5080, `GET /api/classes` không trả lời),
tải lại `/`: hero và khu "Thế giới game" vẫn hiện; hai khu dữ liệu báo lỗi kèm nút Thử lại
(đúng TC-B02):

```
Chưa tải được chỉ số lớp, hãy thử lại sau.   [Thử lại]
Chưa tải được bảng giá, hãy thử lại sau.     [Thử lại]
```

Ảnh: `Docs/ASM1/TC-B02.png` (chụp lúc backend đã tắt).

Responsive: ảnh `TC-B01.png` … `TC-B07.png` chụp khổ 375×812; nhóm còn lại
chụp khổ desktop.

## 3. Đăng nhập / đăng ký có role và mã tài khoản (1,0)

```
app/dang-nhap/page.js:27:  saveLogin(result.token, result.username, result.role);
app/dang-nhap/page.js:47:  const created = await callApi("/api/auth/register", "POST", {...});
app/dang-nhap/page.js:53:  `Đã tạo tài khoản ${username} - mã tài khoản ${created.accountCode}. Hãy đăng nhập ở form bên cạnh`
```

Sai mật khẩu hiển thị lỗi từ API (ảnh `TC-B06.png`: "Mật khẩu hiện tại không đúng"),
trùng tên đăng nhập hiển thị 409 từ backend.

## 4. Trang tài khoản (2,0)

```
app/tai-khoan/page.js:42:  callApi("/api/accounts/me"),
app/tai-khoan/page.js:43:  callApi("/api/characters"),
app/tai-khoan/page.js:44:  callApi("/api/classes"),
app/tai-khoan/page.js:67:  async function copyCode()
app/tai-khoan/page.js:82:  const created = await callApi("/api/characters", "POST", {...});
app/tai-khoan/page.js:99:  await callApi(`/api/characters/${pet.id}`, "DELETE");
app/tai-khoan/page.js:115: await callApi("/api/accounts/me/password", "PUT", {...});
app/tai-khoan/page.js:171: <strong>Số dư:</strong> {formatXu(me.balance)}
```

Ảnh `TC-B05.png`: mã tài khoản `GA94WEYV`, nút "Đã chép" sau khi bấm sao chép,
số dư hiển thị "0 Xu".

## 5. Trang nạp tiền (2,0)

```
app/nap-tien/page.js:44:  callApi("/api/accounts/me"),
app/nap-tien/page.js:45:  callApi("/api/topup-packages"),
app/nap-tien/page.js:46:  callApi("/api/topups"),
app/nap-tien/page.js:68:  const pending = orders.find((order) => order.status === "Pending");
app/nap-tien/page.js:81:  await callApi("/api/topups", "POST", { packageId: item.id });
app/nap-tien/page.js:96:  await callApi(`/api/topups/${pending.id}/cancel`, "PUT");
app/nap-tien/page.js:180: <h2>Hướng dẫn chuyển khoản <span className="badge badge-demo">DEMO</span></h2>
app/nap-tien/page.js:230: const badge = labels[order.status] || labels.Pending;
```

Thông tin chuyển khoản chỉ nằm trong `lib/bank-demo.js` và mang nhãn DEMO:

```
export const bankDemo = {
  bank: "DEMO BANK",
  accountNumber: "0000 1111 2222",
  accountName: "GAME DEMO",
};
```

## 6. Trang quản trị (2,0)

```
app/quan-tri/page.js:41:  if (error.status === 403) {
app/quan-tri/page.js:53:  const data = await callApi(`/api/admin/topups${query}`);
app/quan-tri/page.js:62:  setAccounts((await callApi("/api/admin/accounts")) || []);
app/quan-tri/page.js:70:  setCharacters((await callApi("/api/admin/characters")) || []);
app/quan-tri/page.js:96:  await callApi(`/api/admin/topups/${order.id}/approve`, "PUT");
app/quan-tri/page.js:113: await callApi(`/api/admin/topups/${order.id}/reject`, "PUT", {...});
app/quan-tri/page.js:131: await callApi(`/api/admin/characters/${character.id}`, "DELETE");
```

## 7. lint 0 lỗi, build thành công (0,5)

```
PS> npm.cmd test
ℹ tests 10
ℹ pass 10
ℹ fail 0

PS> npm.cmd run lint
(no output)
exit=0

PS> npm.cmd run build
✓ Generating static pages using 10 workers (9/9)
Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /dang-nhap
├ ○ /nap-tien
├ ○ /nguon-anh
├ ○ /quan-tri
└ ○ /tai-khoan
buildExit=0
```

## 8. Ảnh TC-B01 … TC-B17

`Docs/ASM1/` có 17 ảnh `TC-B01.png` … `TC-B17.png`.

## Lệnh tái lập

```powershell
cd "D:\Unity\Pet Adventure\FE"
npm install
npm.cmd run dev     # http://localhost:3000
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

`FE/.env.local` (không nộp kèm) cần:
`NEXT_PUBLIC_API_URL=http://localhost:5080`

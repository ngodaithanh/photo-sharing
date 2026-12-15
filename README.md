# Photo Sharing trên GitHub Codespaces

Dự án dùng React ở `frontend/` và Express, Mongoose ở `lab2/`. Cùng một mã nguồn có hai chế độ. Chạy Lab 2 trước, rồi chuyển sang Final Project. Mỗi chế độ mặc định dùng một database riêng trên cùng cluster Atlas.

## 1. Đưa mã nguồn lên GitHub

1. Giải nén file ZIP. Thư mục gốc là `photo-app` và bên trong có `frontend/`, `lab2/`, `.devcontainer/`.
2. Trên GitHub, tạo repository **Private**, ví dụ `photo-sharing`. Khi dùng các lệnh bên dưới, tạo repository trống.
3. Mở terminal hoặc Git Bash **trong thư mục `photo-app`**. Cách này đưa cả file cấu hình ẩn như `.devcontainer/devcontainer.json` lên GitHub.

```bash
git init -b main
git add .
git commit -m "Implement Photo Sharing Lab 2 and Final Project"
git remote add origin https://github.com/TEN_GITHUB/photo-sharing.git
git push -u origin main
```

4. Mở repository trên GitHub → **Code → Codespaces → Create codespace on main**. Trong Codespaces, chọn **Terminal → New Terminal**.

Tài liệu: [Tạo Codespace cho repository](https://docs.github.com/en/codespaces/developing-in-a-codespace/creating-a-codespace-for-a-repository) · [Chuyển tiếp cổng](https://docs.github.com/en/codespaces/developing-in-a-codespace/forwarding-ports-in-your-codespace).

## 2. Cấu hình MongoDB Atlas

1. Tạo project và cluster trên [MongoDB Atlas](https://cloud.mongodb.com/).
2. Trong **Database & Network Access**, tạo **database user** và cấp quyền `readWrite` cho `photo_lab2` và `photo_final`.
3. Trong **terminal Codespaces**, xem IP đi ra bằng `curl -4 -fsS https://api.ipify.org; echo`. Thêm IP đó dạng `x.x.x.x/32` vào **IP Access List**. Nếu Codespace đổi IP, cập nhật lại mục này.
4. Trong Atlas, vào **Connect → Drivers → Node.js**, sao chép URI và điền tên, mật khẩu database user. Mã hóa URL các ký tự đặc biệt trong mật khẩu, ví dụ `@` thành `%40`.
5. Trong terminal Codespaces, chạy:

```bash
cp lab2/.env.example lab2/.env
```

6. Mở `lab2/.env` trong Explorer, điền `DB_URL`. Giữ `APP_STAGE=lab2`. File này nằm trong `.gitignore`. Có thể cấu hình `DB_URL` và `SESSION_SECRET` qua [Codespaces secrets](https://github.com/settings/codespaces) nếu muốn dùng lại khi tạo Codespace mới.

Tài liệu: [Kết nối Atlas](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/) · [IP Access List](https://www.mongodb.com/docs/atlas/security/ip-access-list/).

## 3. Cài, nạp dữ liệu và chạy Lab 2

Chạy từ thư mục gốc repository:

```bash
npm --prefix frontend ci
npm --prefix lab2 ci
npm --prefix frontend run build
npm --prefix lab2 run seed
npm --prefix lab2 start
```

Trong **Ports**, tìm cổng **8081**, giữ **Private**, bấm **Open in Browser**. Nếu cổng chưa tự xuất hiện, bấm **Forward a Port** và nhập `8081`. Express phục vụ cả React, API và ảnh qua cùng cổng nên trình duyệt dùng cùng một địa chỉ cho mọi request. Sau khi sửa mã React, chạy lại lệnh build trong terminal thứ hai.

### Lab 2 cần làm gì?

| Yêu cầu | File và luồng xử lý |
|---|---|
| Danh sách user | `lab2/routes/UserRouter.js` dùng projection cho đúng ba trường `_id, first_name, last_name`. |
| Chi tiết user | Cùng router lấy đúng các trường hồ sơ. ID sai định dạng và ObjectId không tồn tại đều trả 400. |
| Ảnh và bình luận | `lab2/routes/PhotoRouter.js` lấy ảnh theo chủ sở hữu, gom ID tác giả rồi truy vấn user một lần để gắn `user` vào mỗi bình luận. |
| Fetch từ React | `frontend/src/lib/fetchModelData.js` và `useModel.js` gọi API, xử lý trạng thái lỗi và hủy request khi đổi màn hình. Ba component `UserList`, `UserDetail`, `UserPhotos` dùng dữ liệu trả về. |
| Extra Credit | `GET /user/counts` đếm ảnh theo chủ ảnh và bình luận theo tác giả. Bấm số đỏ để mở `UserComments`; bấm dòng bình luận hoặc thumbnail để cuộn tới ảnh tương ứng và hiện toàn bộ bình luận của ảnh. |

Trong Lab 2, schema User giữ các trường mẫu. Seeder sửa trường `first` thành `first_name` và ánh xạ ID mẫu của chủ ảnh, tác giả bình luận sang ObjectId mới.

Mở terminal thứ hai để kiểm tra, trong khi server vẫn chạy:

```bash
BASE=http://localhost:8081
curl -sS "$BASE/user/list"
USER_ID=$(curl -fsS "$BASE/user/list" | node -pe 'JSON.parse(require("fs").readFileSync(0))[0]._id')
curl -i "$BASE/user/$USER_ID"
curl -i "$BASE/photosOfUser/$USER_ID"
curl -i "$BASE/user/invalid-id"
curl -i "$BASE/photosOfUser/000000000000000000000000"
curl -i "$BASE/user/counts"
```

Ba request đọc đầu tiên trả 200, hai ID sai trả 400 và API đếm trả 200. React gọi cùng các endpoint qua tiền tố `/api`.

## 4. Chuyển sang Final Project

1. Dừng server bằng **Ctrl+C**.
2. Tạo secret bằng `openssl rand -hex 32`. Trong `lab2/.env`, đổi `APP_STAGE=final` và điền kết quả vào `SESSION_SECRET`. Giữ `DB_NAME` mặc định bằng cách để dòng đó ở dạng comment. Có thể đặt `DEMO_PASSWORD` riêng trước khi seed.
3. Chạy:

```bash
npm --prefix lab2 run seed
npm --prefix lab2 start
```

4. Mở lại cổng 8081. Thanh trên hiện **Please Login** và màn hình có form đăng nhập, đăng ký. Tài khoản mẫu là `ian`, `ellen`, `peregrin`, `rey`, `april`, `john`, dùng mật khẩu `PhotoDemo2026!` nếu bạn giữ mặc định.
5. Sau khi đăng nhập, mở ảnh bất kỳ để thêm bình luận. Thử **Add Photo** với JPEG, PNG hoặc WebP tối đa 10 MB. App mở ảnh vừa thêm trong trang ảnh của bạn. Thử **Logout** rồi dán lại URL ảnh để kiểm tra chuyển hướng về đăng nhập.
6. Trong form **Register Me**, thử hai mật khẩu khác nhau, thử tên đăng nhập trùng, rồi tạo một tài khoản mới và đăng nhập bằng tài khoản đó.

| API Final Project | Hành vi |
|---|---|
| `POST /admin/login` | Kiểm tra `login_name` và `password`, lưu phiên, trả `_id, first_name, last_name`. Sai thông tin trả 400. |
| `POST /admin/logout` | Hủy phiên, trả 204. Gọi khi đã đăng xuất trả 400. |
| `POST /user` | Cho phép đăng ký trước đăng nhập. Thiếu trường bắt buộc hoặc trùng tên trả 400. Thành công trả 201 kèm `login_name`. |
| `POST /commentsOfPhoto/:photo_id` | Lấy tác giả từ phiên, gán thời gian tạo, lưu bằng `$push`. Bình luận trống hoặc ID ảnh không hợp lệ trả 400. |
| `POST /photos/new` | Nhận file multipart hoặc bytes ảnh. Đặt tên UUID, lưu vào `lab2/images/` và tạo Photo. Thiếu file trả 400. |
| API đọc và API ghi ảnh/bình luận | Yêu cầu có phiên, thiếu phiên trả 401. Giao diện React và form đăng ký vẫn tải được trước khi đăng nhập. |

User schema chỉ thêm `login_name` và `password` trong Final Project. Mật khẩu lưu dưới dạng hash scrypt có salt. Phiên Express dùng bộ nhớ của tiến trình phục vụ demo, vì vậy khởi động lại server sẽ yêu cầu đăng nhập lại. Ảnh tải lên nằm trong Codespace đang chạy. Giữ cổng demo ở chế độ Private. Có thể đặt `SECURE_COOKIE=true` khi chạy qua URL HTTPS của Codespaces; hãy chạy smoke test HTTP localhost với `SECURE_COOKIE=false`.

### Kiểm tra API Final Project bằng terminal

```bash
BASE=http://localhost:8081
curl -i "$BASE/user/list"
JAR=$(mktemp)
LOGIN=$(curl -fsS -c "$JAR" -H 'Content-Type: application/json' \
  -d '{"login_name":"rey","password":"PhotoDemo2026!"}' "$BASE/admin/login")
printf '%s\n' "$LOGIN"
USER_ID=$(printf '%s' "$LOGIN" | node -pe 'JSON.parse(require("fs").readFileSync(0))._id')
curl -i -b "$JAR" -X POST "$BASE/photos/new"
curl -fsS -b "$JAR" "$BASE/photosOfUser/$USER_ID"
curl -i -b "$JAR" -F 'photo=@lab2/images/kenobi1.jpg' "$BASE/photos/new"
curl -i -b "$JAR" -X POST "$BASE/admin/logout"
curl -i -b "$JAR" "$BASE/user/list"
rm -f "$JAR"
```

Kết quả lần lượt gồm 401 khi chưa đăng nhập, 200 khi login đúng, 400 khi upload thiếu file, 200 khi lấy danh sách ảnh, 201 khi upload thành công, 204 khi logout và 401 với phiên cũ. Lệnh upload tạo một ảnh demo mới mỗi lần chạy.

## 5. Xử lý lỗi thường gặp

| Hiện tượng | Cách kiểm tra |
|---|---|
| Server báo thiếu `DB_URL` | Mở `lab2/.env` và kiểm tra tên biến. |
| Atlas báo timeout | Kiểm tra IP của Codespace trong IP Access List và đợi thay đổi có hiệu lực. |
| Atlas báo authentication failed | Kiểm tra database user, mật khẩu URI và ký tự cần mã hóa. |
| Server báo thiếu build | Chạy `npm --prefix frontend run build` và mở lại cổng 8081. |
| Frontend Final không có dữ liệu mẫu | Kiểm tra `APP_STAGE=final` và đã chạy seed ở chế độ này. |
| Seeder báo database đã có dữ liệu | Giữ nguyên nếu đã nạp đúng. Chỉ chạy `npm --prefix lab2 run seed -- --reset` khi chủ động muốn xóa dữ liệu và nạp lại database đang chọn. |

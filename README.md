# NHỊP · Phòng tập cá nhân

Web app tiếng Việt để lên lộ trình gym, xem kỹ thuật bằng mô phỏng 3D và theo dõi tiến độ.

## Chạy trên máy

Node.js 22.12 trở lên được khuyến nghị.

```sh
npm ci
npm run dev
```

Mở địa chỉ Vite in trong terminal. Chạy `npm test` để kiểm tra cách sinh lộ trình, chuyển bài và tính streak. Chạy `npm run build` để tạo bản tĩnh trong `dist/`.

## Tính năng

- Điều chỉnh lộ trình theo mục tiêu, kinh nghiệm, dụng cụ, thời lượng và số buổi mỗi tuần.
- Xem 55 bài tập thuộc 7 nhóm cơ với nhân vật 3D có khung xương bằng Three.js. Kéo để xoay, đổi góc, phát chậm hoặc tua tới từng mốc của động tác. Ảnh WebP dự phòng được kết xuất từ cùng mô hình. Xem [nguồn và cách xuất GLB](tools/avatar/README.md).
- Tìm theo tên tiếng Việt hoặc tiếng Anh và lọc theo nhóm cơ và dụng cụ, gồm máy tập và máy cáp. Mỗi bài có hướng dẫn và liên kết nguồn kỹ thuật.
- Chọn từ buổi gợi ý hoặc tự xếp danh sách hôm nay. Thêm, bỏ, đổi thứ tự và chỉnh hiệp, lần hoặc thời gian giữ.
- Ghi từng hiệp, bấm giờ cho bài giữ tư thế và đếm ngược thời gian nghỉ. Có thể rời rồi mở lại buổi đang tập.
- Xem lịch sử, tiến độ theo tuần và chuỗi ngày tập. Một ngày được tính sau khi lưu ít nhất một buổi hoàn tất. Ngày được xác định theo múi giờ của thiết bị.

Lộ trình, danh sách hôm nay, buổi đang tập và lịch sử lưu bằng `localStorage` trên từng trình duyệt. Bản hiện tại dùng mô hình minh họa động tác và không có tài khoản hay đồng bộ qua thiết bị.

## Thiết kế

Bố cục tập trung vào trình mô phỏng và kỹ thuật, với lịch tập và tiến độ bên cạnh. Quy tắc phân cấp, màu, tương tác và kiểm tra ở nhiều chiều rộng tham khảo [Impeccable](https://impeccable.style/) và [TasteSkill](https://www.tasteskill.dev/). Xem [DESIGN.md](DESIGN.md) để biết quy ước giao diện.

## Nhật ký và sao lưu

- Khi tập, ghi số lần thực tế (mỗi bên với bài một bên) và mức tạ tùy chọn. Mức tạ là số bạn tự quy ước theo dụng cụ; giữ cách nhập nhất quán để so sánh. Có thể hoàn tác hiệp cuối trước khi lưu buổi.
- Mở **Tiến độ → Chi tiết từng hiệp** để xem lại. Lịch sử cũ chưa ghi chi tiết vẫn hiển thị số hiệp.
- Trong **Tiến độ → Sao lưu dữ liệu**, xuất JSON ở địa chỉ web cũ và nhập trên địa chỉ mới. Tệp được kiểm tra trước khi xác nhận. Web gộp buổi theo ID, ưu tiên bản hiện có khi trùng, giữ buổi đang tập và danh sách hôm nay nếu đã có trên máy này. Thiết lập lộ trình trong tệp thay thiết lập cũ. Không có đồng bộ tự động.
- Khi mất WebGL, ảnh WebP và hướng dẫn vẫn hiển thị. Mô hình 3D được tải riêng khi dùng màn hình minh họa.

### Kiểm tra trước khi triển khai

`npm ci`, `npm test`, `npm run build`. Mở bản build tĩnh ở `dist/` qua HTTP. Test tự động kiểm tra thư viện, tệp GLB, lịch tập, dữ liệu cũ, xác thực số lần/tạ, đồng hồ, hoàn tác và gộp bản sao. Khi kiểm tra trên trình duyệt: mở buổi tập, nhập dữ liệu, tải lại, hoàn tác, hoàn tất và mở chi tiết, sau đó xuất/nhập bản sao hai lần để kiểm tra không nhân đôi. Với thiết bị hỗ trợ WebGL, kiểm tra thêm phát/tạm dừng, đổi góc và tua mô phỏng.

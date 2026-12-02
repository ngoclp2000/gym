# Thiết kế NHỊP

## Màn hình tập

Màn hình chính gồm điều hướng, buổi tập, tiến độ tuần và danh sách động tác. Trình mô phỏng dùng nền nâu đậm, ánh sáng ấm và nhân vật mặc áo tập sáng để dễ nhìn tư thế. Các đường ngắm mảnh giúp xác định vùng có thể kéo để xoay. Mô hình đứng yên khi mở trang và bắt đầu chuyển động khi người tập bấm phát. Thanh tua cho phép dừng tại từng vị trí của một động tác. Mô phỏng plank chỉ cần các nút đổi góc.

## Chữ và màu

Be Vietnam Pro dùng cho giao diện. Barlow Condensed 700 dùng cho tên động tác trong mô phỏng và số tiến độ. Cả hai được lưu cùng app với bộ ký tự tiếng Việt. Nền chính dùng `#f6f3ed`, bề mặt sáng dùng `#fdfbf6`, chữ chính dùng `#251c19`. Cam `#ef5734` dành cho hành động chính trên nền tối. Nâu đỏ `#a13722` dành cho biểu tượng và điều khiển trên nền sáng.

## Thao tác

Ở màn hình lớn, thanh điều hướng nằm bên trái và các mốc tiến độ nằm bên cạnh bài tập. Dưới 570 px, điều hướng chuyển xuống đáy và mô hình nằm phía trên tên bài. Dùng nút đổi góc hoặc đặt lại để thao tác với mô hình bằng bàn phím. Ảnh tư thế trong `public/posters/` do app tự kết xuất từ mô hình Three.js.

## Thư viện và buổi hôm nay

Bộ lọc cho biết số kết quả theo nhóm cơ. Thẻ dùng ảnh kết xuất từ mô phỏng để nhận ra động tác. Tên bài mở hướng dẫn, còn nút dấu cộng thêm vào hôm nay. Bảng chọn đặt cạnh danh mục ở màn hình rộng và đặt trước bộ lọc trên điện thoại, nơi người tập có thể chỉnh số hiệp hoặc thứ tự mà không rời màn hình.

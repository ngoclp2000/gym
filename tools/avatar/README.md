# Nhân vật mô phỏng NHỊP

`public/models/trainer.glb` chứa một nhân vật có khung xương và 55 clip theo mã bài tập trong `src/exercises.js`. Hình thể, da, mắt và các bộ phận gốc dùng dữ liệu MakeHuman CC0. Áo, quần, giày và bộ giải động tác đến từ Ara 3D Gen. Mã của Ara có giấy phép MIT, đính kèm trong [ARA-LICENSE.txt](ARA-LICENSE.txt). Các clip gốc và biến thể dùng cùng bộ giải động học Ara. Các chuyển động bổ sung nằm trong `extra-clips.mjs` và `machine-clips.mjs`. Khung máy, tay nắm, dây cáp và đệm lăn được dựng trong `src/machines.js` và cập nhật theo vị trí khớp của nhân vật. Các clip trong GLB này được tạo bằng keyframe và động học nghịch. [Ara 3D Gen](https://github.com/olatunde85/3d-gen), [MakeHuman Community](https://static.makehumancommunity.org/makehuman/faq/can_i_sell_models_created_with_makehuman.html).

Chạy `generate.mjs` từ thư mục gốc của Ara ở commit `7c9659bab056642ccb79c5bdf5be09067ecb4803`, sau khi cài dependency của Ara. Dùng [gói dữ liệu Ara tương ứng](https://github.com/olatunde85/3d-gen/releases/download/cli-data/ara3d-data-6c7a972d46ba.zip) đã giải nén.

```sh
./node_modules/.bin/tsx /path/to/gym/tools/avatar/generate.mjs /path/to/ara-assets /path/to/trainer-original.glb
npx @gltf-transform/cli optimize /path/to/trainer-original.glb /path/to/gym/public/models/trainer.glb --compress meshopt --texture-compress webp --texture-size 1024 --simplify false
```

Mốc khung hình và góc nhìn mặc định nằm trong `src/scene.js`. Tạ được gắn theo vị trí bàn tay từ khung xương. Ảnh dự phòng là kết xuất tĩnh từ cùng cảnh Three.js với góc và mốc khung hình mặc định. Khi xuất GLB mới, cần kết xuất lại các ảnh WebP tương ứng.

Các mốc tư thế được đối chiếu trực quan với hướng dẫn kỹ thuật. [Goblet squat của ACE](https://www.acefitness.org/resources/everyone/exercise-library/362/goblet-squat/), [chống đẩy gối của ACE](https://www.acefitness.org/resources/everyone/exercise-library/13/bent-knee-push-up/), [chùng chân lùi của ACE](https://www.acefitness.org/resources/everyone/exercise-library/319/reverse-lunge/), [nâng hông của ACE](https://www.acefitness.org/resources/everyone/exercise-library/49/glute-bridge/), [dumbbell RDL của NASM](https://www.nasm.org/resource-center/exercise-library/dumbbell-romanian-deadlift).

Tài liệu cho từng bài được gắn trong `src/exercises.js`. Với biến thể tại sàn hoặc không cần dụng cụ hỗ trợ, app ghi rõ khi liên kết là kỹ thuật liên quan.

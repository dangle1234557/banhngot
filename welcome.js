// ========================
// KIỂM TRA ĐĂNG NHẬP
// ========================
const token = localStorage.getItem("token");
if (!token) {
  alert("Bạn chưa đăng nhập! Vui lòng đăng nhập lại.");
  window.location.href = "index.html";
}

// ========================
// TẠO GIAO DIỆN FORM “TẠO BÁNH MỚI”
// ========================

// 1. Chọn phần tử menu POST /api/cakes
const createCakeItem = document.querySelector(".api-item.post");

// 2. Thêm khối form vào dưới mục này khi click
createCakeItem.addEventListener("click", () => {
  // Nếu form đã tồn tại thì không tạo lại
  if (document.querySelector(".create-form")) return;

  const formDiv = document.createElement("div");
  formDiv.classList.add("create-form");

  formDiv.innerHTML = `
    <h3>🍰 Tạo bánh mới</h3>
    <form id="createCakeForm">
      <label>Tên bánh:</label>
      <input type="text" id="cakeName" required placeholder="Nhập tên bánh" />

      <label>Mô tả:</label>
      <textarea id="cakeDesc" required placeholder="Mô tả ngắn..."></textarea>

      <label>Giá:</label>
      <input type="number" id="cakePrice" required placeholder="Nhập giá (VNĐ)" />

      <label>Loại bánh:</label>
      <input type="text" id="cakeCategory" placeholder="Nhập loại bánh (tùy chọn)" />

      <button type="submit">Tạo bánh</button>
    </form>
    <p id="createMessage"></p>
  `;

  createCakeItem.insertAdjacentElement("afterend", formDiv);

  // Gắn sự kiện gửi form
  const form = document.getElementById("createCakeForm");
  const message = document.getElementById("createMessage");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Lấy dữ liệu
    const cakeData = {
      name: document.getElementById("cakeName").value.trim(),
      description: document.getElementById("cakeDesc").value.trim(),
      price: Number(document.getElementById("cakePrice").value),
      category: document.getElementById("cakeCategory").value.trim(),
    };

    // Kiểm tra dữ liệu
    if (!cakeData.name || !cakeData.description || !cakeData.price) {
      message.style.color = "red";
      message.textContent = "Vui lòng nhập đầy đủ thông tin!";
      return;
    }

    // Hiển thị đang xử lý
    message.style.color = "#333";
    message.textContent = "Đang tạo bánh...";

    try {
      // Gửi yêu cầu POST
      const response = await fetch("https://banhngot.fitlhu.com/api/cakes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(cakeData),
      });

      const result = await response.json();
      console.log("Kết quả API:", result);

      // Kiểm tra phản hồi
      if (response.ok && result.success) {
        message.style.color = "green";
        message.textContent = "🎉 Tạo bánh thành công!";
        form.reset();
      } else {
        message.style.color = "red";
        message.textContent = result.message || "Tạo bánh thất bại!";
      }
    } catch (error) {
      console.error("Lỗi:", error);
      message.style.color = "red";
      message.textContent = "Không thể kết nối đến máy chủ!";
    }
  });
});
// ========================
// LẤY DANH SÁCH TẤT CẢ BÁNH
// ========================

// 1. Chọn phần tử menu GET /api/cakes
const getAllCakesItem = document.querySelectorAll(".api-item.get")[0]; // phần GET đầu tiên

// 2. Khi click vào mục này → gọi API hiển thị danh sách
getAllCakesItem.addEventListener("click", async () => {
  // Nếu danh sách đã tồn tại thì không tạo lại
  if (document.querySelector(".cake-list")) return;

  const listDiv = document.createElement("div");
  listDiv.classList.add("cake-list");
  listDiv.innerHTML = `
    <h3>📋 Danh sách tất cả bánh</h3>
    <p id="cakeListMessage">Đang tải dữ liệu...</p>
    <div id="cakeContainer"></div>
  `;
  getAllCakesItem.insertAdjacentElement("afterend", listDiv);

  const message = document.getElementById("cakeListMessage");
  const container = document.getElementById("cakeContainer");

  try {
    // Gọi API
    const response = await fetch("https://banhngot.fitlhu.com/api/cakes", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
    });

    const result = await response.json();
    console.log("Danh sách bánh:", result);

    // Xử lý dữ liệu
    if (response.ok && Array.isArray(result.data) && result.data.length > 0) {
      message.textContent = `Tổng số bánh: ${result.data.length}`;
      message.style.color = "#333";

      // Hiển thị từng bánh
      result.data.forEach((cake) => {
        const item = document.createElement("div");
        item.classList.add("cake-item");
        item.innerHTML = `
          <h4>${cake.name}</h4>
          <p><strong>Mô tả:</strong> ${cake.description || "Không có mô tả"}</p>
          <p><strong>Giá:</strong> ${cake.price ? cake.price.toLocaleString("vi-VN") + "₫" : "Chưa có giá"}</p>
          <p><strong>Loại:</strong> ${cake.category || "Không xác định"}</p>
          <hr/>
        `;
        container.appendChild(item);
      });
    } else {
      message.style.color = "red";
      message.textContent = "Không có dữ liệu bánh hoặc lỗi phản hồi!";
    }
  } catch (error) {
    console.error("Lỗi:", error);
    message.style.color = "red";
    message.textContent = "Không thể kết nối đến máy chủ!";
  }
});
// ========================
// LẤY DANH SÁCH BÁNH CỦA USER HIỆN TẠI
// ========================

// 1. Xác định phần tử menu GET /api/cakes/my
const getMyCakesItem = document.querySelectorAll(".api-item.get")[1]; // phần GET thứ 2 trong danh sách

// 2. Thêm sự kiện click
getMyCakesItem.addEventListener("click", async () => {
  // Nếu danh sách đã tồn tại thì không tạo lại
  if (document.querySelector(".my-cake-list")) return;

  // Tạo khối hiển thị danh sách
  const listDiv = document.createElement("div");
  listDiv.classList.add("my-cake-list");
  listDiv.innerHTML = `
    <h3>🧁 Danh sách bánh của bạn</h3>
    <p id="myCakeMessage">Đang tải dữ liệu...</p>
    <div id="myCakeContainer"></div>
  `;
  getMyCakesItem.insertAdjacentElement("afterend", listDiv);

  const message = document.getElementById("myCakeMessage");
  const container = document.getElementById("myCakeContainer");

  try {
    // Gọi API (yêu cầu đăng nhập)
    const response = await fetch("https://banhngot.fitlhu.com/api/cakes/my", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
    });

    const result = await response.json();
    console.log("Bánh của user:", result);

    // Kiểm tra phản hồi
    if (response.ok && Array.isArray(result.data) && result.data.length > 0) {
      message.textContent = `Bạn có tổng cộng ${result.data.length} bánh.`;
      message.style.color = "#333";

      // Hiển thị từng bánh
      result.data.forEach((cake) => {
        const item = document.createElement("div");
        item.classList.add("cake-item");
        item.innerHTML = `
          <h4>${cake.name}</h4>
          <p><strong>Mô tả:</strong> ${cake.description || "Không có mô tả"}</p>
          <p><strong>Giá:</strong> ${cake.price ? cake.price.toLocaleString("vi-VN") + "₫" : "Chưa có giá"}</p>
          <p><strong>Loại:</strong> ${cake.category || "Không xác định"}</p>
          <p><strong>Người tạo:</strong> ${cake.creator || "Bạn"}</p>
          <hr/>
        `;
        container.appendChild(item);
      });
    } else if (response.ok && Array.isArray(result.data) && result.data.length === 0) {
      message.style.color = "orange";
      message.textContent = "Bạn chưa tạo bánh nào.";
    } else {
      message.style.color = "red";
      message.textContent = result.message || "Không thể lấy danh sách bánh!";
    }
  } catch (error) {
    console.error("Lỗi:", error);
    message.style.color = "red";
    message.textContent = "Không thể kết nối đến máy chủ!";
  }
});
// ========================
// LẤY CHI TIẾT 1 BÁNH
// ========================

// 1. Xác định phần tử menu GET /api/cakes/{id}
const getCakeDetailItem = document.querySelectorAll(".api-item.get")[2]; // phần GET thứ 3 trong danh sách

// 2. Thêm sự kiện click
getCakeDetailItem.addEventListener("click", () => {
  // Nếu form đã tồn tại thì không tạo lại
  if (document.querySelector(".cake-detail")) return;

  // Tạo khối nhập ID và hiển thị chi tiết
  const detailDiv = document.createElement("div");
  detailDiv.classList.add("cake-detail");
  detailDiv.innerHTML = `
    <h3>🎂 Lấy chi tiết 1 bánh</h3>
    <form id="cakeDetailForm">
      <label>Nhập ID bánh cần xem:</label>
      <input type="text" id="cakeIdInput" placeholder="Ví dụ: 5 hoặc 63b123abc..." required />
      <button type="submit">Xem chi tiết</button>
    </form>
    <p id="cakeDetailMessage"></p>
    <div id="cakeDetailInfo"></div>
  `;

  getCakeDetailItem.insertAdjacentElement("afterend", detailDiv);

  const form = document.getElementById("cakeDetailForm");
  const message = document.getElementById("cakeDetailMessage");
  const info = document.getElementById("cakeDetailInfo");

  // 3. Sự kiện khi người dùng gửi form
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cakeId = document.getElementById("cakeIdInput").value.trim();

    if (!cakeId) {
      message.style.color = "red";
      message.textContent = "Vui lòng nhập ID hợp lệ!";
      return;
    }

    message.style.color = "#333";
    message.textContent = "Đang tải thông tin...";

    try {
      // Gọi API GET /api/cakes/{id}
      const response = await fetch(`https://banhngot.fitlhu.com/api/cakes/${cakeId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      const result = await response.json();
      console.log("Chi tiết bánh:", result);

      // Làm sạch khung hiển thị cũ
      info.innerHTML = "";

      if (response.ok && result.data) {
        const cake = result.data;
        message.style.color = "green";
        message.textContent = "Đã tải thông tin bánh thành công!";

        // Hiển thị chi tiết bánh
        const detailHTML = `
          <div class="cake-info-box">
            <h4>${cake.name}</h4>
            <p><strong>Mô tả:</strong> ${cake.description || "Không có mô tả"}</p>
            <p><strong>Giá:</strong> ${cake.price ? cake.price.toLocaleString("vi-VN") + "₫" : "Chưa có giá"}</p>
            <p><strong>Loại bánh:</strong> ${cake.category || "Không xác định"}</p>
            <p><strong>Người tạo:</strong> ${cake.creator || "Không rõ"}</p>
            <p><strong>Ngày tạo:</strong> ${cake.createdAt ? new Date(cake.createdAt).toLocaleString("vi-VN") : "Không có thông tin"}</p>
          </div>
        `;
        info.innerHTML = detailHTML;
      } else {
        message.style.color = "red";
        message.textContent = result.message || "Không tìm thấy bánh có ID này!";
      }
    } catch (error) {
      console.error("Lỗi:", error);
      message.style.color = "red";
      message.textContent = "Không thể kết nối đến máy chủ!";
    }
  });
});
// ========================
// CẬP NHẬT BÁNH (PUT /api/cakes/{id})
// ========================

// 1. Xác định phần tử menu PUT /api/cakes/{id}
const updateCakeItem = document.querySelector(".api-item.put");

// 2. Thêm sự kiện click
updateCakeItem.addEventListener("click", () => {
  // Nếu form đã tồn tại thì không tạo lại
  if (document.querySelector(".update-cake")) return;

  // Tạo giao diện form cập nhật
  const updateDiv = document.createElement("div");
  updateDiv.classList.add("update-cake");
  updateDiv.innerHTML = `
    <h3>🧑‍🍳 Cập nhật thông tin bánh</h3>
    <form id="updateCakeForm">
      <label>ID bánh cần cập nhật:</label>
      <input type="text" id="updateCakeId" placeholder="Nhập ID bánh" required />

      <label>Tên bánh (mới):</label>
      <input type="text" id="updateCakeName" placeholder="Nhập tên mới (tùy chọn)" />

      <label>Mô tả (mới):</label>
      <textarea id="updateCakeDesc" placeholder="Nhập mô tả mới (tùy chọn)"></textarea>

      <label>Giá (mới):</label>
      <input type="number" id="updateCakePrice" placeholder="Nhập giá mới (tùy chọn)" />

      <label>Loại bánh (mới):</label>
      <input type="text" id="updateCakeCategory" placeholder="Nhập loại mới (tùy chọn)" />

      <button type="submit">Cập nhật bánh</button>
    </form>
    <p id="updateCakeMessage"></p>
  `;

  updateCakeItem.insertAdjacentElement("afterend", updateDiv);

  // 3. Xử lý khi người dùng gửi form
  const form = document.getElementById("updateCakeForm");
  const message = document.getElementById("updateCakeMessage");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const cakeId = document.getElementById("updateCakeId").value.trim();
    const name = document.getElementById("updateCakeName").value.trim();
    const description = document.getElementById("updateCakeDesc").value.trim();
    const price = document.getElementById("updateCakePrice").value;
    const category = document.getElementById("updateCakeCategory").value.trim();

    if (!cakeId) {
      message.style.color = "red";
      message.textContent = "Vui lòng nhập ID bánh cần cập nhật!";
      return;
    }

    // Tạo dữ liệu gửi đi (chỉ lấy những trường có giá trị)
    const updateData = {};
    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (price) updateData.price = Number(price);
    if (category) updateData.category = category;

    if (Object.keys(updateData).length === 0) {
      message.style.color = "red";
      message.textContent = "Vui lòng nhập ít nhất một trường cần cập nhật!";
      return;
    }

    message.style.color = "#333";
    message.textContent = "Đang cập nhật bánh...";

    try {
      // Gửi yêu cầu PUT
      const response = await fetch(`https://banhngot.fitlhu.com/api/cakes/${cakeId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      const result = await response.json();
      console.log("Kết quả cập nhật:", result);

      if (response.ok && result.success) {
        message.style.color = "green";
        message.textContent = "🎉 Cập nhật bánh thành công!";
        form.reset();
      } else {
        message.style.color = "red";
        message.textContent = result.message || "Cập nhật thất bại! Có thể bạn không phải người tạo bánh này.";
      }
    } catch (error) {
      console.error("Lỗi:", error);
      message.style.color = "red";
      message.textContent = "Không thể kết nối đến máy chủ!";
    }
  });
});
// ========================
// XÓA BÁNH (DELETE /api/cakes/{id})
// ========================

// 1. Xác định phần tử menu DELETE /api/cakes/{id}
const deleteCakeItem = document.querySelector(".api-item.delete");

// 2. Thêm sự kiện click
deleteCakeItem.addEventListener("click", () => {
  // Nếu form đã tồn tại thì không tạo lại
  if (document.querySelector(".delete-cake")) return;

  // Tạo giao diện form xóa bánh
  const deleteDiv = document.createElement("div");
  deleteDiv.classList.add("delete-cake");
  deleteDiv.innerHTML = `
    <h3>🗑️ Xóa bánh</h3>
    <form id="deleteCakeForm">
      <label>Nhập ID bánh cần xóa:</label>
      <input type="text" id="deleteCakeId" placeholder="Nhập ID bánh..." required />
      <button type="submit">Xóa bánh</button>
    </form>
    <p id="deleteCakeMessage"></p>
  `;

  deleteCakeItem.insertAdjacentElement("afterend", deleteDiv);

  // 3. Sự kiện xử lý khi gửi form
  const form = document.getElementById("deleteCakeForm");
  const message = document.getElementById("deleteCakeMessage");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cakeId = document.getElementById("deleteCakeId").value.trim();

    if (!cakeId) {
      message.style.color = "red";
      message.textContent = "Vui lòng nhập ID bánh hợp lệ!";
      return;
    }

    // Hỏi lại trước khi xóa
    const confirmDelete = confirm(`Bạn có chắc chắn muốn xóa bánh có ID: ${cakeId} không?`);
    if (!confirmDelete) return;

    message.style.color = "#333";
    message.textContent = "Đang xóa bánh...";

    try {
      // Gửi yêu cầu DELETE
      const response = await fetch(`https://banhngot.fitlhu.com/api/cakes/${cakeId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();
      console.log("Kết quả xóa bánh:", result);

      if (response.ok && result.success) {
        message.style.color = "green";
        message.textContent = "✅ Bánh đã được xóa thành công!";
        form.reset();
      } else {
        message.style.color = "red";
        message.textContent = result.message || "Không thể xóa bánh! Có thể bạn không phải người tạo.";
      }
    } catch (error) {
      console.error("Lỗi:", error);
      message.style.color = "red";
      message.textContent = "Không thể kết nối đến máy chủ!";
    }
  });
});
// ========================
// LẤY DANH SÁCH TẤT CẢ LOẠI BÁNH
// ========================

// 1. Xác định phần tử menu GET /api/cakes/categories/list
const getCategoriesItem = document.querySelectorAll(".api-item.get")[3]; // phần GET thứ 4 trong danh sách

// 2. Thêm sự kiện click
getCategoriesItem.addEventListener("click", async () => {
  // Nếu danh sách đã tồn tại thì không tạo lại
  if (document.querySelector(".category-list")) return;

  // Tạo khối hiển thị danh sách
  const categoryDiv = document.createElement("div");
  categoryDiv.classList.add("category-list");
  categoryDiv.innerHTML = `
    <h3>🗂️ Danh sách tất cả loại bánh</h3>
    <p id="categoryMessage">Đang tải dữ liệu...</p>
    <ul id="categoryContainer"></ul>
  `;

  getCategoriesItem.insertAdjacentElement("afterend", categoryDiv);

  const message = document.getElementById("categoryMessage");
  const container = document.getElementById("categoryContainer");

  try {
    // Gọi API
    const response = await fetch("https://banhngot.fitlhu.com/api/cakes/categories/list", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
    });

    const result = await response.json();
    console.log("Danh sách loại bánh:", result);

    // Kiểm tra phản hồi
    if (response.ok && Array.isArray(result.data) && result.data.length > 0) {
      message.textContent = `Tổng số loại bánh: ${result.data.length}`;
      message.style.color = "#333";

      // Hiển thị danh sách loại bánh
      result.data.forEach((cat, index) => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${index + 1}.</strong> ${cat.name || cat}`;
        container.appendChild(li);
      });
    } else if (response.ok && Array.isArray(result.data) && result.data.length === 0) {
      message.style.color = "orange";
      message.textContent = "Hiện chưa có loại bánh nào trong hệ thống.";
    } else {
      message.style.color = "red";
      message.textContent = result.message || "Không thể lấy danh sách loại bánh!";
    }
  } catch (error) {
    console.error("Lỗi:", error);
    message.style.color = "red";
    message.textContent = "Không thể kết nối đến máy chủ!";
  }
});
// ========================
// TÌM KIẾM BÁNH THEO TÊN, LOẠI HOẶC MÔ TẢ
// ========================

// 1. Xác định phần tử menu GET /api/cakes/search
const searchCakeItem = document.querySelectorAll(".api-item.get")[4]; // phần GET cuối cùng trong danh sách

// 2. Thêm sự kiện click
searchCakeItem.addEventListener("click", () => {
  // Nếu form đã tồn tại thì không tạo lại
  if (document.querySelector(".search-cake")) return;

  // Tạo giao diện tìm kiếm
  const searchDiv = document.createElement("div");
  searchDiv.classList.add("search-cake");
  searchDiv.innerHTML = `
    <h3>🔍 Tìm kiếm bánh</h3>
    <form id="searchCakeForm">
      <label>Từ khóa tìm kiếm (tên, loại hoặc mô tả):</label>
      <input type="text" id="searchKeyword" placeholder="Nhập từ khóa..." required />
      <button type="submit">Tìm kiếm</button>
    </form>
    <p id="searchCakeMessage"></p>
    <div id="searchResultContainer"></div>
  `;

  searchCakeItem.insertAdjacentElement("afterend", searchDiv);

  // 3. Xử lý khi người dùng tìm kiếm
  const form = document.getElementById("searchCakeForm");
  const message = document.getElementById("searchCakeMessage");
  const resultContainer = document.getElementById("searchResultContainer");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const keyword = document.getElementById("searchKeyword").value.trim();

    if (!keyword) {
      message.style.color = "red";
      message.textContent = "Vui lòng nhập từ khóa tìm kiếm!";
      return;
    }

    message.style.color = "#333";
    message.textContent = "Đang tìm kiếm...";
    resultContainer.innerHTML = "";

    try {
      // Gọi API GET /api/cakes/search?keyword=<keyword>
      const response = await fetch(`https://banhngot.fitlhu.com/api/cakes/search?keyword=${encodeURIComponent(keyword)}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      const result = await response.json();
      console.log("Kết quả tìm kiếm:", result);

      if (response.ok && Array.isArray(result.data) && result.data.length > 0) {
        message.style.color = "green";
        message.textContent = `Tìm thấy ${result.data.length} bánh phù hợp.`;

        // Hiển thị từng bánh
        result.data.forEach((cake) => {
          const item = document.createElement("div");
          item.classList.add("cake-item");
          item.innerHTML = `
            <h4>${cake.name}</h4>
            <p><strong>Mô tả:</strong> ${cake.description || "Không có mô tả"}</p>
            <p><strong>Giá:</strong> ${cake.price ? cake.price.toLocaleString("vi-VN") + "₫" : "Chưa có giá"}</p>
            <p><strong>Loại:</strong> ${cake.category || "Không xác định"}</p>
            <hr/>
          `;
          resultContainer.appendChild(item);
        });
      } else if (response.ok && Array.isArray(result.data) && result.data.length === 0) {
        message.style.color = "orange";
        message.textContent = "Không tìm thấy bánh nào phù hợp với từ khóa.";
      } else {
        message.style.color = "red";
        message.textContent = result.message || "Lỗi khi tìm kiếm bánh!";
      }
    } catch (error) {
      console.error("Lỗi:", error);
      message.style.color = "red";
      message.textContent = "Không thể kết nối đến máy chủ!";
    }
  });
});
// ========================
// NÚT ĐĂNG XUẤT
// ========================

// Tạo nút Đăng xuất động (nếu chưa có)
if (!document.getElementById("logoutBtn")) {
    const logoutButton = document.createElement("button");
    logoutButton.id = "logoutBtn";
    logoutButton.textContent = "🚪 Đăng xuất";
    logoutButton.style = `
      position: fixed;
      top: 15px;
      right: 15px;
      background: #e74c3c;
      color: white;
      border: none;
      border-radius: 6px;
      padding: 8px 14px;
      cursor: pointer;
      font-size: 14px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(logoutButton);
  }
  
  // Xử lý sự kiện đăng xuất
  document.getElementById("logoutBtn").addEventListener("click", () => {
    const confirmLogout = confirm("Bạn có chắc muốn đăng xuất không?");
    if (confirmLogout) {
      localStorage.clear(); // Xóa token và thông tin người dùng
      window.location.href = "index.html"; // Quay lại màn hình đăng nhập
    }
  });
  


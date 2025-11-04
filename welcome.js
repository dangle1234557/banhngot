// ========================
// KIỂM TRA ĐĂNG NHẬP
// ========================
const token = localStorage.getItem("token");
if (!token) {
  alert("Bạn chưa đăng nhập! Vui lòng đăng nhập lại.");
  window.location.href = "index.html";
}

// ========================
// 1️⃣ TẠO BÁNH MỚI (POST /api/cakes)
// ========================
const createCakeItem = document.querySelector(".api-item.post");
createCakeItem.addEventListener("click", () => {
  if (document.querySelector(".create-form")) return;
  const div = document.createElement("div");
  div.classList.add("create-form");
  div.innerHTML = `
    <h3>🍰 Tạo bánh mới</h3>
    <form id="createCakeForm">
      <label>Tên bánh:</label>
      <input type="text" id="cakeName" required placeholder="Nhập tên bánh..." />
      <label>Mô tả:</label>
      <textarea id="cakeDesc" required placeholder="Mô tả ngắn..."></textarea>
      <label>Giá (VNĐ):</label>
      <input type="number" id="cakePrice" required placeholder="Nhập giá..." />
      <label>Loại bánh:</label>
      <input type="text" id="cakeCategory" placeholder="Nhập loại bánh (tùy chọn)..." />
      <label>Ảnh bánh (URL):</label>
      <input type="url" id="cakeImage" placeholder="Dán link ảnh bánh..." />
      <div class="image-preview" id="imagePreview"><span>🖼️ Xem trước ảnh tại đây</span></div>
      <button type="submit">Tạo bánh</button>
    </form>
    <p id="createMessage"></p>`;
  createCakeItem.insertAdjacentElement("afterend", div);

  const imageInput = document.getElementById("cakeImage");
  const preview = document.getElementById("imagePreview");
  imageInput.addEventListener("input", () => {
    const url = imageInput.value.trim();
    preview.innerHTML = url
      ? `<img src="${url}" alt="Ảnh bánh" onerror="this.src='https://via.placeholder.com/300x200?text=Lỗi+ảnh';"/>`
      : `<span>🖼️ Xem trước ảnh tại đây</span>`;
  });

  const form = document.getElementById("createCakeForm");
  const msg = document.getElementById("createMessage");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cake = {
      name: document.getElementById("cakeName").value.trim(),
      description: document.getElementById("cakeDesc").value.trim(),
      price: Number(document.getElementById("cakePrice").value),
      category: document.getElementById("cakeCategory").value.trim(),
      image: document.getElementById("cakeImage").value.trim(),
    };
    msg.textContent = "⏳ Đang gửi...";
    try {
      const res = await fetch("https://banhngot.fitlhu.com/api/cakes", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(cake),
      });
      const data = await res.json();
      msg.style.color = res.ok ? "green" : "red";
      msg.textContent = res.ok ? "🎉 Tạo bánh thành công!" : data.message || "❌ Thất bại!";
      if (res.ok) form.reset();
    } catch {
      msg.style.color = "red";
      msg.textContent = "❌ Lỗi kết nối!";
    }
  });
});

// ========================
// 2️⃣ LẤY TẤT CẢ BÁNH (GET /api/cakes)
// ========================
const getAll = document.querySelectorAll(".api-item.get")[0];
getAll.addEventListener("click", async () => {
  if (document.querySelector(".cake-list")) return;
  const div = document.createElement("div");
  div.classList.add("cake-list");
  div.innerHTML = `<h3>📋 Danh sách tất cả bánh</h3><p id="cakeMsg">Đang tải...</p><div id="cakeContainer"></div>`;
  getAll.insertAdjacentElement("afterend", div);

  const msg = document.getElementById("cakeMsg");
  const cont = document.getElementById("cakeContainer");

  try {
    const res = await fetch("https://banhngot.fitlhu.com/api/cakes", {
      headers: { "Authorization": `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok && Array.isArray(data.data)) {
      msg.textContent = `Tổng số bánh: ${data.data.length}`;
      data.data.forEach(c => {
        const item = document.createElement("div");
        item.classList.add("cake-card");
        item.innerHTML = `
          <img src="${c.image || 'https://via.placeholder.com/200x120?text=No+Image'}" class="cake-img"/>
          <div><h4>${c.name}</h4><p>${c.price?.toLocaleString("vi-VN")}₫</p><p>${c.category || "Không rõ"}</p></div>`;
        cont.appendChild(item);
      });
    } else msg.textContent = "Không có dữ liệu!";
  } catch {
    msg.textContent = "❌ Lỗi tải dữ liệu!";
  }
});

// ========================
// 3️⃣ LẤY BÁNH CỦA USER (GET /api/cakes/my)
// ========================
const getMy = document.querySelectorAll(".api-item.get")[1];
getMy.addEventListener("click", async () => {
  if (document.querySelector(".my-cake")) return;
  const div = document.createElement("div");
  div.classList.add("my-cake");
  div.innerHTML = `<h3>🧁 Bánh của bạn</h3><p id="myMsg">Đang tải...</p><div id="myContainer"></div>`;
  getMy.insertAdjacentElement("afterend", div);

  const msg = document.getElementById("myMsg");
  const cont = document.getElementById("myContainer");

  try {
    const res = await fetch("https://banhngot.fitlhu.com/api/cakes/my", {
      headers: { "Authorization": `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok && Array.isArray(data.data)) {
      msg.textContent = `Có ${data.data.length} bánh của bạn.`;
      data.data.forEach(c => {
        const item = document.createElement("div");
        item.classList.add("cake-card");
        item.innerHTML = `<img src="${c.image || 'https://via.placeholder.com/200x120'}"/><div><h4>${c.name}</h4><p>${c.price}₫</p></div>`;
        cont.appendChild(item);
      });
    } else msg.textContent = "Không có bánh nào!";
  } catch {
    msg.textContent = "❌ Lỗi kết nối!";
  }
});

// ========================
// 4️⃣ XEM CHI TIẾT 1 BÁNH (GET /api/cakes/{id})
// ========================
const getById = document.querySelectorAll(".api-item.get")[2];
getById.addEventListener("click", () => {
  if (document.querySelector(".detail")) return;
  const div = document.createElement("div");
  div.classList.add("detail");
  div.innerHTML = `
    <h3>🎂 Xem chi tiết bánh</h3>
    <form id="detailForm">
      <input type="text" id="cakeId" placeholder="Nhập ID bánh..." required />
      <button type="submit">Xem</button>
    </form>
    <p id="detailMsg"></p><div id="detailBox"></div>`;
  getById.insertAdjacentElement("afterend", div);

  const form = document.getElementById("detailForm");
  const msg = document.getElementById("detailMsg");
  const box = document.getElementById("detailBox");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("cakeId").value.trim();
    if (!id) return;
    msg.textContent = "Đang tải...";
    try {
      const res = await fetch(`https://banhngot.fitlhu.com/api/cakes/${id}`, {
        headers: { "Authorization": `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.data) {
        const c = data.data;
        box.innerHTML = `
          <img src="${c.image || 'https://via.placeholder.com/250x150'}" class="cake-img"/>
          <h4>${c.name}</h4>
          <p>${c.description}</p><p>${c.price}₫</p><p>${c.category}</p>`;
        msg.textContent = "";
      } else msg.textContent = "Không tìm thấy bánh!";
    } catch {
      msg.textContent = "❌ Lỗi kết nối!";
    }
  });
});

// ========================
// 5️⃣ CẬP NHẬT BÁNH (PUT /api/cakes/{id})
// ========================
const putItem = document.querySelector(".api-item.put");
putItem.addEventListener("click", () => {
  if (document.querySelector(".update")) return;
  const div = document.createElement("div");
  div.classList.add("update");
  div.innerHTML = `
    <h3>✏️ Cập nhật bánh</h3>
    <form id="updateForm">
      <input type="text" id="updateId" required placeholder="Nhập ID bánh..." />
      <input type="text" id="updateName" placeholder="Tên mới..." />
      <input type="number" id="updatePrice" placeholder="Giá mới..." />
      <input type="url" id="updateImage" placeholder="Link ảnh mới..." />
      <button type="submit">Cập nhật</button>
    </form>
    <p id="updateMsg"></p>`;
  putItem.insertAdjacentElement("afterend", div);

  const form = document.getElementById("updateForm");
  const msg = document.getElementById("updateMsg");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("updateId").value.trim();
    const body = {
      name: document.getElementById("updateName").value.trim(),
      price: Number(document.getElementById("updatePrice").value),
      image: document.getElementById("updateImage").value.trim(),
    };
    msg.textContent = "Đang cập nhật...";
    try {
      const res = await fetch(`https://banhngot.fitlhu.com/api/cakes/${id}`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      msg.style.color = res.ok ? "green" : "red";
      msg.textContent = res.ok ? "✅ Cập nhật thành công!" : data.message || "❌ Thất bại!";
    } catch {
      msg.textContent = "❌ Lỗi kết nối!";
    }
  });
});

// ========================
// 6️⃣ XÓA BÁNH (DELETE /api/cakes/{id})
// ========================
const delItem = document.querySelector(".api-item.delete");
delItem.addEventListener("click", () => {
  if (document.querySelector(".delete")) return;
  const div = document.createElement("div");
  div.classList.add("delete");
  div.innerHTML = `
    <h3>🗑️ Xóa bánh</h3>
    <form id="deleteForm">
      <input type="text" id="deleteId" placeholder="Nhập ID bánh..." required />
      <button type="submit" style="background:#e74c3c;">Xóa</button>
    </form>
    <p id="deleteMsg"></p>`;
  delItem.insertAdjacentElement("afterend", div);

  const form = document.getElementById("deleteForm");
  const msg = document.getElementById("deleteMsg");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("deleteId").value.trim();
    if (!confirm(`Xóa bánh ID ${id}?`)) return;
    msg.textContent = "Đang xóa...";
    try {
      const res = await fetch(`https://banhngot.fitlhu.com/api/cakes/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` },
      });
      const data = await res.json();
      msg.style.color = res.ok ? "green" : "red";
      msg.textContent = res.ok ? "✅ Đã xóa!" : data.message || "❌ Không thể xóa!";
    } catch {
      msg.textContent = "❌ Lỗi kết nối!";
    }
  });
});

// ========================
// 7️⃣ DANH SÁCH LOẠI BÁNH
// ========================
const cate = document.querySelectorAll(".api-item.get")[3];
cate.addEventListener("click", async () => {
  if (document.querySelector(".category")) return;
  const div = document.createElement("div");
  div.classList.add("category");
  div.innerHTML = `<h3>🗂️ Danh sách loại bánh</h3><ul id="cateList"></ul>`;
  cate.insertAdjacentElement("afterend", div);
  const list = document.getElementById("cateList");

  try {
    const res = await fetch("https://banhngot.fitlhu.com/api/cakes/categories/list", {
      headers: { "Authorization": `Bearer ${token}` },
    });
    const data = await res.json();
    data.data.forEach((c, i) => {
      const li = document.createElement("li");
      li.textContent = `${i + 1}. ${c.category || c.name} (${c.count} bánh)`;
      list.appendChild(li);
    });
  } catch {
    list.innerHTML = "<li>❌ Lỗi kết nối!</li>";
  }
});

// ========================
// 8️⃣ TÌM KIẾM (GET /api/cakes/search)
// ========================
const searchItem = document.querySelectorAll(".api-item.get")[4];
searchItem.addEventListener("click", () => {
  if (document.querySelector(".search")) return;
  const div = document.createElement("div");
  div.classList.add("search");
  div.innerHTML = `
    <h3>🔍 Tìm kiếm bánh</h3>
    <form id="searchForm">
      <input type="text" id="keyword" placeholder="Nhập tên, loại hoặc mô tả..." required />
      <button type="submit">Tìm kiếm</button>
    </form>
    <p id="searchMsg"></p>
    <div id="searchBox"></div>`;
  searchItem.insertAdjacentElement("afterend", div);

  const form = document.getElementById("searchForm");
  const msg = document.getElementById("searchMsg");
  const box = document.getElementById("searchBox");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const kw = document.getElementById("keyword").value.trim();
    msg.textContent = "Đang tìm...";
    box.innerHTML = "";
    try {
      const res = await fetch(`https://banhngot.fitlhu.com/api/cakes/search?keyword=${encodeURIComponent(kw)}`, {
        headers: { "Authorization": `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.data.length > 0) {
        msg.textContent = `✅ Tìm thấy ${data.data.length} bánh`;
        data.data.forEach(c => {
          const card = document.createElement("div");
          card.classList.add("cake-card");
          card.innerHTML = `<img src="${c.image || 'https://via.placeholder.com/200x120'}"/><div><h4>${c.name}</h4><p>${c.price}₫</p><p>${c.category}</p></div>`;
          box.appendChild(card);
        });
      } else msg.textContent = "Không tìm thấy!";
    } catch {
      msg.textContent = "❌ Lỗi kết nối!";
    }
  });
});

// ========================
// 🔚 NÚT ĐĂNG XUẤT
// ========================
if (!document.getElementById("logoutBtn")) {
  const btn = document.createElement("button");
  btn.id = "logoutBtn";
  btn.textContent = "🚪 Đăng xuất";
  btn.style = `position: fixed; top: 15px; right: 15px; background:#e74c3c;color:white;border:none;border-radius:6px;padding:8px 14px;cursor:pointer;`;
  document.body.appendChild(btn);
  btn.addEventListener("click", () => {
    if (confirm("Đăng xuất?")) {
      localStorage.clear();
      window.location.href = "index.html";
    }
  });
}

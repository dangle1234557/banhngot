const API_BASE_URL = "https://banhngot.fitlhu.com";

// ========================
// HIỂN THỊ THÔNG TIN USER
// ========================
window.addEventListener("load", () => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (user) {
    document.getElementById("userName").textContent = user.full_name || user.username;
    document.getElementById("userAvatar").src = user.avatar || "https://via.placeholder.com/40";
  }
});

// ========================
// DROPDOWN MENU
// ========================
const userInfo = document.getElementById("userInfo");
const dropdownMenu = document.getElementById("dropdownMenu");

userInfo.addEventListener("click", (e) => {
  e.stopPropagation();
  dropdownMenu.classList.toggle("show");
});
document.addEventListener("click", () => dropdownMenu.classList.remove("show"));

// ========================
// ĐĂNG XUẤT
// ========================
document.getElementById("logoutBtn").addEventListener("click", (e) => {
  e.preventDefault();
  localStorage.clear();
  window.location.href = "login.html";
});

// ========================
// TÌM KIẾM
// ========================
document.getElementById("searchBtn").addEventListener("click", () => {
  const value = document.getElementById("searchInput").value.trim();
  if (value) console.log("🔍 Tìm kiếm:", value);
});
document.getElementById("searchInput").addEventListener("keypress", (e) => {
  if (e.key === "Enter") document.getElementById("searchBtn").click();
});

// ========================
// THÊM BÁNH MỚI
// ========================
const formMessage = document.getElementById("formMessage");
const submitBtn = document.getElementById("submitBtn");

function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = `form-message form-message-${type}`;
  formMessage.style.display = "block";
}
function hideMessage() {
  formMessage.style.display = "none";
}
function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  submitBtn.textContent = isLoading ? "Đang xử lý..." : "Thêm bánh";
}

// Sự kiện submit form
document.getElementById("addCakeForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  hideMessage();

  const token = localStorage.getItem("token");
  if (!token) return window.location.replace("login.html");

  const data = {
    name: document.getElementById("cakeName").value.trim(),
    category: document.getElementById("cakeCategory").value.trim(),
    price: parseFloat(document.getElementById("cakePrice").value),
    image: document.getElementById("cakeImage").value.trim(),
    description: document.getElementById("cakeDescription").value.trim(),
  };

  if (!data.name || !data.category || data.price <= 0) {
    showMessage("⚠️ Vui lòng nhập đầy đủ thông tin bắt buộc.", "error");
    return;
  }

  try {
    setLoading(true);
    const res = await fetch(`${API_BASE_URL}/api/cakes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (res.ok && result.success) {
      showMessage("🎉 Thêm bánh thành công!", "success");
      document.getElementById("addCakeForm").reset();
      setTimeout(() => (window.location.href = "index.html"), 1500);
    } else {
      showMessage(result.message || "Không thể thêm bánh, vui lòng thử lại.", "error");
    }
  } catch (err) {
    console.error("Lỗi khi thêm bánh:", err);
    showMessage("❌ Không thể kết nối đến máy chủ.", "error");
  } finally {
    setLoading(false);
  }
});

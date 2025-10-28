document.getElementById("loginForm").addEventListener("submit", async function (e) {
    e.preventDefault();
  
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const message = document.getElementById("message");
  
    message.style.color = "#333";
    message.textContent = "Đang xử lý...";
  
    try {
      const response = await fetch("https://banhngot.fitlhu.com/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
      });
  
      const result = await response.json();
      console.log("Kết quả API:", result);
  
      // ✅ Kiểm tra nếu đăng nhập thành công
      if (response.ok && result.success === true && result.data && result.data.token) {
        const user = result.data;
  
        // Hiển thị thông báo
        message.style.color = "green";
        message.textContent = result.message || "Đăng nhập thành công!";
  
        // ✅ Lưu thông tin người dùng vào localStorage
        localStorage.setItem("token", user.token);
        localStorage.setItem("username", user.username);
        localStorage.setItem("fullname", user.full_name);
        localStorage.setItem("email", user.email);
        localStorage.setItem("avatar", user.avatar);
  
        console.log("✅ Đã lưu token, chuẩn bị chuyển hướng...");
  
        // ✅ Chuyển hướng sau 1 giây
        setTimeout(() => {
          window.location.href = "welcome.html";
        }, 1000);
      } else {
        // ❌ Sai thông tin đăng nhập hoặc lỗi phản hồi
        message.style.color = "red";
        message.textContent = result.message || "Tên đăng nhập hoặc mật khẩu không chính xác!";
        console.warn("❌ Đăng nhập thất bại:", result);
      }
    } catch (error) {
      // ❌ Lỗi kết nối hoặc server
      console.error("Lỗi:", error);
      message.style.color = "red";
      message.textContent = "Không thể kết nối đến máy chủ. Vui lòng thử lại!";
    }
  });
  
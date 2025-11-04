document.getElementById("registerForm").addEventListener("submit", async function (e) {
    e.preventDefault();
  
    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const fullname = document.getElementById("fullname").value.trim();
    const password = document.getElementById("password").value.trim();
    const message = document.getElementById("message");
  
    if (!username || !email || !fullname || !password) {
      message.style.color = "red";
      message.textContent = "Vui lòng nhập đầy đủ thông tin!";
      return;
    }
  
    message.style.color = "#333";
    message.textContent = "Đang xử lý đăng ký...";
  
    try {
      // Gọi API đăng ký (theo mẫu chuẩn)
      const response = await fetch("https://banhngot.fitlhu.com/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          email: email,
          full_name: fullname,
          password: password,
        }),
      });
  
      const result = await response.json();
      console.log("Kết quả API:", result);
  
      if (response.ok && result.success) {
        message.style.color = "green";
        message.textContent = "🎉 Đăng ký thành công! Đang chuyển hướng...";
        setTimeout(() => {
          window.location.href = "index.html"; // Chuyển đến trang đăng nhập
        }, 1500);
      } else {
        message.style.color = "red";
        message.textContent = result.message || "Đăng ký thất bại! Vui lòng thử lại.";
      }
    } catch (error) {
      console.error("Lỗi:", error);
      message.style.color = "red";
      message.textContent = "Không thể kết nối đến máy chủ!";
    }
  });
  
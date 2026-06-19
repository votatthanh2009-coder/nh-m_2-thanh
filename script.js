document.addEventListener("DOMContentLoaded", function () {
  // --- 1. HIỆU ỨNG HIỂN THỊ KHI CUỘN MÀN HÌNH ---
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // --- 2. XỬ LÝ FORM ĐĂNG KÝ VÀ TỰ ĐỘNG XUẤT FILE EXCEL ---
  const leadForm = document.getElementById("leadForm");
  const successMessage = document.getElementById("successMessage");

  if (leadForm) {
    leadForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const fullName = document.getElementById("fullName").value;
      const phoneNumber = document.getElementById("phoneNumber").value;
      const email = document.getElementById("email").value;
      const course = document.getElementById("course").value;
      const registerTime = new Date().toLocaleString("vi-VN");

      // Cấu trúc mảng dữ liệu cho File Excel
      const studentData = [
        {
          "Thời Gian Đăng Ký": registerTime,
          "Họ Và Tên": fullName,
          "Số Điện Thoại": phoneNumber,
          "Email": email,
          "Khóa Học Lựa Chọn": course,
          "Trạng Thái": "Chờ Xếp Lớp Đánh Giá"
        }
      ];

      try {
        // Tạo File Excel bằng thư viện SheetJS (XLSX) đã nhúng ở header
        const worksheet = XLSX.utils.json_to_sheet(studentData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Học Viên Đăng Ký");

        // Cấu hình độ rộng các cột tự động đẹp mắt
        worksheet["!cols"] = [{ wch: 22 }, { wch: 25 }, { wch: 15 }, { wch: 25 }, { wch: 30 }, { wch: 20 }];

        const safeFileName = fullName.toLowerCase().replace(/[^a-zA-Z0-9]/g, "_");
        XLSX.writeFile(workbook, `Vortex_Student_${safeFileName}.xlsx`);

        // Hiển thị thông báo thành công và reset form
        successMessage.style.display = "block";
        leadForm.reset();

        setTimeout(() => {
          successMessage.style.display = "none";
        }, 5000);

      } catch (error) {
        console.error("Lỗi xuất file Excel:", error);
        alert("Đã có lỗi xảy ra khi tải file Excel dữ liệu!");
      }
    });
  }
});

// --- 3. XỬ LÝ TẠO MÃ QR ĐỔI ĐỘNG KHI CHỌN KHÓA HỌC / THAY ĐỔI TÊN ---
function updatePaymentQR() {
  const payCourseElement = document.getElementById("payCourse");
  const price = payCourseElement.value;
  const courseName = payCourseElement.options[payCourseElement.selectedIndex].getAttribute("data-name");
  
  let payName = document.getElementById("payName").value.trim();
  if(!payName) {
    payName = "NGUYEN VAN A";
  }
  
  // Chuẩn hóa chuỗi tiếng Việt không dấu để nội dung memo chuyển khoản không bị lỗi font chữ
  let safeName = payName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toUpperCase();
  safeName = safeName.replace(/[^A-Z0-9 ]/g, "");

  const memo = `${safeName} NOP HOC PHI ${courseName}`;
  const encodedMemo = encodeURIComponent(memo);

  // Cập nhật thẻ ảnh QR tự động sinh từ VietQR API
  const qrImageUrl = `https://img.vietqr.io/image/techcombank-190356789012-compact2.png?amount=${price}&addInfo=${encodedMemo}`;
  
  document.getElementById("qrImage").src = qrImageUrl;
  document.getElementById("qrMemo").innerText = memo;
}
// ============================================================
// NÈKÔ NAILROOM — Nhận lịch hẹn từ website: ghi vào Google Sheet
// + gửi email thông báo cho tiệm mỗi khi có khách đặt lịch
// ============================================================
// CÁCH CÀI (1 lần, ~5 phút):
//  1. Tạo Google Sheet mới: https://sheets.new
//  2. Menu: Tiện ích mở rộng (Extensions) > Apps Script
//  3. Xóa code cũ, dán toàn bộ file này, bấm Lưu
//  4. Deploy > New deployment > chọn "Web app"
//     - Execute as: Me
//     - Who has access: Anyone  (QUAN TRỌNG!)
//     - Copy URL dạng https://script.google.com/macros/s/.../exec
//  5. Mở file index.html, tìm dòng: const SHEET_URL = "";
//     dán URL vào:  const SHEET_URL = "https://script.google.com/.../exec";
//  6. (Tùy chọn) Dán email tiệm vào OWNER_EMAIL bên dưới để mỗi
//     lần có lịch hẹn mới sẽ nhận email thông báo.
//  7. Upload lại index.html lên Netlify/GitHub.
//  => Mỗi đơn đặt lịch tự động hiện trong Google Sheet (sheet "Lịch hẹn")
//     và gửi email báo cho tiệm.

const OWNER_EMAIL = ""; // VD: "tiem.nail@gmail.com" — để trống nếu không cần email

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName("Lịch hẹn");
    if (!sheet) {
      sheet = ss.insertSheet("Lịch hẹn");
      sheet.appendRow([
        "Thời gian đặt", "Tên khách", "SĐT", "Ngày hẹn", "Giờ hẹn",
        "Dịch vụ", "Tạm tính", "KTV", "Ghi chú"
      ]);
      sheet.getRange(1, 1, 1, 9).setFontWeight("bold");
      sheet.setFrozenRows(1);
      sheet.setColumnWidth(6, 320);
    }

    sheet.appendRow([
      new Date(),
      data.name || "",
      data.phone || "",
      data.date || "",
      data.time || "",
      data.services || "",
      data.total || "",
      data.ktv || "",
      data.note || ""
    ]);

    if (OWNER_EMAIL) {
      MailApp.sendEmail({
        to: OWNER_EMAIL,
        subject: "💅 Lịch hẹn mới: " + (data.name || "") + " — " + (data.date || "") + " " + (data.time || ""),
        body:
          "Khách: " + (data.name || "") + "\n" +
          "SĐT: " + (data.phone || "") + "\n" +
          "Ngày giờ: " + (data.date || "") + " lúc " + (data.time || "") + "\n" +
          "Dịch vụ: " + (data.services || "") + "\n" +
          "Tạm tính: " + (data.total || "") + "\n" +
          "KTV: " + (data.ktv || "—") + "\n" +
          "Ghi chú: " + (data.note || "—") + "\n\n" +
          "Xem chi tiết trong Google Sheet: https://docs.google.com/spreadsheets/d/" + ss.getId()
      });
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Kiểm tra nhanh: mở URL web app trên trình duyệt thấy chữ OK là được
function doGet() {
  return ContentService.createTextOutput("NÈKÔ NAILROOM booking API OK");
}

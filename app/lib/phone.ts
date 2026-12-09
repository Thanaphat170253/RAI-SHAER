// แปลงเบอร์ที่ผู้ใช้พิมพ์ให้เป็นแบบ 10 หลัก เช่น 0812345678
// ถ้าเบอร์ไม่ถูกต้องจะคืนค่า null
export function normalizeThaiPhone(input: string): string | null {
  let digits = input.replace(/\D/g, ""); // เก็บเฉพาะตัวเลข

  if (digits.length === 11 && digits.startsWith("66")) {
    digits = "0" + digits.slice(2); // 66812345678 → 0812345678
  }
  if (digits.length === 9) {
    digits = "0" + digits; // 812345678 → 0812345678
  }

  return /^0[689]\d{8}$/.test(digits) ? digits : null;
}

// เบอร์ → อีเมลภายในระบบ (ใช้หลังบ้านเท่านั้น ผู้ใช้ไม่เห็น)
export function phoneToEmail(phone: string): string {
  return `${phone}@raishare.com`;
}

// อีเมลภายใน → เบอร์ (ใช้ตอนแสดงผล)
export function emailToPhone(email?: string | null): string {
  return email ? email.split("@")[0] : "";
}

// 0812345678 → 081-234-5678
export function formatThaiPhone(phone: string): string {
  return phone.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3");
}
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import { normalizeThaiPhone, phoneToEmail } from "../lib/phone";
import styles from "./login.module.css";

type Mode = "login" | "register";
type Notice = { type: "error" | "success"; text: string } | null;
const TERMS_VERSION = "1.0"; // เปลี่ยนเลขทุกครั้งที่แก้เนื้อหาเงื่อนไข


// แปลง Error จาก Supabase เป็นภาษาไทย
function toThaiError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "เบอร์มือถือหรือรหัสผ่านไม่ถูกต้อง";
  if (m.includes("already registered")) return "เบอร์นี้สมัครแล้ว กรุณากดแท็บเข้าสู่ระบบ";
  if (m.includes("email not confirmed")) return "บัญชีนี้ค้างการยืนยัน ให้ลบผู้ใช้นี้ใน Supabase แล้วสมัครใหม่";
  if (m.includes("email rate limit")) return "Supabase ยังเปิด Confirm email อยู่ ต้องปิดก่อน";
  if (m.includes("rate limit")) return "ลองบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่";
  return "เกิดข้อผิดพลาด: " + message;
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptMarketing, setAcceptMarketing] = useState(false);


  const isRegister = mode === "register";

  // รองรับลิงก์ /login?mode=register
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "register") setMode("register");
  }, []);
  // ถ้าล็อกอินอยู่แล้ว → ไปหน้า /home ทันที
useEffect(() => {
  supabase.auth.getSession().then(({ data }) => {
    if (data.session) router.replace("/home");
  });
}, [router]);


  const switchMode = (next: Mode) => {
    setMode(next);
    setNotice(null);
    setPassword("");
    setConfirmPassword("");
    setAcceptTerms(false);
    setAcceptMarketing(false);

  };

  const handleSubmit = async () => {
    setNotice(null);

    // 1) ตรวจข้อมูลก่อนส่ง
    const cleanPhone = normalizeThaiPhone(phone);
    if (!cleanPhone) {
      setNotice({ type: "error", text: "กรุณากรอกเบอร์มือถือ 10 หลัก เช่น 0812345678" });
      return;
    }
    if (password.length < 6) {
      setNotice({ type: "error", text: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร" });
      return;
    }
    if (isRegister && password !== confirmPassword) {
      if (isRegister && !acceptTerms) {
  setNotice({
    type: "error",
    text: "กรุณายอมรับข้อกำหนดการใช้งานและนโยบายความเป็นส่วนตัวก่อนสมัครสมาชิก",
  });
  return;
}

      setNotice({ type: "error", text: "รหัสผ่านทั้ง 2 ช่องไม่ตรงกัน" });
      return;
    }

    // 2) ส่งข้อมูลไป Supabase
    setLoading(true);
    const email = phoneToEmail(cleanPhone);

    try {
      if (isRegister) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
  data: {
    phone: cleanPhone,
    terms_version: TERMS_VERSION,                  // เวอร์ชันเงื่อนไขที่ยอมรับ
    terms_accepted_at: new Date().toISOString(),   // เวลาที่กดยอมรับ
    marketing_consent: acceptMarketing,            // ยินยอมรับข่าวสารหรือไม่
    marketing_consent_at: acceptMarketing ? new Date().toISOString() : null,
  },
},

        });
        if (error) throw error;

        // ไม่มี session แปลว่า Supabase ยังเปิด Confirm email อยู่
        if (!data.session) {
          setNotice({ type: "error", text: "สมัครแล้วแต่เข้าระบบไม่ได้ เพราะ Supabase ยังเปิด Confirm email อยู่" });
          setLoading(false);
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }

      // 3) สำเร็จ → พาไปหน้าแรก
      setNotice({
        type: "success",
        text: isRegister ? "สมัครสมาชิกสำเร็จ! กำลังพาไปหน้าแรก..." : "เข้าสู่ระบบสำเร็จ! กำลังพาไปหน้าแรก...",
      });
      setTimeout(() => router.replace("/home"), 800);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setNotice({ type: "error", text: toThaiError(message) });
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <Link href="/" className={styles.backLink}>
        ← กลับหน้าแรก
      </Link>

      <div className={styles.card}>
        <div className={styles.logo}>🌾</div>
        <h1 className={styles.title}>{isRegister ? "สมัครสมาชิกไร่แชร์" : "เข้าสู่ระบบไร่แชร์"}</h1>
        <p className={styles.subtitle}>ใช้เบอร์มือถือและรหัสผ่าน ไม่ต้องใช้อีเมล</p>

        {/* แท็บสลับ เข้าสู่ระบบ / สมัครสมาชิก */}
        <div className={styles.tabs}>
          <button
            type="button"
            className={`${styles.tab} ${!isRegister ? styles.tabActive : ""}`}
            onClick={() => switchMode("login")}
          >
            เข้าสู่ระบบ
          </button>
          <button
            type="button"
            className={`${styles.tab} ${isRegister ? styles.tabActive : ""}`}
            onClick={() => switchMode("register")}
          >
            สมัครสมาชิก
          </button>
        </div>

        <form
          className={styles.form}
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
        >
          <div className={styles.field}>
            <label htmlFor="phone" className={styles.label}>เบอร์มือถือ</label>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="0812345678"
              maxLength={15}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={styles.input}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="password" className={styles.label}>รหัสผ่าน</label>
            <div className={styles.passwordBox}>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={styles.input}
                required
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "ซ่อน" : "แสดง"}
              </button>
            </div>
          </div>

          {isRegister && (
            <div className={styles.field}>
              <label htmlFor="confirm" className={styles.label}>ยืนยันรหัสผ่าน</label>
              <input
                id="confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="พิมพ์รหัสผ่านอีกครั้ง"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={styles.input}
                required
              />
            </div>
          )}
          
          {isRegister && (
  <div className={styles.consentBox}>
    <label className={styles.checkRow}>
      <input
        type="checkbox"
        className={styles.checkbox}
        checked={acceptTerms}
        onChange={(e) => setAcceptTerms(e.target.checked)}
      />
      <span>
        ข้าพเจ้าได้อ่านและยอมรับ{" "}
        <Link href="/terms" target="_blank" className={styles.consentLink}>
          ข้อกำหนดการใช้งาน
        </Link>{" "}
        และรับทราบ{" "}
        <Link href="/privacy" target="_blank" className={styles.consentLink}>
          นโยบายความเป็นส่วนตัว
        </Link>{" "}
        <span className={styles.required}>*</span>
      </span>
    </label>

    <label className={styles.checkRow}>
      <input
        type="checkbox"
        className={styles.checkbox}
        checked={acceptMarketing}
        onChange={(e) => setAcceptMarketing(e.target.checked)}
      />
      <span>ยินยอมรับข่าวสารและโปรโมชันจากไร่แชร์ (ไม่บังคับ)</span>
    </label>
  </div>
)}
          {notice && (
            <p className={notice.type === "error" ? styles.error : styles.success}>
              {notice.text}
            </p>
          )}

          <button type="submit" className={styles.submit} disabled={loading}>
            {loading ? "กำลังดำเนินการ..." : isRegister ? "สมัครสมาชิก" : "เข้าสู่ระบบ"}
          </button>
        </form>
      </div>
    </div>
  );
}
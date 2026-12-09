"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { emailToPhone, formatThaiPhone } from "../lib/phone";

const boxStyle: CSSProperties = {
  position: "fixed",
  top: 16,
  right: 16,
  zIndex: 1000,
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: 6,
  borderRadius: 999,
  background: "rgba(255, 255, 255, 0.95)",
  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.2)",
};

const buttonStyle: CSSProperties = {
  padding: "10px 18px",
  border: "none",
  borderRadius: 999,
  background: "#0f8a73",
  color: "#fff",
  fontFamily: "inherit",
  fontSize: 14,
  fontWeight: 700,
  textDecoration: "none",
  cursor: "pointer",
};

export default function AuthStatus() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // เช็กสถานะตอนเปิดหน้า
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setReady(true);
    });

    // อัปเดตอัตโนมัติเมื่อเข้า/ออกจากระบบ
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  if (!ready) return null;

  return (
    <div style={boxStyle}>
      {user ? (
        <>
          <span style={{ paddingLeft: 12, fontWeight: 600, color: "#0f3d33" }}>
            👤 {formatThaiPhone(emailToPhone(user.email))}
          </span>
          <button style={buttonStyle} onClick={() => supabase.auth.signOut()}>
            ออกจากระบบ
          </button>
        </>
      ) : (
        <Link href="/login" style={buttonStyle}>
          เข้าสู่ระบบ
        </Link>
      )}
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IBM_Plex_Sans_Thai } from "next/font/google";
import dynamic from "next/dynamic";
import { supabase } from "../lib/supabase";
import styles from "./sugarcane.module.css";

const LocationPicker = dynamic(() => import("./SugarcaneMap"), {
  ssr: false,
  loading: () => <div className={styles.mapBox} />,
});

const font = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});

type LatLng = { lat: number; lng: number };
const SAKAEO_CENTER: LatLng = { lat: 13.8053, lng: 102.0645 };

type LeafItem = {
  id: string;
  owner_name: string;
  phone: string;
  quantity: number;
  price: number;
  condition: string;
  province: string;
  district: string;
  lat: number;
  lng: number;
  images: string[];
};

export default function SugarcanePage() {
  const router = useRouter();
  const [mode, setMode] = useState<"list" | "add">("list");
  const [items, setItems] = useState<LeafItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState("ใบแห้งอัดก้อน");
  const [province, setProvince] = useState("สระแก้ว");
  const [district, setDistrict] = useState("");
  const [coords, setCoords] = useState<LatLng | null>(SAKAEO_CENTER);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchItems();
  }, []);

  async function fetchItems() {
    const { data, error } = await supabase
      .from("sugarcane_leaves")
      .select("*")
      .eq("status", "active")
      .order("created_at", { ascending: false });

    if (!error && data) setItems(data);
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      alert("กรุณาเข้าสู่ระบบก่อนลงทะเบียน");
      router.push("/login");
      return;
    }

    if (!ownerName || !phone || !quantity || !price || !district) {
      alert("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    setSubmitting(true);
    const user = sessionData.session.user;

    const { error } = await supabase.from("sugarcane_leaves").insert({
      user_id: user.id,
      owner_name: ownerName,
      phone,
      quantity: Number(quantity),
      price: Number(price),
      condition,
      province,
      district,
      lat: coords?.lat || SAKAEO_CENTER.lat,
      lng: coords?.lng || SAKAEO_CENTER.lng,
      images: [],
    });

    setSubmitting(false);

    if (error) {
      alert("เกิดข้อผิดพลาด: " + error.message);
    } else {
      alert("ลงทะเบียนประกาศขายใบอ้อยสำเร็จ!");
      setMode("list");
      fetchItems();
    }
  }

  return (
    <div className={`${font.className} ${styles.shell}`}>
      <header className={styles.topbar}>
        <Link href="/home" className={styles.backBtn} aria-label="กลับหน้าแรก">
          ←
        </Link>
        <h1 className={styles.topTitle}>ตลาดซื้อ-ขายใบอ้อย</h1>
        <div style={{ width: 40 }} />
      </header>

      <main className={styles.main}>
        {mode === "list" ? (
          <>
            <div className={styles.headerRow}>
              <div>
                <h2 className={styles.sectionTitle} style={{ margin: 0 }}>ใบอ้อยพร้อมจำหน่าย</h2>
                <p style={{ margin: "2px 0 0", fontSize: 13, color: "#6b7280" }}>พบ {items.length} ประกาศในระบบ</p>
              </div>
              <button type="button" className={styles.addBtn} onClick={() => setMode("add")}>
                + ลงประกาศขาย
              </button>
            </div>

            {loading ? (
              <p style={{ textAlign: "center", padding: 40, color: "#6b7280" }}>กำลังโหลดข้อมูล...</p>
            ) : items.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 20px", background: "#fff", borderRadius: 16, border: "1px solid #e5e7eb" }}>
                <p style={{ margin: "0 0 12px", color: "#6b7280" }}>ยังไม่มีประกาศขายใบอ้อยในขณะนี้</p>
                <button type="button" className={styles.addBtn} onClick={() => setMode("add")}>
                  + ลงประกาศขายคันแรก
                </button>
              </div>
            ) : (
              <div className={styles.grid}>
                {items.map((item) => (
                  <article key={item.id} className={styles.card}>
                    <div className={styles.cardBody}>
                      <span className={styles.badge}>{item.condition}</span>
                      <h3 className={styles.cardTitle}>{item.quantity} ตัน</h3>
                      <p className={styles.cardSub}>
                        {item.owner_name} · อ.{item.district} จ.{item.province}
                      </p>
                    </div>
                    <div className={styles.cardFooter}>
                      <span className={styles.price}>
                        ฿{item.price.toLocaleString()}{" "}
                        <span style={{ fontSize: 12, fontWeight: 400, color: "#6b7280" }}>/ ตัน</span>
                      </span>
                      <a href={`tel:${item.phone}`} className={styles.contactBtn}>
                        โทร {item.phone}
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className={styles.formCard}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 className={styles.sectionTitle} style={{ margin: 0 }}>ลงทะเบียนขายใบอ้อย</h2>
              <button
                type="button"
                onClick={() => setMode("list")}
                style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontWeight: 600 }}
              >
                ✕ ยกเลิก
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.fieldGroup}>
                <label className={styles.label}>ชื่อผู้ขาย / ชื่อไร่</label>
                <input
                  className={styles.input}
                  placeholder="เช่น ไร่สระแก้วพัฒนา"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  required
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.label}>เบอร์โทรศัพท์ติดต่อ</label>
                <input
                  className={styles.input}
                  placeholder="เช่น 0812345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <div className={styles.row2}>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>ปริมาณ (ตัน)</label>
                  <input
                    type="number"
                    className={styles.input}
                    placeholder="เช่น 25"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>ราคา (บาท/ตัน)</label>
                  <input
                    type="number"
                    className={styles.input}
                    placeholder="เช่น 1200"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.label}>สภาพใบอ้อย</label>
                <select
                  className={styles.select}
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                >
                  <option value="ใบแห้งอัดก้อน">ใบแห้งอัดก้อน</option>
                  <option value="ใบแห้งกองรวม (ยังไม่อัดก้อน)">ใบแห้งกองรวม (ยังไม่อัดก้อน)</option>
                  <option value="ใบสด">ใบสด</option>
                </select>
              </div>

              <div className={styles.row2}>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>อำเภอ</label>
                  <input
                    className={styles.input}
                    placeholder="เช่น วัฒนานคร"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    required
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>จังหวัด</label>
                  <input
                    className={styles.input}
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.label}>ปักหมุดจุดกองใบอ้อย / แปลง *</label>
                <LocationPicker value={coords} onChange={setCoords} />
              </div>

              <button type="submit" className={styles.submitBtn} disabled={submitting}>
                {submitting ? "กำลังบันทึก..." : "ยืนยันลงประกาศขาย"}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
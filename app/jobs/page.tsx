"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IBM_Plex_Sans_Thai } from "next/font/google";
import { supabase } from "../lib/supabase";
import styles from "./jobs.module.css";

const font = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});

type JobType = "driver" | "baler";

type JobItem = {
  id: string;
  job_type: JobType;
  title: string;
  name: string;
  phone: string;
  rate: string;
  province: string;
  district: string;
  details: string;
};

/* ไอคอน SVG */
const ICONS = {
  driver: ["M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M22 21v-2a4 4 0 0 0-3-3.87", "M16 3.13a4 4 0 0 1 0 7.75"],
  baler: ["m10 11 11 .9a1 1 0 0 1 .8 1.1l-.665 4.158a1 1 0 0 1-.988.842H20", "M16 18h-5", "M18 5a1 1 0 0 0-1 1v5.573", "M3 4h8.129a1 1 0 0 1 .99.863L13 11.246", "M4 11V4", "M7 15h.01", "M8 10.1V4", "M18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z", "M7 20a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z"],
};

export default function JobsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<JobType | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [items, setItems] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);

  // ฟอร์มลงประกาศ
  const [title, setTitle] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [rate, setRate] = useState("");
  const [province, setProvince] = useState("สระแก้ว");
  const [district, setDistrict] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (activeTab) {
      fetchJobs(activeTab);
    }
  }, [activeTab]);

  async function fetchJobs(type: JobType) {
    setLoading(true);
    const { data, error } = await supabase
      .from("job_listings")
      .select("*")
      .eq("job_type", type)
      .eq("status", "active")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setItems(data);
    }
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTab) return;

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      alert("กรุณาเข้าสู่ระบบก่อนลงประกาศ");
      router.push("/login");
      return;
    }

    if (!title || !name || !phone || !rate || !district) {
      alert("กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน");
      return;
    }

    setSubmitting(true);
    const user = sessionData.session.user;

    const { error } = await supabase.from("job_listings").insert({
      user_id: user.id,
      job_type: activeTab,
      title,
      name,
      phone,
      rate,
      province,
      district,
      details,
    });

    setSubmitting(false);

    if (error) {
      alert("เกิดข้อผิดพลาด: " + error.message);
    } else {
      alert("ลงประกาศสำเร็จ!");
      setIsAdding(false);
      setTitle("");
      setDetails("");
      fetchJobs(activeTab);
    }
  }

  return (
    <div className={`${font.className} ${styles.shell}`}>
      <header className={styles.topbar}>
        <Link
          href={activeTab ? "#" : "/home"}
          onClick={(e) => {
            if (isAdding) {
              e.preventDefault();
              setIsAdding(false);
            } else if (activeTab) {
              e.preventDefault();
              setActiveTab(null);
            }
          }}
          className={styles.backBtn}
          aria-label="ย้อนกลับ"
        >
          ←
        </Link>
        <h1 className={styles.topTitle}>
          {activeTab === "driver"
            ? "ตลาดคนขับรถเกษตร"
            : activeTab === "baler"
            ? "บริการรับอัดใบอ้อย"
            : "ศูนย์รวมงานจ้างเกษตร"}
        </h1>
        <div style={{ width: 40 }} />
      </header>

      <main className={styles.main}>
        {!activeTab ? (
          /* สี่เหลี่ยม 2 อันแรก */
          <div className={styles.heroGrid}>
            <div className={styles.heroCard} onClick={() => setActiveTab("driver")}>
              <div className={styles.heroIconWrap}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d={ICONS.driver[0]} /><path d={ICONS.driver[1]} /><path d={ICONS.driver[2]} /><path d={ICONS.driver[3]} />
                </svg>
              </div>
              <h2 className={styles.heroTitle}>1. คนขับรถ</h2>
              <p className={styles.heroDesc}>หาคนขับรถไถ รถเกี่ยว รถบรรทุก มืออาชีพ หรือประกาศหาคนขับรถในพื้นที่ของคุณ</p>
              <span className={styles.heroAction}>ดูประกาศคนขับรถ →</span>
            </div>

            <div className={styles.heroCard} onClick={() => setActiveTab("baler")}>
              <div className={styles.heroIconWrap}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d={ICONS.baler[0]} /><path d={ICONS.baler[1]} /><path d={ICONS.baler[2]} />
                </svg>
              </div>
              <h2 className={styles.heroTitle}>2. รับอัดใบอ้อย</h2>
              <p className={styles.heroDesc}>บริการรับจ้างอัดก้อนใบอ้อย รถอัดฟาง พร้อมให้บริการในแปลงเกษตรของคุณ</p>
              <span className={styles.heroAction}>ดูบริการรับอัดใบอ้อย →</span>
            </div>
          </div>
        ) : isAdding ? (
          /* ฟอร์มลงประกาศ */
          <div className={styles.formCard}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 className={styles.sectionTitle} style={{ margin: 0 }}>
                {activeTab === "driver" ? "ลงประกาศหาคนขับ/รับจ้างขับรถ" : "ลงประกาศบริการรับอัดใบอ้อย"}
              </h2>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontWeight: 600 }}
              >
                ✕ ยกเลิก
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.fieldGroup}>
                <label className={styles.label}>หัวข้อประกาศ</label>
                <input
                  className={styles.input}
                  placeholder={activeTab === "driver" ? "เช่น รับจ้างขับรถเกี่ยวข้าว โซนสระแก้ว" : "เช่น รับจ้างอัดใบอ้อยเหมาไร่ละ 300"}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className={styles.row2}>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>ชื่อผู้ติดต่อ</label>
                  <input
                    className={styles.input}
                    placeholder="เช่น ช่างสมชาย"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>เบอร์โทรศัพท์</label>
                  <input
                    className={styles.input}
                    placeholder="0812345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.row2}>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>อัตราค่าจ้าง</label>
                  <input
                    className={styles.input}
                    placeholder="เช่น 500 บาท/ไร่ หรือ 15,000/เดือน"
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    required
                  />
                </div>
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
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.label}>รายละเอียดเพิ่มเติม</label>
                <textarea
                  className={styles.textarea}
                  rows={3}
                  placeholder="ระบุประสบการณ์ เงื่อนไข หรือพื้นที่ให้บริการ"
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                />
              </div>

              <button type="submit" className={styles.submitBtn} disabled={submitting}>
                {submitting ? "กำลังบันทึก..." : "ยืนยันลงประกาศ"}
              </button>
            </form>
          </div>
        ) : (
          /* แสดงรายการตามหมวดที่เลือก */
          <>
            <div className={styles.headerRow}>
              <div>
                <h2 className={styles.sectionTitle}>
                  {activeTab === "driver" ? "รายชื่อคนขับรถและผู้รับจ้าง" : "บริการรับอัดใบอ้อย"}
                </h2>
                <p style={{ margin: "2px 0 0", fontSize: 13, color: "#6b7280" }}>พบ {items.length} ประกาศ</p>
              </div>
              <button type="button" className={styles.addBtn} onClick={() => setIsAdding(true)}>
                + ลงประกาศ
              </button>
            </div>

            {loading ? (
              <p style={{ textAlign: "center", padding: 40, color: "#6b7280" }}>กำลังโหลด...</p>
            ) : items.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 20px", background: "#fff", borderRadius: 16, border: "1px solid #e5e7eb" }}>
                <p style={{ margin: "0 0 12px", color: "#6b7280" }}>ยังไม่มีประกาศในหมวดนี้</p>
                <button type="button" className={styles.addBtn} onClick={() => setIsAdding(true)}>
                  + ลงประกาศคนแรก
                </button>
              </div>
            ) : (
              <div className={styles.listGrid}>
                {items.map((item) => (
                  <div key={item.id} className={styles.card}>
                    <div className={styles.cardTop}>
                      <div>
                        <h3 className={styles.cardTitle}>{item.title}</h3>
                        <p className={styles.cardSub}>
                          {item.name} · อ.{item.district} จ.{item.province}
                        </p>
                      </div>
                      <span className={styles.cardRate}>{item.rate}</span>
                    </div>
                    {item.details && <p className={styles.cardDetails}>{item.details}</p>}
                    <div className={styles.cardFooter}>
                      <span style={{ fontSize: 13, color: "#6b7280" }}>โทรติดต่อได้ทันที</span>
                      <a href={`tel:${item.phone}`} className={styles.contactBtn}>
                        📞 โทร {item.phone}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
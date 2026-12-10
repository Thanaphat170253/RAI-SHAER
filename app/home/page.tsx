"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IBM_Plex_Sans_Thai } from "next/font/google";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { emailToPhone, formatThaiPhone } from "../lib/phone";
import styles from "./home.module.css";

const font = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});

/* ---------- ไอคอน SVG ---------- */
type IconName =
  | "home" | "pin" | "bell" | "user" | "search" | "filter" | "users"
  | "clipboard" | "briefcase" | "shield" | "phone" | "star"
  | "chevronRight" | "chevronDown" | "logout" | "tractor" | "plus";

const ICONS: Record<IconName, string[]> = {
  home: ["M3 10.5 12 3l9 7.5", "M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"],
  pin: ["M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z", "M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"],
  bell: ["M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9", "M10.3 21a1.94 1.94 0 0 0 3.4 0"],
  user: ["M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2", "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"],
  search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z", "m21 21-4.3-4.3"],
  filter: ["M4 21v-7", "M4 10V3", "M12 21v-9", "M12 8V3", "M20 21v-5", "M20 12V3", "M1 14h6", "M9 8h6", "M17 16h6"],
  users: [
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
    "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
    "M22 21v-2a4 4 0 0 0-3-3.87",
    "M16 3.13a4 4 0 0 1 0 7.75",
  ],
  clipboard: [
    "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2",
    "M9 2h6v4H9z",
    "M9 12h6",
    "M9 16h6",
  ],
  briefcase: [
    "M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z",
    "M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16",
  ],
  shield: ["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z", "m9 12 2 2 4-4"],
  phone: [
    "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z",
  ],
  star: ["M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z"],
  chevronRight: ["m9 18 6-6-6-6"],
  chevronDown: ["m6 9 6 6 6-6"],
  logout: ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", "m16 17 5-5-5-5", "M21 12H9"],
  tractor: [
    "m10 11 11 .9a1 1 0 0 1 .8 1.1l-.665 4.158a1 1 0 0 1-.988.842H20",
    "M16 18h-5",
    "M18 5a1 1 0 0 0-1 1v5.573",
    "M3 4h8.129a1 1 0 0 1 .99.863L13 11.246",
    "M4 11V4",
    "M7 15h.01",
    "M8 10.1V4",
    "M18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
    "M7 20a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z",
  ],
  plus: ["M12 5v14", "M5 12h14"],
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === "star" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/* ---------- ชนิดข้อมูล ---------- */
type Tab = "home" | "map" | "alerts" | "me";

type Vehicle = {
  id: string;
  name: string;
  type: string;
  provider: string;
  rating: number;
  reviews: number;
  location: string;
  price: number;
  unit: string;
  available: boolean;
  image?: string;
};

const CATEGORIES: { label: string; icon: IconName; href?: string }[] = [
  { label: "ผู้ให้เช่า", icon: "users", href: "/provider" },
  { label: "รับซื้อใบอ้อย", icon: "clipboard" , href: "/sugarcane" },
  { label: "จ้างงาน", icon: "briefcase" , href: "/jobs"},
  { label: "ประกัน", icon: "shield" , href: "/insurance" },
  { label: "เบอร์โทร", icon: "phone" , href: "/contacts" },
];

const TYPES = ["ทั้งหมด", "รถไถ", "รถเกี่ยวข้าว", "รถดำนา", "โดรนพ่นยา", "รถบรรทุก", "อื่นๆ"];

const NAV: { id: Tab; label: string; icon: IconName }[] = [
  { id: "home", label: "หน้าแรก", icon: "home" },
  { id: "map", label: "ตำแหน่งรถ", icon: "pin" },
  { id: "alerts", label: "แจ้งเตือน", icon: "bell" },
  { id: "me", label: "ฉัน", icon: "user" },
];

function greetingText() {
  const h = new Date().getHours();
  if (h < 12) return "สวัสดีตอนเช้า";
  if (h < 17) return "สวัสดีตอนบ่าย";
  return "สวัสดีตอนเย็น";
}

function VehicleImage({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={styles.mediaFallback}>
        <Icon name="tractor" size={56} />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={styles.mediaImg} onError={() => setFailed(true)} />
  );
}

/* ---------- หน้าหลัก ---------- */
export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState<Tab>("home");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("ทั้งหมด");
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loadingVehicles, setLoadingVehicles] = useState(true);

  // ตรวจสอบการล็อกอิน + ดึงข้อมูลรถจาก Supabase
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace("/login");
        return;
      }
      setUser(data.session.user);
      setChecking(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/login");
    });

    // ดึงรถจากตาราง rental_vehicles
    async function fetchVehicles() {
      const { data: rows, error } = await supabase
        .from("rental_vehicles")
        .select("*")
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (!error && rows) {
        const mapped: Vehicle[] = rows.map((v) => ({
          id: v.id,
          name: [v.brand, v.model].filter(Boolean).join(" "),
          type: v.type,
          provider: v.owner_name,
          rating: 5.0,
          reviews: 0,
          location: [v.district && `อ.${v.district}`, v.province].filter(Boolean).join(" "),
          price: Number(v.price),
          unit: v.price_unit,
          available: v.is_available,
          image: v.images?.[0] || "",
        }));
        setVehicles(mapped);
      }
      setLoadingVehicles(false);
    }

    fetchVehicles();

    return () => data.subscription.unsubscribe();
  }, [router]);

  // กรองตามคำค้นหาและประเภทรถ
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter((v) => {
      const matchType = type === "ทั้งหมด" || v.type === type;
      const matchQuery =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.location.includes(q) ||
        v.provider.includes(q);
      return matchType && matchQuery;
    });
  }, [vehicles, query, type]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  if (checking) return <div className={styles.loading}>กำลังโหลด...</div>;

  const phoneText = formatThaiPhone(emailToPhone(user?.email));

  return (
    <div className={`${font.className} ${styles.shell}`}>
      {/* เมนู: มือถือ = แถบล่าง / โน้ตบุ๊ก = แถบซ้าย */}
      <nav className={styles.nav}>
        <div className={styles.brand}>
          <div className={styles.brandMark}>
            <Icon name="tractor" size={22} />
          </div>
          <div>
            <p className={styles.brandName}>ไร่แชร์</p>
            <p className={styles.brandSub}>RAI SHARE</p>
          </div>
        </div>

        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`${styles.navItem} ${tab === item.id ? styles.navActive : ""}`}
            onClick={() => setTab(item.id)}
          >
            <span className={styles.navIconWrap}>
              <Icon name={item.icon} size={20} />
            </span>
            <span>{item.label}</span>
          </button>
        ))}

        <div className={styles.sideUser}>
          <div className={styles.sideAvatar}>
            <Icon name="user" size={18} />
          </div>
          <div className={styles.sideInfo}>
            <p className={styles.sideName}>{phoneText}</p>
            <p className={styles.sideRole}>สมาชิกไร่แชร์</p>
          </div>
          <button type="button" className={styles.sideLogout} onClick={handleLogout} aria-label="ออกจากระบบ">
            <Icon name="logout" size={18} />
          </button>
        </div>
      </nav>

      <main className={styles.main}>
        {tab === "home" && (
          <>
            {/* ส่วนหัว */}
            <header className={styles.topbar}>
              <div>
                <p className={styles.greetingSmall}>{greetingText()}</p>
                <h1 className={styles.greeting}>{phoneText}</h1>
              </div>
              <div className={styles.topActions}>
                <button type="button" className={styles.location}>
                  <Icon name="pin" size={16} />
                  สระแก้ว
                  <Icon name="chevronDown" size={16} />
                </button>
                <button type="button" className={styles.iconBtn} aria-label="แจ้งเตือน" onClick={() => setTab("alerts")}>
                  <Icon name="bell" size={20} />
                  <span className={styles.dot} />
                </button>
              </div>
            </header>

            {/* 1. ค้นหา */}
            <div className={styles.searchRow}>
              <label className={styles.searchBar}>
                <Icon name="search" size={20} />
                <input
                  className={styles.searchInput}
                  placeholder="ค้นหารถ ผู้ให้บริการ หรืออำเภอ"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <button type="button" className={styles.filterBtn} aria-label="ตัวกรอง">
                <Icon name="filter" size={20} />
              </button>
            </div>

            {/* 2. หมวดหมู่ */}
            <div className={styles.categories}>
              {CATEGORIES.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  className={styles.category}
                  onClick={() => c.href && router.push(c.href)}
                >
                  <span className={styles.categoryIcon}>
                    <Icon name={c.icon} size={24} />
                  </span>
                  <span className={styles.categoryLabel}>{c.label}</span>
                </button>
              ))}
            </div>

            {/* 3. แบนเนอร์ */}
            <section className={styles.banner}>
              <div className={styles.bannerContent}>
                <span className={styles.bannerTag}>โปรโมชันประจำฤดูกาล</span>
                <h2 className={styles.bannerTitle}>จองรถไถล่วงหน้า 7 วัน รับส่วนลด 10%</h2>
                <p className={styles.bannerText}>สำหรับการจองตั้งแต่ 5 ไร่ขึ้นไป · ถึง 31 ธ.ค. 2569</p>
                <button type="button" className={styles.bannerBtn}>
                  ดูรายละเอียด <Icon name="chevronRight" size={16} />
                </button>
              </div>
              <div className={styles.bannerArt}>
                <Icon name="tractor" size={120} />
              </div>
            </section>
            <div className={styles.dots}>
              <span className={styles.dotActive} />
              <span />
              <span />
            </div>

            {/* 4. รายการรถ */}
            <div className={styles.sectionHead}>
              <div>
                <h2 className={styles.sectionTitle}>รถพร้อมให้บริการใกล้คุณ</h2>
                <p className={styles.sectionSub}>
                  {loadingVehicles ? "กำลังโหลด..." : `พบ ${results.length} รายการ`}
                </p>
              </div>
              <Link href="/provider" className={styles.seeAll}>
                <Icon name="plus" size={16} /> ลงทะเบียนเพิ่มรถ
              </Link>
            </div>

            <div className={styles.chips}>
              {TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`${styles.chip} ${type === t ? styles.chipActive : ""}`}
                  onClick={() => setType(t)}
                >
                  {t}
                </button>
              ))}
            </div>

            {loadingVehicles ? (
              <p className={styles.empty}>กำลังโหลดข้อมูลรถ...</p>
            ) : results.length === 0 ? (
              <div className={styles.empty}>
                <p>ยังไม่มีรถที่ลงทะเบียนในระบบ</p>
                <Link href="/provider" style={{ color: "#0b6e4f", fontWeight: 600, marginTop: 8, display: "inline-block" }}>
                  + คลิกที่นี่เพื่อลงทะเบียนรถคันแรกของคุณ
                </Link>
              </div>
            ) : (
              <div className={styles.grid}>
                {results.map((v) => (
                  <article key={v.id} className={styles.card}>
                    <div className={styles.cardMedia}>
                      <VehicleImage src={v.image} alt={v.name} />
                      <span className={`${styles.status} ${v.available ? styles.statusOn : styles.statusOff}`}>
                        {v.available ? "ว่าง" : "ติดจอง"}
                      </span>
                    </div>
                    <div className={styles.cardBody}>
                      <p className={styles.cardType}>{v.type}</p>
                      <h3 className={styles.cardName}>{v.name}</h3>
                      <p className={styles.cardProvider}>{v.provider}</p>
                      <div className={styles.cardMeta}>
                        <span className={`${styles.metaItem} ${styles.rating}`}>
                          <Icon name="star" size={14} />
                          {v.rating.toFixed(1)} <span>({v.reviews} รีวิว)</span>
                        </span>
                        <span className={styles.metaItem}>
                          <Icon name="pin" size={14} />
                          {v.location}
                        </span>
                      </div>
                      <div className={styles.cardFooter}>
                        <p className={styles.price}>
                          ฿{v.price.toLocaleString()} <span>/{v.unit}</span>
                        </p>
                        <button type="button" className={styles.bookBtn} disabled={!v.available}>
                          {v.available ? "จอง" : "เต็ม"}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "me" && (
          <div className={styles.panel}>
            <div className={styles.profileHead}>
              <div className={styles.avatar}>
                <Icon name="user" size={28} />
              </div>
              <div>
                <p className={styles.profileName}>{phoneText}</p>
                <p className={styles.profileSub}>สมาชิกไร่แชร์</p>
              </div>
            </div>

            <div className={styles.menuList}>
              <Link href="/provider" className={styles.menuItem}>
                <Icon name="tractor" />
                ลงทะเบียนเพิ่มรถ
                <Icon name="chevronRight" size={18} />
              </Link>
              <Link href="/booking" className={styles.menuItem}>
                <Icon name="clipboard" />
                ประวัติการจอง
                <Icon name="chevronRight" size={18} />
              </Link>
              <Link href="/terms" className={styles.menuItem}>
                <Icon name="briefcase" />
                ข้อกำหนดการใช้งาน
                <Icon name="chevronRight" size={18} />
              </Link>
              <Link href="/privacy" className={styles.menuItem}>
                <Icon name="shield" />
                นโยบายความเป็นส่วนตัว
                <Icon name="chevronRight" size={18} />
              </Link>
            </div>

            <button type="button" className={styles.logout} onClick={handleLogout}>
              <Icon name="logout" size={18} />
              ออกจากระบบ
            </button>
          </div>
        )}

        {(tab === "map" || tab === "alerts") && (
          <div className={`${styles.panel} ${styles.emptyState}`}>
            <div className={styles.avatar}>
              <Icon name={tab === "map" ? "pin" : "bell"} size={28} />
            </div>
            <h2>{tab === "map" ? "ตำแหน่งรถ" : "การแจ้งเตือน"}</h2>
            <p>{tab === "map" ? "แผนที่แสดงตำแหน่งรถจะเปิดให้บริการเร็วๆ นี้" : "ยังไม่มีการแจ้งเตือนใหม่"}</p>
          </div>
        )}
      </main>
    </div>
  );
}
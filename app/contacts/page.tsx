"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { IBM_Plex_Sans_Thai } from "next/font/google";
import styles from "./contacts.module.css";

const font = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});

type Contact = {
  id: string;
  name: string;
  phone: string;
  displayPhone: string;
  category: string;
  letter: string; // สำหรับจัดกลุ่ม
};

const CONTACTS: Contact[] = [
  {
    id: "1",
    name: "กรมป่าไม้ (ส่วนกลาง กรุงเทพฯ)",
    phone: "025614292",
    displayPhone: "02-561-4292-3",
    category: "หน่วยงานราชการ",
    letter: "ก",
  },
  {
    id: "2",
    name: "สายด่วนกรมป่าไม้",
    phone: "1310",
    displayPhone: "1310 กด 3",
    category: "สายด่วน",
    letter: "ก",
  },
  {
    id: "3",
    name: "กู้ภัยฉุกเฉินการแพทย์",
    phone: "1669",
    displayPhone: "1669",
    category: "ฉุกเฉิน",
    letter: "ก",
  },
  {
    id: "4",
    name: "แอดมินระบบ ไร่แชร์",
    phone: "0890000000",
    displayPhone: "089-000-0000",
    category: "ผู้ดูแลระบบ",
    letter: "แ",
  },
  {
    id: "5",
    name: "กรมชลประทาน สายด่วน",
    phone: "1460",
    displayPhone: "1460",
    category: "หน่วยงานราชการ",
    letter: "ก",
  },
  {
    id: "6",
    name: "กรมส่งเสริมการเกษตร",
    phone: "025790141",
    displayPhone: "02-579-0141",
    category: "หน่วยงานราชการ",
    letter: "ก",
  },
  {
    id: "7",
    name: "ศูนย์ปลอดภัยคมนาคม",
    phone: "1356",
    displayPhone: "1356",
    category: "ฉุกเฉิน",
    letter: "ศ",
  },
  {
    id: "8",
    name: "สถานีตำรวจภูธรท้องที่",
    phone: "191",
    displayPhone: "191",
    category: "ฉุกเฉิน",
    letter: "ส",
  },
];

const ALPHABET = ["ก", "จ", "ช", "ต", "ท", "บ", "ป", "ร", "ล", "ศ", "ส", "แ", "ฮ"];

/* ---------- ไอคอน SVG ---------- */
const ICONS = {
  back: ["m15 18-6-6 6-6"],
  search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z", "m21 21-4.3-4.3"],
  phone: [
    "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z",
  ],
};

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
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

export default function ContactsPage() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CONTACTS;
    return CONTACTS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.displayPhone.includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [query]);

  // จัดกลุ่มตามตัวอักษร
  const grouped = useMemo(() => {
    const map: Record<string, Contact[]> = {};
    for (const c of filtered) {
      if (!map[c.letter]) map[c.letter] = [];
      map[c.letter].push(c);
    }
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b, "th"));
  }, [filtered]);

  return (
    <div className={`${font.className} ${styles.shell}`}>
      <header className={styles.topbar}>
        <Link href="/home" className={styles.backBtn} aria-label="กลับหน้าแรก">
          <Icon name="back" size={20} />
        </Link>
        <div>
          <h1 className={styles.topTitle}>รายชื่อเบอร์โทรสำคัญ</h1>
        </div>
      </header>

      <main className={styles.main}>
        {/* ช่องค้นหา */}
        <div className={styles.searchBox}>
          <Icon name="search" size={18} />
          <input
            className={styles.searchInput}
            placeholder="ค้นหาชื่อหน่วยงาน หรือเบอร์โทร"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {/* รายการเบอร์โทร */}
        {grouped.length === 0 ? (
          <p className={styles.empty}>ไม่พบรายชื่อที่ค้นหา</p>
        ) : (
          grouped.map(([letter, items]) => (
            <div key={letter} id={`group-${letter}`} className={styles.group}>
              <h2 className={styles.groupLetter}>{letter}</h2>
              <div className={styles.cardList}>
                {items.map((c) => (
                  <div key={c.id} className={styles.contactCard}>
                    <div className={styles.contactInfo}>
                      <div className={styles.avatar}>{c.name.charAt(0)}</div>
                      <div className={styles.details}>
                        <p className={styles.name}>{c.name}</p>
                        <p className={styles.sub}>
                          {c.displayPhone} · <span style={{ color: "#0b6e4f", fontWeight: 500 }}>{c.category}</span>
                        </p>
                      </div>
                    </div>
                    <a href={`tel:${c.phone}`} className={styles.callBtn}>
                      <Icon name="phone" size={16} /> โทร
                    </a>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </main>

      {/* แถบตัวอักษรด้านขวา */}
      <aside className={styles.alphabetIndex}>
        {ALPHABET.map((l) => (
          <a key={l} href={`#group-${l}`}>
            {l}
          </a>
        ))}
      </aside>
    </div>
  );
}

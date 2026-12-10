"use client";

import { useState } from "react";
import Link from "next/link";
import { IBM_Plex_Sans_Thai } from "next/font/google";
import styles from "./insurance.module.css";

const font = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});

type InsuranceItem = {
  id: string;
  title: string;
  desc: string;
  badge: string;
  badgeType: "rec" | "hot" | "warn";
  icon: keyof typeof ICONS;
  details: string[];
};

/* ---------- ไอคอน SVG ---------- */
const ICONS = {
  back: ["m15 18-6-6 6-6"],
  shield: ["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z", "m9 12 2 2 4-4"],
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
  car: ["M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.5-4.5C15 5.2 14.2 5 13.5 5h-7c-.7 0-1.5.2-2 .5L2 10l-1.5 1.1C-.3 11.3-1 12.1-1 13v3c0 .6.4 1 1 1h2", "M7 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z", "M17 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"],
  coins: ["M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z", "M12 8v8", "M15 10H10.5a1.5 1.5 0 0 0 0 3h3a1.5 1.5 0 0 1 0 3H9"],
  userPlus: ["M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M19 8v6", "M22 11h-6"],
  heart: ["M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"],
  users: ["M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M22 21v-2a4 4 0 0 0-3-3.87", "M16 3.13a4 4 0 0 1 0 7.75"],
  sprout: ["M7 20h10", "M10 20c5.5-2.5.8-6.4 3-13", "M9.5 9.4c1.1.3 2.5-.9 3.5-2.4 1 1.5 2.4 2.7 3.5 2.4", "M12 20v-8"],
  building: ["M4 22h16", "M6 2v20", "M18 2v20", "M10 6h4", "M10 10h4", "M10 14h4", "M10 18h4"],
};

const INSURANCE_LIST: InsuranceItem[] = [
  {
    id: "farmer-pa",
    title: "ประกันอุบัติเหตุเกษตรกร",
    desc: "คุ้มครองอุบัติเหตุขณะทำเกษตรกรรม",
    badge: "แนะนำ",
    badgeType: "rec",
    icon: "shield",
    details: [
      "คุ้มครองค่ารักษาพยาบาลจากอุบัติเหตุสูงสุด 50,000 บาท/ครั้ง",
      "เงินชดเชยกรณีสูญเสียอวัยวะหรือทุพพลภาพสูงสุด 500,000 บาท",
      "เบี้ยประกันเริ่มต้นเพียง 990 บาทต่อปี",
      "สมัครง่าย ไม่ต้องตรวจสุขภาพ",
    ],
  },
  {
    id: "machinery",
    title: "ประกันเครื่องจักรกล",
    desc: "คุ้มครองรถไถ รถเกี่ยว และโดรนเกษตร",
    badge: "ขายดี",
    badgeType: "hot",
    icon: "tractor",
    details: [
      "คุ้มครองความเสียหายจากอุบัติเหตุ ไฟไหม้ หรือโจรกรรม",
      "รวมความรับผิดชอบต่อบุคคลภายนอก",
      "บริการช่วยเหลือฉุกเฉิน 24 ชั่วโมง",
      "เหมาะสำหรับผู้ให้เช่าเครื่องจักรและเกษตรกร",
    ],
  },
  {
    id: "motor",
    title: "รถยนต์ / พ.ร.บ.",
    desc: "ประกันรถยนต์และ พ.ร.บ. ภาคบังคับ",
    badge: "ขายดี",
    badgeType: "hot",
    icon: "car",
    details: [
      "พ.ร.บ. ถูกกฎหมาย ออกกรมธรรม์ทันที",
      "ประกันชั้น 1, 2+, 3+ เบี้ยเบา คุ้มครองคุ้มค่า",
      "มีอู่ในเครือทั่วประเทศ",
      "ผ่อน 0% ได้สูงสุด 6 เดือน",
    ],
  },
  {
    id: "income",
    title: "ชดเชยรายได้",
    desc: "รับเงินชดเชยยามเจ็บป่วยหรือนอนโรงพยาบาล",
    badge: "ยอดฮิต",
    badgeType: "warn",
    icon: "coins",
    details: [
      "ชดเชยรายได้วันละ 1,000 - 3,000 บาท เมื่อนอนโรงพยาบาล",
      "คุ้มครองทั้งโรคภัยและอุบัติเหตุ",
      "เบี้ยประกันคงที่ตลอดอายุสัญญา",
    ],
  },
  {
    id: "pa",
    title: "อุบัติเหตุส่วนบุคคล",
    desc: "คุ้มครอง 24 ชม. ทั่วโลก",
    badge: "แนะนำ",
    badgeType: "rec",
    icon: "userPlus",
    details: [
      "คุ้มครองค่ารักษาพยาบาลจากอุบัติเหตุทุกกรณี",
      "ไม่ต้องสำรองจ่ายเมื่อเข้ารักษากับโรงพยาบาลในเครือ",
      "คุ้มครองการขับขี่หรือโดยสารรถจักรยานยนต์",
    ],
  },
  {
    id: "health",
    title: "สุขภาพและครอบครัว",
    desc: "เหมาจ่ายค่ารักษาพยาบาลผู้ป่วยใน",
    badge: "แนะนำ",
    badgeType: "rec",
    icon: "heart",
    details: [
      "วงเงินค่ารักษาแบบเหมาจ่ายสูงสุด 1,000,000 บาท",
      "ครอบคลุมค่าห้อง ค่าแพทย์ และค่าผ่าตัด",
      "ต่ออายุได้ถึงอายุ 80 ปี",
    ],
  },
  {
    id: "crop",
    title: "ประกันภัยพืชผล",
    desc: "คุ้มครองความเสียหายภัยธรรมชาติ",
    badge: "พิเศษ",
    badgeType: "hot",
    icon: "sprout",
    details: [
      "คุ้มครองความเสียหายจากน้ำท่วม ภัยแล้ง ลมพายุ และแมลงศัตรูพืช",
      "ร่วมโครงการสนับสนุนจากภาครัฐ",
      "ลดความเสี่ยงในการลงทุนทำนาทำไร่",
    ],
  },
  {
    id: "worker",
    title: "แรงงานต่างด้าว",
    desc: "ประกันสุขภาพและอุบัติเหตุคนงาน",
    badge: "จำเป็น",
    badgeType: "warn",
    icon: "users",
    details: [
      "ถูกต้องตามข้อกำหนดกระทรวงแรงงาน",
      "คุ้มครองค่ารักษาพยาบาลและตรวจสุขภาพประจำปี",
      "เบี้ยประกันคุ้มค่าสำหรับเกษตรกรที่มีคนงาน",
    ],
  },
  {
    id: "building",
    title: "อัคคีภัยโรงเรือน",
    desc: "คุ้มครองโกดังและโรงเรือนเกษตร",
    badge: "แนะนำ",
    badgeType: "rec",
    icon: "building",
    details: [
      "คุ้มครองไฟไหม้ ฟ้าผ่า ระเบิด และภัยธรรมชาติ",
      "คุ้มครองทรัพย์สินและผลผลิตที่เก็บในโกดัง",
      "ทุนประกันสูง เบี้ยประกันย่อมเยา",
    ],
  },
];

function Icon({ name, size = 26 }: { name: keyof typeof ICONS; size?: number }) {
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

export default function InsurancePage() {
  const [selected, setSelected] = useState<InsuranceItem | null>(null);

  return (
    <div className={`${font.className} ${styles.shell}`}>
      <header className={styles.topbar}>
        <Link href="/home" className={styles.backBtn} aria-label="กลับหน้าแรก">
          <Icon name="back" size={20} />
        </Link>
        <div>
          <h1 className={styles.topTitle}>ประกันภัยและคุ้มครอง</h1>
          <p className={styles.topSub}>เลือกแผนประกันที่เหมาะกับคุณและเกษตรกรรม</p>
        </div>
      </header>

      <main className={styles.container}>
        <div className={styles.banner}>
          <div>
            <h2 className={styles.bannerTitle}>อุ่นใจทุกการทำงาน</h2>
            <p className={styles.bannerText}>ประกันภัยเกษตร เครื่องจักร และอุบัติเหตุ สมัครง่าย คุ้มครองทันที</p>
          </div>
          <Icon name="shield" size={48} />
        </div>

        <h2 className={styles.sectionTitle}>ประเภทประกันภัยทั้งหมด</h2>

        <div className={styles.grid}>
          {INSURANCE_LIST.map((item) => (
            <div key={item.id} className={styles.card} onClick={() => setSelected(item)}>
              <span
                className={`${styles.badge} ${
                  item.badgeType === "hot"
                    ? styles.badgeHot
                    : item.badgeType === "warn"
                    ? styles.badgeWarn
                    : styles.badgeRec
                }`}
              >
                {item.badge}
              </span>
              <div className={styles.iconWrap}>
                <Icon name={item.icon} size={28} />
              </div>
              <h3 className={styles.cardName}>{item.title}</h3>
              <p className={styles.cardDesc}>{item.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Modal แสดงรายละเอียด */}
      {selected && (
        <div className={styles.modalOverlay} onClick={() => setSelected(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>{selected.title}</h3>
            <p className={styles.modalDesc}>{selected.desc}</p>
            <ul className={styles.modalList}>
              {selected.details.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
            <div className={styles.modalActions}>
              <button type="button" className={styles.btnSecondary} onClick={() => setSelected(null)}>
                ปิด
              </button>
              <button
                type="button"
                className={styles.btnPrimary}
                onClick={() => {
                  alert(`สนใจสมัครแผน: ${selected.title}\nเจ้าหน้าที่กำลังติดต่อกลับเพื่อให้บริการครับ`);
                  setSelected(null);
                }}
              >
                สนใจสมัคร / สอบถาม
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./landing.module.css";
import AuthStatus from "./components/AuthStatus";

type TabName = "home" | "tractor" | "work" | "shield" | "phone";
type IconName = "tractor" | "work" | "shield" | "phone" | "arrow" | "leaf" | "user";

function Icon({ name, className }: { name: IconName; className?: string }) {
  const paths: Record<IconName, string[]> = {
    tractor: ["M7 16a4 4 0 1 0 0 .01", "M19 18a2 2 0 1 0 0 .01", "M7 12V5h6l3 8h3a2 2 0 0 1 2 2v1", "M11 18h6", "M8 9h6"],
    work: ["M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", "M4 7h16a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a1 1 0 0 1 1-1Z"],
    shield: ["M12 3 3 7v5c0 5 5 8 9 10 4-2 9-5 9-10V7l-9-4Z", "m8 12 3 3 5-6"],
    phone: ["M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a15 15 0 0 1-7-7l2-2-2-5Z"],
    arrow: ["M4 12h16", "m14 6 6 6-6 6"],
    leaf: ["M12 21V11", "M12 16C5 16 3 12 3 6c6 0 9 3 9 8", "M12 12c0-6 3-9 9-9 0 6-3 9-9 9"],
    user: ["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2", "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"]
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[name].map((path) => <path key={path} d={path} />)}
    </svg>
  );
}

export default function AppHome() {
  const [activeTab, setActiveTab] = useState<TabName>("home");

  return (
    <div className={styles.appContainer}>
      <div className={styles.cleanBg} />


      {/* Content */}
      <main className={styles.appContent}>
        <AuthStatus />
                {activeTab === "home" && (
          <div className={styles.heroSection}>
            <div className={styles.heroText}>
              <span className={styles.tagline}>WE ARE SMART FARMING NETWORK</span>
              <h1 className={styles.heroTitle}>
                เราสร้างแพลตฟอร์มที่ทำให้เกษตรกร <span className={styles.highlight}>มีชีวิตที่ดีและง่ายขึ้น</span>
              </h1>
              <p className={styles.heroDesc}>
                รวมรถทางการเกษตร งานจ้าง ประกันภัย และเบอร์ติดต่อหน่วยงานสำคัญ ไว้ในที่เดียว เพื่อขับเคลื่อนเกษตรไทยสู่อนาคต
              </p>
              <div className={styles.heroActions}>
                <Link href="/login?mode=register" className={styles.primaryAction}>เริ่มต้นใช้งาน</Link>
              </div>
            </div>
          </div>
        )}

        {activeTab === "tractor" && (
          <div className={styles.pageSection}>
            <div className={styles.sectionIcon}><Icon name="tractor" /></div>
            <h3>ระบบหารถทางการเกษตร</h3>
            <p>ค้นหารถเกี่ยวข้าว รถไถ รถแทรกเตอร์ พร้อมจองคิวและตกลงราคาได้ทันที</p>
            <button className={styles.primaryAction} onClick={() => setActiveTab("home")}>กลับหน้าหลัก</button>
          </div>
        )}

        {activeTab === "work" && (
          <div className={styles.pageSection}>
            <div className={styles.sectionIcon}><Icon name="work" /></div>
            <h3>ตลาดงานจ้างเกษตรกร</h3>
            <p>ประกาศหาคนงานเก็บเกี่ยว หว่านปุ๋ย หรือรับจ้างทำงานในไร่นาได้อย่างสะดวกรวดเร็ว</p>
            <button className={styles.primaryAction} onClick={() => setActiveTab("home")}>กลับหน้าหลัก</button>
          </div>
        )}

        {activeTab === "shield" && (
          <div className={styles.pageSection}>
            <div className={styles.sectionIcon}><Icon name="shield" /></div>
            <h3>ประกันภัยทางการเกษตร</h3>
            <p>เปรียบเทียบและเลือกแผนประกันภัยคุ้มครองพืชผลและความเสี่ยงภัยแล้ง/น้ำท่วม</p>
            <button className={styles.primaryAction} onClick={() => setActiveTab("home")}>กลับหน้าหลัก</button>
          </div>
        )}

        {activeTab === "phone" && (
          <div className={styles.pageSection}>
            <div className={styles.sectionIcon}><Icon name="phone" /></div>
            <h3>เบอร์โทรศัพท์หน่วยงานสำคัญ</h3>
            <p>รวมเบอร์สายด่วนกรมชลประทาน เกษตรจังหวัด และหน่วยช่วยเหลือเกษตรกรฉุกเฉิน</p>
            <button className={styles.primaryAction} onClick={() => setActiveTab("home")}>กลับหน้าหลัก</button>
          </div>
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className={styles.bottomNav}>
        <button className={`${styles.navItem} ${activeTab === "home" ? styles.active : ""}`} onClick={() => setActiveTab("home")}>
          <span style={{ fontSize: "18px" }}>🏠</span>
          <span>หน้าแรก</span>
        </button>
        <button className={`${styles.navItem} ${activeTab === "tractor" ? styles.active : ""}`} onClick={() => setActiveTab("tractor")}>
          <Icon name="tractor" />
          <span>หารถ</span>
        </button>
        <button className={`${styles.navItem} ${activeTab === "work" ? styles.active : ""}`} onClick={() => setActiveTab("work")}>
          <Icon name="work" />
          <span>งานจ้าง</span>
        </button>
        <button className={`${styles.navItem} ${activeTab === "shield" ? styles.active : ""}`} onClick={() => setActiveTab("shield")}>
          <Icon name="shield" />
          <span>ประกันภัย</span>
        </button>
        <button className={`${styles.navItem} ${activeTab === "phone" ? styles.active : ""}`} onClick={() => setActiveTab("phone")}>
          <Icon name="phone" />
          <span>เบอร์ติดต่อ</span>
        </button>
      </nav>
    </div>
  );
}
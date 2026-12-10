"use client";

import { useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IBM_Plex_Sans_Thai } from "next/font/google";
import { supabase } from "../lib/supabase";
import { emailToPhone, normalizeThaiPhone } from "../lib/phone";
import dynamic from "next/dynamic";
import type { LatLng } from "./LocationPicker";
import styles from "./provider.module.css";
const LocationPicker = dynamic(() => import("./LocationPicker"), {
  ssr: false,
  loading: () => <div className={styles.mapBox} />,
});


const font = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});

const TABLE = "rental_vehicles";
const BUCKET = "vehicle-images";
const MAX_PHOTOS = 6;
const TYPES = ["รถไถ", "รถเกี่ยวข้าว", "รถดำนา", "โดรนพ่นยา", "รถบรรทุก", "รถตัดอ้อย", "อื่นๆ"];
const UNITS = ["ไร่", "ชั่วโมง", "วัน", "เที่ยว"];

/* ---------- ไอคอน ---------- */
const ICONS = {
  back: ["m15 18-6-6 6-6"],
  camera: [
    "M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z",
    "M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  ],
  x: ["M18 6 6 18", "m6 6 12 12"],
  check: ["M20 6 9 17l-5-5"],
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
};
type IconName = keyof typeof ICONS;

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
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

/* ---------- ชนิดข้อมูล ---------- */
type FormState = {
  ownerName: string;
  contactPhone: string;
  lineId: string;
  type: string;
  brand: string;
  model: string;
  year: string;
  horsepower: string;
  plateNo: string;
  description: string;
  price: string;
  priceUnit: string;
  radiusKm: string;
  withOperator: boolean;
  province: string;
  district: string;
  subdistrict: string;
  addressNote: string;
};
type TextKey = Exclude<keyof FormState, "withOperator">;
type Photo = { id: string; file: File; url: string };

const EMPTY: FormState = {
  ownerName: "",
  contactPhone: "",
  lineId: "",
  type: "รถไถ",
  brand: "",
  model: "",
  year: "",
  horsepower: "",
  plateNo: "",
  description: "",
  price: "",
  priceUnit: "ไร่",
  radiusKm: "20",
  withOperator: true,
  province: "",
  district: "",
  subdistrict: "",
  addressNote: "",
};

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const toInt = (v: string) => {
  const n = Math.round(Number(v));
  return v.trim() && Number.isFinite(n) ? n : null;
};

// ย่อรูปก่อนอัปโหลด (ด้านยาวสุด 1600px) เพื่อให้โหลดเร็วและประหยัดพื้นที่
async function compressImage(file: File, maxSize = 1600, quality = 0.82): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("แปลงรูปไม่สำเร็จ"))),
      "image/jpeg",
      quality
    )
  );
}

function toThaiError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("bucket not found")) return "ไม่พบที่เก็บรูป vehicle-images กรุณาทำขั้นที่ 3";
  if (m.includes("row-level security")) return "ไม่มีสิทธิ์บันทึก กรุณาตรวจ Policy ใน Supabase";
  if (m.includes(TABLE) || m.includes("schema cache")) return "ไม่พบตาราง rental_vehicles กรุณาทำขั้นที่ 2";
  if (m.includes("size")) return "รูปมีขนาดใหญ่เกินไป";
  return "บันทึกไม่สำเร็จ: " + message;
}

/* ---------- ส่วนประกอบย่อย ---------- */
function SectionHead({ step, title, desc }: { step: number; title: string; desc: string }) {
  return (
    <div className={styles.sectionHead}>
      <span className={styles.stepBadge}>{step}</span>
      <div>
        <h2 className={styles.sectionTitle}>{title}</h2>
        <p className={styles.sectionDesc}>{desc}</p>
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  hint,
  full,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  full?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={`${styles.field} ${full ? styles.full : ""}`}>
      <span className={styles.label}>
        {label} {required && <span className={styles.req}>*</span>}
      </span>
      {children}
      {hint && <span className={styles.hint}>{hint}</span>}
    </label>
  );
}

/* ---------- หน้าหลัก ---------- */
export default function ProviderPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [location, setLocation] = useState<LatLng | null>(null);
  const [consent, setConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  // ต้องล็อกอินก่อน + ดึงเบอร์ที่สมัครมาใส่ให้
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace("/login");
        return;
      }
      const phone = emailToPhone(data.session.user.email);
      setForm((f) => ({ ...f, contactPhone: f.contactPhone || phone }));
      setChecking(false);
    });
  }, [router]);

  const bind = (key: TextKey) => ({
    value: form[key],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  /* ----- รูปภาพ ----- */
  const addPhotos = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    const valid = files.filter((f) => f.type.startsWith("image/") && f.size <= 15 * 1024 * 1024);
    const room = MAX_PHOTOS - photos.length;

    if (valid.length < files.length) setError("บางไฟล์ไม่ใช่รูปภาพหรือใหญ่เกิน 15MB จึงถูกข้ามไป");
    else if (valid.length > room) setError(`เพิ่มรูปได้สูงสุด ${MAX_PHOTOS} รูป`);
    else setError("");

    const next = valid.slice(0, room).map((file) => ({
      id: makeId(),
      file,
      url: URL.createObjectURL(file),
    }));
    setPhotos((p) => [...p, ...next]);
  };

  const removePhoto = (photo: Photo) => {
    URL.revokeObjectURL(photo.url);
    setPhotos((p) => p.filter((x) => x.id !== photo.id));
  };

  const makeCover = (photo: Photo) => {
    setPhotos((p) => [photo, ...p.filter((x) => x.id !== photo.id)]);
  };

  /* ----- ตรวจข้อมูล ----- */
  const validate = (): string | null => {
    if (!form.ownerName.trim()) return "กรุณากรอกชื่อผู้ให้เช่า";
    if (!normalizeThaiPhone(form.contactPhone)) return "เบอร์ติดต่อไม่ถูกต้อง";
    if (!form.brand.trim()) return "กรุณากรอกยี่ห้อเครื่องจักร";
    const y = toInt(form.year);
    const thisYear = new Date().getFullYear();
    if (y !== null && !((y >= 1950 && y <= thisYear + 1) || (y >= 2493 && y <= thisYear + 544)))
      return "ปีที่ผลิตไม่ถูกต้อง";
    if (photos.length === 0) return "กรุณาเพิ่มรูปเครื่องจักรอย่างน้อย 1 รูป";
    if (!(Number(form.price) > 0)) return "กรุณากรอกราคาค่าบริการ";
    if (!form.province.trim() || !form.district.trim()) return "กรุณากรอกจังหวัดและอำเภอ";
    if (!location) return "กรุณาปักหมุดตำแหน่งบนแผนที่";
    if (!consent) return "กรุณาติ๊กยืนยันความถูกต้องของข้อมูล";
    return null;
  };

  /* ----- บันทึก ----- */
  const handleSubmit = async () => {
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setSaving(true);
    setError("");
    const uploaded: string[] = [];

    try {
      const { data: auth } = await supabase.auth.getUser();
      const user = auth.user;
      if (!user) throw new Error("กรุณาเข้าสู่ระบบใหม่");

      // 1) อัปโหลดรูป
      const urls: string[] = [];
      for (let i = 0; i < photos.length; i++) {
        setProgress(`กำลังอัปโหลดรูป ${i + 1}/${photos.length}...`);
        const blob = await compressImage(photos[i].file);
        const path = `${user.id}/${makeId()}.jpg`;
        const { error: upErr } = await supabase.storage
          .from(BUCKET)
          .upload(path, blob, { contentType: "image/jpeg" });
        if (upErr) throw upErr;
        uploaded.push(path);
        urls.push(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
      }

      // 2) บันทึกข้อมูลรถ
      setProgress("กำลังบันทึกข้อมูล...");
      const y = toInt(form.year);
      const { error: dbErr } = await supabase.from(TABLE).insert({
        owner_id: user.id,
        owner_name: form.ownerName.trim(),
        contact_phone: normalizeThaiPhone(form.contactPhone),
        line_id: form.lineId.trim() || null,
        type: form.type,
        brand: form.brand.trim(),
        model: form.model.trim() || null,
        year: y && y > 2400 ? y - 543 : y, // แปลง พ.ศ. เป็น ค.ศ.
        horsepower: toInt(form.horsepower),
        plate_no: form.plateNo.trim() || null,
        description: form.description.trim() || null,
        price: Number(form.price),
        price_unit: form.priceUnit,
        with_operator: form.withOperator,
        service_radius_km: toInt(form.radiusKm),
        province: form.province.trim(),
        district: form.district.trim(),
        subdistrict: form.subdistrict.trim() || null,
        address_note: form.addressNote.trim() || null,
        lat: location!.lat,
        lng: location!.lng,
        images: urls,
      });
      if (dbErr) throw dbErr;

      setDone(true);
      window.scrollTo({ top: 0 });
    } catch (err) {
      // ถ้าบันทึกไม่สำเร็จ ลบรูปที่อัปโหลดไปแล้วทิ้ง
      if (uploaded.length) await supabase.storage.from(BUCKET).remove(uploaded);
      const message = err instanceof Error ? err.message : String(err);
      setError(toThaiError(message));
    } finally {
      setSaving(false);
      setProgress("");
    }
  };

  const resetForm = () => {
    photos.forEach((p) => URL.revokeObjectURL(p.url));
    setForm((f) => ({ ...EMPTY, ownerName: f.ownerName, contactPhone: f.contactPhone, lineId: f.lineId }));
    setPhotos([]);
    setLocation(null);
    setConsent(false);
    setError("");
    setDone(false);
    window.scrollTo({ top: 0 });
  };

  if (checking) return <div className={styles.loading}>กำลังโหลด...</div>;

  /* ----- หน้าบันทึกสำเร็จ ----- */
  if (done) {
    return (
      <div className={`${font.className} ${styles.shell}`}>
        <div className={styles.donePage}>
          <div className={styles.doneCard}>
            <div className={styles.doneIcon}>
              <Icon name="check" size={32} />
            </div>
            <h1>ลงทะเบียนเครื่องจักรเรียบร้อย</h1>
            <p>ข้อมูลและรูปภาพถูกบันทึกในระบบแล้ว</p>
            <div className={styles.doneActions}>
              <Link href="/home" className={styles.submit}>
                กลับหน้าแรก
              </Link>
              <button type="button" className={styles.secondary} onClick={resetForm}>
                เพิ่มเครื่องจักรอีกคัน
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const title = [form.brand, form.model].filter(Boolean).join(" ") || "ยี่ห้อ / รุ่น";
  const place =
    [form.district && `อ.${form.district}`, form.province].filter(Boolean).join(" · ") || "ที่ตั้ง";

  /* ----- ฟอร์ม ----- */
  return (
    <div className={`${font.className} ${styles.shell}`}>
      <header className={styles.topbar}>
        <Link href="/home" className={styles.backBtn} aria-label="กลับหน้าแรก">
          <Icon name="back" />
        </Link>
        <div>
          <h1 className={styles.topTitle}>ลงทะเบียนผู้ให้เช่า</h1>
          <p className={styles.topSub}>เพิ่มเครื่องจักรกลการเกษตรของคุณเพื่อเปิดให้เช่า</p>
        </div>
      </header>

      <div className={styles.container}>
        <div className={styles.layout}>
          <div className={styles.form}>
            {/* ส่วนที่ 1 */}
            <section className={styles.section}>
              <SectionHead step={1} title="ข้อมูลผู้ให้เช่า" desc="ชื่อและช่องทางที่ผู้เช่าใช้ติดต่อคุณ" />
              <div className={styles.fields}>
                <Field label="ชื่อ-นามสกุล หรือชื่อร้าน" required full>
                  <input {...bind("ownerName")} className={styles.input} placeholder="เช่น สมชาย ใจดี / ร้านสมชายการเกษตร" />
                </Field>
                <Field label="เบอร์ติดต่อ" required hint="ใช้เบอร์ที่สมัครไว้ แก้ไขได้">
                  <input {...bind("contactPhone")} type="tel" inputMode="numeric" className={styles.input} placeholder="0812345678" />
                </Field>
                <Field label="LINE ID" hint="ไม่บังคับ">
                  <input {...bind("lineId")} className={styles.input} placeholder="เช่น somchai.farm" />
                </Field>
              </div>
            </section>

            {/* ส่วนที่ 2 */}
            <section className={styles.section}>
              <SectionHead step={2} title="ข้อมูลเครื่องจักร" desc="รายละเอียดช่วยให้ผู้เช่าตัดสินใจได้ง่ายขึ้น" />
              <div className={styles.fields}>
                <div className={`${styles.field} ${styles.full}`}>
                  <span className={styles.label}>
                    ประเภท <span className={styles.req}>*</span>
                  </span>
                  <div className={styles.chips}>
                    {TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        className={`${styles.chip} ${form.type === t ? styles.chipActive : ""}`}
                        onClick={() => setForm((f) => ({ ...f, type: t }))}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <Field label="ยี่ห้อ" required>
                  <input {...bind("brand")} className={styles.input} placeholder="เช่น คูโบต้า, ฟอร์ด, ยันม่าร์" />
                </Field>
                <Field label="รุ่น">
                  <input {...bind("model")} className={styles.input} placeholder="เช่น L5018" />
                </Field>
                <Field label="ปีที่ผลิต" hint="กรอกเป็น พ.ศ. หรือ ค.ศ. ก็ได้">
                  <input {...bind("year")} inputMode="numeric" maxLength={4} className={styles.input} placeholder="เช่น 2565" />
                </Field>
                <Field label="กำลังเครื่องยนต์">
                  <div className={styles.inputGroup}>
                    <input {...bind("horsepower")} inputMode="numeric" className={styles.input} placeholder="เช่น 50" />
                    <span className={styles.suffix}>แรงม้า</span>
                  </div>
                </Field>
                <Field label="ทะเบียนรถ" hint="ไม่บังคับ" full>
                  <input {...bind("plateNo")} className={styles.input} placeholder="เช่น ผก 1234 ขอนแก่น" />
                </Field>
                <Field label="รายละเอียดเพิ่มเติม" full>
                  <textarea
                    {...bind("description")}
                    className={styles.textarea}
                    placeholder="เช่น มีผานพรวน ผานบุกเบิก รับงานไถดะ ไถแปร ประสบการณ์ 10 ปี"
                  />
                </Field>
              </div>
            </section>

            {/* ส่วนที่ 3 */}
            <section className={styles.section}>
              <SectionHead step={3} title="รูปภาพเครื่องจักร" desc={`อย่างน้อย 1 รูป สูงสุด ${MAX_PHOTOS} รูป`} />
              <div className={styles.photoGrid}>
                {photos.map((p, i) => (
                  <div key={p.id} className={styles.photo}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt={`รูปที่ ${i + 1}`} onClick={() => makeCover(p)} />
                    {i === 0 && <span className={styles.cover}>รูปปก</span>}
                    <button type="button" className={styles.removeBtn} onClick={() => removePhoto(p)} aria-label="ลบรูป">
                      <Icon name="x" size={16} />
                    </button>
                  </div>
                ))}
                {photos.length < MAX_PHOTOS && (
                  <label className={styles.addPhoto}>
                    <Icon name="camera" size={26} />
                    เพิ่มรูป
                    <span className={styles.hint}>
                      {photos.length}/{MAX_PHOTOS}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      className={styles.hiddenInput}
                      onChange={addPhotos}
                    />
                  </label>
                )}
              </div>
              <span className={styles.hint}>
                แนะนำ: ถ่ายด้านหน้า ด้านข้าง และอุปกรณ์ต่อพ่วง ในที่สว่าง · แตะที่รูปเพื่อตั้งเป็นรูปปก
              </span>
            </section>

            {/* ส่วนที่ 4 */}
            <section className={styles.section}>
              <SectionHead step={4} title="ราคาและพื้นที่ให้บริการ" desc="ราคาและตำแหน่งที่ผู้เช่าจะเห็น" />
              <div className={styles.fields}>
                <Field label="ราคาค่าบริการ" required>
                  <div className={styles.priceRow}>
                    <div className={styles.inputGroup}>
                      <input {...bind("price")} type="number" min={1} inputMode="decimal" className={styles.input} placeholder="450" />
                      <span className={styles.suffix}>บาท</span>
                    </div>
                    <select {...bind("priceUnit")} className={styles.select}>
                      {UNITS.map((u) => (
                        <option key={u} value={u}>
                          ต่อ{u}
                        </option>
                      ))}
                    </select>
                  </div>
                </Field>
                <Field label="รัศมีรับงาน">
                  <div className={styles.inputGroup}>
                    <input {...bind("radiusKm")} inputMode="numeric" className={styles.input} placeholder="20" />
                    <span className={styles.suffix}>กม.</span>
                  </div>
                </Field>
                <label className={`${styles.toggleRow} ${styles.full}`}>
                  <span>
                    <strong>ราคารวมคนขับ</strong>
                    <br />
                    <span className={styles.hint}>ติ๊กถ้าคุณหรือลูกจ้างเป็นผู้ขับรถให้</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={form.withOperator}
                    onChange={(e) => setForm((f) => ({ ...f, withOperator: e.target.checked }))}
                  />
                </label>
                <Field label="จังหวัด" required>
                  <input {...bind("province")} className={styles.input} placeholder="เช่น ขอนแก่น" />
                </Field>
                <Field label="อำเภอ" required>
                  <input {...bind("district")} className={styles.input} placeholder="เช่น บ้านไผ่" />
                </Field>
                <Field label="ตำบล">
                  <input {...bind("subdistrict")} className={styles.input} placeholder="เช่น ในเมือง" />
                </Field>
                <Field label="จุดสังเกต">
                  <input {...bind("addressNote")} className={styles.input} placeholder="เช่น ใกล้วัดบ้านโนน" />
                </Field>
                <div className={`${styles.field} ${styles.full}`}>
                  <span className={styles.label}>
                    ปักหมุดตำแหน่งรถ <span className={styles.req}>*</span>
                  </span>
                  <LocationPicker value={location} onChange={setLocation} />
                </div>
              </div>
            </section>
          </div>

          {/* ด้านข้าง: ตัวอย่าง + ปุ่มบันทึก */}
          <aside className={styles.aside}>
            <div className={styles.panel}>
              <p className={styles.previewLabel}>ตัวอย่างที่ผู้เช่าจะเห็น</p>
              <div className={styles.card}>
                <div className={styles.cardMedia}>
                  {photos[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photos[0].url} alt="" />
                  ) : (
                    <Icon name="tractor" size={48} />
                  )}
                </div>
                <div className={styles.cardBody}>
                  <p className={styles.cardType}>{form.type}</p>
                  <p className={styles.cardName}>{title}</p>
                  <p className={styles.cardMeta}>{form.ownerName || "ชื่อผู้ให้เช่า"}</p>
                  <p className={styles.cardMeta}>{place}</p>
                  <p className={styles.cardPrice}>
                    ฿{Number(form.price || 0).toLocaleString()} <span>/{form.priceUnit}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className={`${styles.panel} ${styles.submitBox}`}>
              <label className={styles.consent}>
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>
                  ข้าพเจ้ายืนยันว่าข้อมูลเป็นความจริง เป็นเจ้าของหรือมีสิทธิ์นำเครื่องจักรนี้ออกให้เช่า
                  และยินยอมให้แสดงชื่อ เบอร์ติดต่อ และตำแหน่งแก่ผู้เช่า ตาม{" "}
                  <Link href="/privacy" target="_blank">
                    นโยบายความเป็นส่วนตัว
                  </Link>
                </span>
              </label>

              {error && <p className={styles.error}>{error}</p>}

              <button type="button" className={styles.submit} onClick={handleSubmit} disabled={saving}>
                {saving ? progress || "กำลังบันทึก..." : "ลงทะเบียนเครื่องจักร"}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
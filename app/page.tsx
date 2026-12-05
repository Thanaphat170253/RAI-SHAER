'use client'

import { useRouter } from 'next/navigation'
import { ShieldCheck, Tractor, Users, ArrowRight } from 'lucide-react'

export default function HomePage() {
  const router = useRouter()

  return (
    <div className="relative min-h-screen flex flex-col justify-between bg-gray-900 text-white overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center opacity-40 scale-105 transition-transform duration-1000"
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=2000&auto=format&fit=crop')` }}
      />
      <div className="absolute inset-0 bg-linear-to-t from-gray-950 via-gray-900/60 to-transparent z-0" />

      {/* Header / Navbar */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="bg-emerald-600 p-2.5 rounded-xl shadow-lg">
            <Tractor className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-extrabold tracking-wider bg-linear-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
            RAI SHARE
          </span>
        </div>
        <button
          onClick={() => router.push('/login')}
          className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer shadow-sm hover:shadow"
        >
          เข้าสู่ระบบ / สมัครสมาชิก
        </button>
      </header>

      {/* Hero Content */}
      <main className="relative z-10 max-w-5xl mx-auto px-6 py-12 text-center my-auto">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-medium mb-6 backdrop-blur-sm">
          <ShieldCheck className="w-4 h-4" />
          <span>แพลตฟอร์มบริหารจัดการและแบ่งปันเครื่องจักรกลทางการเกษตรมาตรฐานสากล</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
          ยืมง่าย ใช้ร่วมกัน <br />
          <span className="bg-linear-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
            เพิ่มประสิทธิภาพเกษตรไทยยุคใหม่
          </span>
        </h1>

        <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-10 font-light leading-relaxed">
          เชื่อมโยงเครือข่ายเกษตรกร ลดต้นทุน เพิ่มรายได้ และเข้าถึงเครื่องมือทางการเกษตรคุณภาพสูงได้อย่างไร้รอยต่อ
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <button
            onClick={() => router.push('/login')}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-lg shadow-xl shadow-emerald-900/30 transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer group"
          >
            <span>เริ่มต้นใช้งานระบบ</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 text-left">
          <div className="p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-emerald-500/40 transition">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 font-bold">01</div>
            <h3 className="text-lg font-bold mb-2">ค้นหาและจองง่ายดาย</h3>
            <p className="text-gray-400 text-sm">เลือกรถไถและเครื่องจักรที่ตรงกับความต้องการ พร้อมข้อมูลติดต่อเจ้าของชัดเจน</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-emerald-500/40 transition">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 font-bold">02</div>
            <h3 className="text-lg font-bold mb-2">เครือข่ายที่น่าเชื่อถือ</h3>
            <p className="text-gray-400 text-sm">ระบบยืนยันตัวตนและความปลอดภัยสูง มั่นใจได้ในการทำธุรกรรมทุกขั้นตอน</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-emerald-500/40 transition">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 font-bold">03</div>
            <h3 className="text-lg font-bold mb-2">ลดต้นทุน เพิ่มผลผลิต</h3>
            <p className="text-gray-400 text-sm">ช่วยให้เกษตรกรเข้าถึงเครื่องมือราคาประหยัดโดยไม่ต้องลงทุนซื้อใหม่ทั้งหมด</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 py-6 text-center text-gray-500 text-sm">
        <p>&copy; 2026 RAI SHARE. สงวนลิขสิทธิ์ทุกประการ.</p>
      </footer>
    </div>
  )
}
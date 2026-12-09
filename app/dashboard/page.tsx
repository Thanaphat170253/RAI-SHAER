'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Search, Shield, Briefcase, PhoneCall, Plus, Tractor, MapPin, Sparkles, LogOut, ChevronRight, Zap } from 'lucide-react'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [tractors, setTractors] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const fetchUserDataAndTractors = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)

      const { data } = await supabase.from('tractors').select('*')
      if (data) setTractors(data)
      setLoading(false)
    }

    fetchUserDataAndTractors()
  }, [router, supabase])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const filteredTractors = tractors.filter(t => 
    t.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.location?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-[#07090e] text-white relative overflow-hidden pb-20">
      {/* Background Neon Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Futuristic Navbar */}
      <header className="z-20 backdrop-blur-2xl bg-gray-950/60 border-b border-white/10 px-6 py-4 sticky top-0 flex justify-between items-center shadow-2xl">
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-linear-to-br from-emerald-500 to-teal-600 p-0.5 shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full bg-gray-950 rounded-[14px] flex items-center justify-center text-emerald-400">
              <Tractor className="w-6 h-6 animate-pulse" />
            </div>
          </div>
          <div>
            <h1 className="font-extrabold text-xl tracking-wider bg-linear-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              RAI SHARE
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-emerald-400/80 font-semibold">Next-Gen Vehicle Hub</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center space-x-2 text-xs font-medium text-gray-400 hover:text-red-400 bg-white/5 hover:bg-red-500/10 border border-white/10 hover:border-red-500/30 px-4 py-2.5 rounded-xl transition-all duration-300 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>ออกจากระบบ</span>
        </button>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto px-4 pt-8 space-y-8">
        {/* Search Bar with Glow */}
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-linear-to-r from-emerald-500 to-teal-500 rounded-2xl blur-sm opacity-30 group-hover:opacity-70 transition duration-500"></div>
          <div className="relative flex items-center">
            <Search className="absolute left-5 w-5 h-5 text-emerald-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อรถ รุ่น หรือจังหวัด (เช่น สระแก้ว)..."
              className="w-full pl-14 pr-4 py-4 bg-gray-900/90 border border-white/10 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 backdrop-blur-xl shadow-2xl transition"
            />
          </div>
        </div>

        {/* Cyber Quick Actions */}
        <div className="grid grid-cols-4 gap-3 bg-gray-900/40 backdrop-blur-2xl border border-white/10 p-5 rounded-3xl shadow-2xl">
          <button 
            onClick={() => alert('ฟีเจอร์ประกันภัยรถ กำลังพัฒนาเร็วๆ นี้')}
            className="flex flex-col items-center justify-center space-y-2.5 p-3 rounded-2xl bg-white/5 hover:bg-blue-500/10 border border-white/5 hover:border-blue-500/30 transition-all duration-300 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400 group-hover:scale-110 shadow-lg shadow-blue-500/20 transition">
              <Shield className="w-6 h-6" />
            </div>
            <span className="text-xs text-gray-300 font-medium text-center">ประกันภัยรถ</span>
          </button>

          <button 
            onClick={() => alert('ฟีเจอร์สมัครงานคนขับ กำลังพัฒนาเร็วๆ นี้')}
            className="flex flex-col items-center justify-center space-y-2.5 p-3 rounded-2xl bg-white/5 hover:bg-amber-500/10 border border-white/5 hover:border-amber-500/30 transition-all duration-300 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 group-hover:scale-110 shadow-lg shadow-amber-500/20 transition">
              <Briefcase className="w-6 h-6" />
            </div>
            <span className="text-xs text-gray-300 font-medium text-center">สมัครคนขับ</span>
          </button>

          <button 
            onClick={() => alert('เบอร์ฉุกเฉินภาครัฐ:\n- สายด่วนเกษตร: 1170\n- แจ้งเหตุฉุกเฉิน: 191\n- กู้ภัยทางหลวง: 1193')}
            className="flex flex-col items-center justify-center space-y-2.5 p-3 rounded-2xl bg-white/5 hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 transition-all duration-300 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 group-hover:scale-110 shadow-lg shadow-emerald-500/20 transition">
              <PhoneCall className="w-6 h-6" />
            </div>
            <span className="text-xs text-gray-300 font-medium text-center">เบอร์ภาครัฐ</span>
          </button>

          <button 
            onClick={() => router.push('/add-tractor')}
            className="flex flex-col items-center justify-center space-y-2.5 p-3 rounded-2xl bg-white/5 hover:bg-purple-500/10 border border-white/5 hover:border-purple-500/30 transition-all duration-300 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400 group-hover:scale-110 shadow-lg shadow-purple-500/20 transition">
              <Plus className="w-6 h-6" />
            </div>
            <span className="text-xs text-gray-300 font-medium text-center">เพิ่มรถของคุณ</span>
          </button>
        </div>

        {/* Vehicle List Section */}
        <div className="space-y-6 pt-2">
          <div className="flex justify-between items-center px-1">
            <div className="flex items-center space-x-2">
              <Zap className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-bold tracking-wide">รายการรถพร้อมให้บริการ</h2>
            </div>
            <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-full font-semibold">
              พบ {filteredTractors.length} คัน
            </span>
          </div>

          {loading ? (
            <div className="text-center py-20 text-gray-500 animate-pulse">กำลังเชื่อมต่อระบบดาวเทียม...</div>
          ) : filteredTractors.length === 0 ? (
            <div className="text-center py-16 bg-gray-900/40 backdrop-blur-xl rounded-3xl border border-white/5 shadow-2xl">
              <Tractor className="w-14 h-14 text-gray-600 mx-auto mb-4 animate-bounce" />
              <p className="text-gray-400 font-medium">ยังไม่มีรถในระบบ หรือไม่พบผลการค้นหา</p>
              <button
                onClick={() => router.push('/add-tractor')}
                className="mt-4 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-900/50 transition cursor-pointer"
              >
                + เพิ่มรถคันแรกของคุณ
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {filteredTractors.map((tractor) => (
                <div key={tractor.id} className="group bg-gray-900/70 hover:bg-gray-900 backdrop-blur-2xl border border-white/10 hover:border-emerald-500/50 rounded-3xl p-6 shadow-2xl transition-all duration-300 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-lg text-emerald-400 group-hover:text-emerald-300 transition">{tractor.name}</h3>
                      <p className="text-xs text-gray-400 flex items-center mt-1.5">
                        <MapPin className="w-3.5 h-3.5 mr-1.5 text-emerald-400 shrink-0" />
                        {tractor.location || 'ไม่ระบุสถานที่'}
                      </p>
                    </div>
                    <span className="px-3.5 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-2xl font-bold shadow-inner">
                      {tractor.price ? `฿${tractor.price}/ไร่` : 'ติดต่อสอบถาม'}
                    </span>
                  </div>

                  <p className="text-sm text-gray-300 line-clamp-2 bg-white/5 p-3 rounded-2xl border border-white/5">{tractor.description || 'ไม่มีรายละเอียดเพิ่มเติม'}</p>

                  <div className="pt-3 border-t border-white/10 flex justify-between items-center">
                    <span className="text-xs text-gray-400">เจ้าของ: <span className="text-white font-medium">{tractor.owner_name || 'ผู้ใช้งาน'}</span></span>
                    <button
                      onClick={() => alert(`ติดต่อจองรถ: ${tractor.phone || 'ไม่ระบุเบอร์โทร'}`)}
                      className="px-5 py-2.5 bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-900/50 transition-all duration-300 flex items-center space-x-1 cursor-pointer group-hover:scale-105"
                    >
                      <span>จองใช้งาน</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
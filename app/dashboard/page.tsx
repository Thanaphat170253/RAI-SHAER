'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Tractor, Plus, LogOut, MapPin, Phone, Hash, DollarSign, User } from 'lucide-react'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [tractors, setTractors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    async function checkUserAndFetchData() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)

      const { data } = await supabase
        .from('tractors')
        .select('*')

      if (data) setTractors(data)
      setLoading(false)
    }
    checkUserAndFetchData()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white pb-12">
      {/* Top Navigation Bar */}
      <header className="border-b border-white/10 bg-gray-800/50 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-600 p-2.5 rounded-xl shadow-lg">
              <Tractor className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-wider bg-linear-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                RAI SHARE
              </h1>
              <p className="text-xs text-gray-400">ระบบจัดการและจองรถไถ</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 text-sm text-gray-300">
              <User className="w-4 h-4 text-emerald-400" />
              <span>{user?.email}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 pt-10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 bg-gray-800/40 border border-white/10 p-6 rounded-3xl backdrop-blur-md">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">รายการรถไถทั้งหมด</h2>
            <p className="text-gray-400 text-sm mt-1">เลือกเครื่องจักรกลการเกษตรที่ต้องการใช้งานหรือเพิ่มรถของคุณ</p>
          </div>
          <button
            onClick={() => router.push('/add-tractor')}
            className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 rounded-xl font-semibold shadow-lg shadow-emerald-900/30 transition cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>เพิ่มรถไถใหม่</span>
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-400">กำลังโหลดข้อมูล...</div>
        ) : tractors.length === 0 ? (
          <div className="bg-gray-800/40 border border-white/10 p-12 rounded-3xl text-center backdrop-blur-md">
            <Tractor className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400 mb-2">ยังไม่มีรถไถในระบบฐานข้อมูล</p>
            <button
              onClick={() => router.push('/add-tractor')}
              className="mt-2 text-emerald-400 hover:underline text-sm font-semibold"
            >
              + เพิ่มรถไถคันแรกของคุณที่นี่
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tractors.map((tractor) => (
              <div key={tractor.id} className="bg-gray-800/80 backdrop-blur-md rounded-3xl overflow-hidden border border-white/10 hover:border-emerald-500/50 transition-all duration-300 flex flex-col shadow-xl">
                {tractor.image_url ? (
                  <img src={tractor.image_url} alt={tractor.title} className="w-full h-52 object-cover" />
                ) : (
                  <div className="w-full h-52 bg-gray-900/80 flex items-center justify-center text-gray-500">
                    <Tractor className="w-12 h-12 opacity-40" />
                  </div>
                )}
                <div className="p-6 flex flex-col grow">
                  <h3 className="text-xl font-bold text-white mb-3">{tractor.title}</h3>
                  
                  <div className="space-y-2 text-sm text-gray-300 mb-6 grow">
                    <div className="flex items-center space-x-2">
                      <Hash className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>ทะเบียน: {tractor.license_plate || 'ไม่ระบุ'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Tractor className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>ประเภท: {tractor.tractor_type} ({tractor.horsepower} แรงม้า)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>จังหวัด: {tractor.province}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>เบอร์โทร: {tractor.phone || '-'}</span>
                    </div>
                    {tractor.line_id && (
                      <div className="flex items-center space-x-2">
                        <span className="text-emerald-400 font-bold px-1">LINE:</span>
                        <span>{tractor.line_id}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mb-4 pt-4 border-t border-white/10">
                    <span className="text-sm text-gray-400">อัตราค่าบริการ</span>
                    <span className="text-xl font-extrabold text-emerald-400">฿{tractor.price_per_hour} <span className="text-xs text-gray-400 font-normal">/ ชั่วโมง</span></span>
                  </div>

                  <button 
                    onClick={() => router.push(`/booking/${tractor.id}`)}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition shadow-lg shadow-emerald-900/30 cursor-pointer"
                  >
                    จองรถคันนี้
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
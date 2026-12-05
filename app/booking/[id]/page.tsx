'use client'

import { useEffect, useState, Suspense } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import { Tractor, ArrowLeft, Calendar, MapPin, Phone, User, Clock } from 'lucide-react'

function BookingForm() {
  const [tractor, setTractor] = useState<any>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [lineId, setLineId] = useState('')
  const [location, setLocation] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [hours, setHours] = useState('1')
  const [loading, setLoading] = useState(false)

  const supabase = createClient()
  const router = useRouter()
  const params = useParams()
  const tractorId = params.id

  useEffect(() => {
    async function fetchTractor() {
      const { data, error } = await supabase
        .from('tractors')
        .select('*')
        .eq('id', tractorId)
        .single()

      if (data) setTractor(data)
    }
    if (tractorId) fetchTractor()
  }, [tractorId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.from('bookings').insert([
      {
        tractor_id: tractorId,
        customer_name: name,
        customer_phone: phone,
        line_id: lineId,
        location_address: location,
        booking_date: date,
        booking_time: time,
        hours: Number(hours)
      }
    ])

    if (error) {
      alert('เกิดข้อผิดพลาด: ' + error.message)
      setLoading(false)
    } else {
      alert('จองรถสำเร็จ! ระบบได้บันทึกข้อมูลและส่งแจ้งเตือนไปยังเจ้าของรถแล้ว')
      router.push('/dashboard')
    }
  }

  if (!tractor) {
    return <div className="text-center py-20 text-gray-400">กำลังโหลดข้อมูลรถไถ...</div>
  }

  const totalPrice = tractor.price_per_hour * Number(hours)

  return (
    <div className="max-w-2xl mx-auto bg-gray-800/80 backdrop-blur-md border border-white/10 p-8 rounded-3xl shadow-2xl">
      <button
        onClick={() => router.push('/dashboard')}
        className="flex items-center space-x-2 text-emerald-400 hover:text-emerald-300 mb-6 transition cursor-pointer"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>กลับหน้าแดชบอร์ด</span>
      </button>

      <h1 className="text-2xl font-bold mb-2 flex items-center space-x-3">
        <Tractor className="w-7 h-7 text-emerald-400" />
        <span>ยืนยันการจอง: {tractor.title}</span>
      </h1>
      <p className="text-gray-400 text-sm mb-6">ค่าบริการ: ฿{tractor.price_per_hour} / ชั่วโมง | จังหวัด: {tractor.province}</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="text-sm font-medium text-gray-300 mb-1 flex items-center space-x-2">
            <User className="w-4 h-4 text-emerald-400" />
            <span>ชื่อ - นามสกุล ผู้จอง</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="เช่น สมชาย ใจดี"
            className="w-full px-4 py-3 bg-gray-900 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-300 mb-1 flex items-center space-x-2">
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>เบอร์โทรศัพท์ติดต่อ</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              placeholder="เช่น 0812345678"
              className="w-full px-4 py-3 bg-gray-900 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-300 mb-1">Line ID (ถ้ามี)</label>
            <input
              type="text"
              value={lineId}
              onChange={(e) => setLineId(e.target.value)}
              placeholder="เช่น @somchai"
              className="w-full px-4 py-3 bg-gray-900 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white"
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-300 mb-1 flex items-center space-x-2">
            <MapPin className="w-4 h-4 text-emerald-400" />
            <span>สถานที่ใช้งาน / พิกัดแปลงนา</span>
          </label>
          <textarea
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
            rows={2}
            placeholder="เช่น บ้านหนองกุง ต.ศิลา อ.เมือง ขอนแก่น (หรือลิงก์ Google Maps)"
            className="w-full px-4 py-3 bg-gray-900 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-300 mb-1 flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-emerald-400" />
              <span>วันที่ใช้งาน</span>
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full px-4 py-3 bg-gray-900 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-300 mb-1 flex items-center space-x-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>เวลาเริ่มใช้งาน</span>
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
              className="w-full px-4 py-3 bg-gray-900 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-300 mb-1">จำนวนชั่วโมง</label>
            <input
              type="number"
              min="1"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              required
              className="w-full px-4 py-3 bg-gray-900 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white"
            />
          </div>
        </div>

        <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-300">ยอดชำระโดยประมาณ</p>
            <p className="text-2xl font-bold text-emerald-400">฿{totalPrice.toLocaleString()}</p>
          </div>
          <p className="text-xs text-gray-400">({tractor.price_per_hour} บาท × {hours} ชั่วโมง)</p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-emerald-900/30 transition cursor-pointer"
        >
          {loading ? 'กำลังบันทึกการจอง...' : 'ยืนยันการจองรถไถ'}
        </button>
      </form>
    </div>
  )
}

export default function BookingPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white py-10 px-6">
      <Suspense fallback={<div className="text-center py-20 text-gray-400">กำลังโหลด...</div>}>
        <BookingForm />
      </Suspense>
    </div>
  )
}
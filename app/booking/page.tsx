'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function BookingPage() {
  const [tractors, setTractors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function fetchTractors() {
      const { data } = await supabase
        .from('tractors')
        .select('*')
        .eq('is_active', true)

      if (data) setTractors(data)
      setLoading(false)
    }
    fetchTractors()
  }, [])

  return (
    <div className="min-h-screen bg-matcha-cream p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-matcha-dark">รายการรถไถพร้อมให้บริการ</h1>
          <a href="/" className="text-matcha-dark font-medium hover:underline">← กลับหน้าแรก</a>
        </div>

        {loading ? (
          <p className="text-center text-gray-600">กำลังโหลดข้อมูล...</p>
        ) : tractors.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl shadow text-center">
            <p className="text-gray-600 mb-4">ยังไม่มีรถไถในระบบ (ฐานข้อมูลว่างอยู่)</p>
            <p className="text-sm text-gray-500">ในขั้นตอนถัดไปเราจะทำระบบเพิ่มรถไถกันครับ</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tractors.map((tractor) => (
              <div key={tractor.id} className="bg-white p-6 rounded-2xl shadow-md border border-matcha-light">
                <h2 className="text-xl font-bold text-matcha-dark mb-2">{tractor.title}</h2>
                <p className="text-gray-600 mb-1">ประเภท: {tractor.tractor_type} ({tractor.horsepower} แรงม้า)</p>
                <p className="text-gray-600 mb-1">จังหวัด: {tractor.province}</p>
                <p className="text-lg font-semibold text-matcha mb-4">฿{tractor.price_per_hour} / ชั่วโมง</p>
                <button className="w-full bg-matcha text-white py-2 rounded-lg font-semibold hover:bg-matcha-dark transition cursor-pointer">
                  จองรถคันนี้
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
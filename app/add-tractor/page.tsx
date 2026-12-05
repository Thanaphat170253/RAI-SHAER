'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function AddTractorPage() {
  const [title, setTitle] = useState('')
  const [tractorType, setTractorType] = useState('')
  const [horsepower, setHorsepower] = useState('')
  const [province, setProvince] = useState('')
  const [pricePerHour, setPricePerHour] = useState('')
  const [phone, setPhone] = useState('')
  const [licensePlate, setLicensePlate] = useState('')
  const [lineId, setLineId] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.from('tractors').insert([
      {
        title,
        tractor_type: tractorType,
        horsepower: Number(horsepower),
        province,
        price_per_hour: Number(pricePerHour),
        phone,
        license_plate: licensePlate,
        line_id: lineId,
        image_url: imageUrl
      }
    ])

    if (error) {
      alert('เกิดข้อผิดพลาด: ' + error.message)
    } else {
      alert('เพิ่มรถไถสำเร็จ!')
      router.push('/dashboard')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-matcha-cream p-6 flex items-center justify-center">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-lg">
        <h1 className="text-2xl font-bold text-matcha-dark mb-6">เพิ่มรถไถใหม่</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อรุ่นรถไถ</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-matcha"
              placeholder="เช่น Kubota M7040"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ลิงก์รูปภาพรถไถ (Image URL)</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-matcha"
              placeholder="เช่น https://images.unsplash.com/..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ประเภทรถไถ</label>
            <input
              type="text"
              value={tractorType}
              onChange={(e) => setTractorType(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-matcha"
              placeholder="เช่น รถแทรกเตอร์ 4 ล้อ"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">แรงม้า</label>
            <input
              type="number"
              value={horsepower}
              onChange={(e) => setHorsepower(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-matcha"
              placeholder="เช่น 70"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">จังหวัด</label>
            <input
              type="text"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-matcha"
              placeholder="เช่น ขอนแก่น"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ราคาต่อชั่วโมง (บาท)</label>
            <input
              type="number"
              value={pricePerHour}
              onChange={(e) => setPricePerHour(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-matcha"
              placeholder="เช่น 500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ทะเบียนรถ</label>
            <input
              type="text"
              value={licensePlate}
              onChange={(e) => setLicensePlate(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-matcha"
              placeholder="เช่น กข 1234 ขอนแก่น"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">เบอร์โทรศัพท์เจ้าของรถ</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-matcha"
              placeholder="เช่น 0812345678"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Line ID (ถ้ามี)</label>
            <input
              type="text"
              value={lineId}
              onChange={(e) => setLineId(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-matcha"
              placeholder="เช่น @tractor_owner"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-matcha text-white py-2.5 rounded-lg font-semibold hover:bg-matcha-dark transition cursor-pointer"
          >
            {loading ? 'กำลังบันทึก...' : 'บันทึกข้อมูลรถไถ'}
          </button>
          <button
            type="button"
            onClick={() => router.push('/dashboard')}
            className="w-full bg-gray-100 text-gray-700 py-2.5 rounded-lg font-semibold hover:bg-gray-200 transition cursor-pointer"
          >
            กลับหน้าแดชบอร์ด
          </button>
        </form>
      </div>
    </div>
  )
}
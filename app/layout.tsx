import type { Metadata } from 'next'
import { Prompt } from 'next/font/google'
import './globals.css'

const prompt = Prompt({
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '700'],
})

export const metadata: Metadata = {
  title: 'RAI SHARE - ไร่แชร์',
  description: 'ยืมง่าย ใช้ร่วมกัน แบ่งปันเครื่องมือเกษตร',
}


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className={`${prompt.className} bg-white text-matcha-dark`}>
        {children}
      </body>
    </html>
  )
}
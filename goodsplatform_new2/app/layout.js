import { Noto_Sans_KR } from 'next/font/google'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import './globals.css'

const notoSansKR = Noto_Sans_KR({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
})

export const metadata = {
  title: '굿이지 - 지역 굿즈 쇼핑몰',
  description: '전국 각지의 특별한 굿즈를 한 곳에서 만나보세요',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body className={notoSansKR.className}>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  )
}

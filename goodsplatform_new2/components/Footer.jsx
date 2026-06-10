import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">

          <div className="footer-brand">
            <h3 className="footer-logo">굿이지</h3>
            <p>전국 각지의 특별한 굿즈를<br/>한 곳에서 만나보세요</p>
          </div>

          <div className="footer-col">
            <h4>쇼핑</h4>
            <ul>
              <li><Link href="/best">베스트 상품</Link></li>
              <li><Link href="/regional">지역별 상품</Link></li>
              <li><Link href="/category">카테고리별 상품</Link></li>
              <li><Link href="/event">이벤트</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>고객 서비스</h4>
            <ul>
              <li><Link href="#">공지사항</Link></li>
              <li><Link href="#">자주 묻는 질문</Link></li>
              <li><Link href="#">1:1 문의</Link></li>
              <li><Link href="#">교환 / 반품</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>회사 정보</h4>
            <ul>
              <li><Link href="#">회사 소개</Link></li>
              <li><Link href="#">이용약관</Link></li>
              <li><Link href="#">개인정보처리방침</Link></li>
            </ul>
          </div>

        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 굿이지. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

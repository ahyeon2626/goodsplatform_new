'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'

const NAV_ITEMS = [
  { href: '/',         label: '홈' },
  { href: '/best',     label: '베스트 상품' },
  { href: '/regional', label: '지역별 상품' },
  { href: '/category', label: '카테고리별 상품' },
  { href: '/event',    label: '이벤트' },
]

export default function Header() {
  const router   = useRouter()
  const pathname = usePathname()

  const [cartCount, setCartCount] = useState(0)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem('access_token'))
    setCartCount(parseInt(localStorage.getItem('cart_count') || '0'))
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user_email')
    setIsLoggedIn(false)
    router.push('/')
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    router.push(`/search?q=${encodeURIComponent(q)}`)
  }

  return (
    <header className="header">

      {/* 유틸리티 바 */}
      <div className="header-util">
        <div className="container">
          <nav className="util-nav">
            {isLoggedIn ? (
              <button onClick={handleLogout}>로그아웃</button>
            ) : (
              <>
                <Link href="/login">로그인</Link>
                <Link href="/register">회원가입</Link>
              </>
            )}
            <Link href="/cart" className="cart-link">
              장바구니
              <span className="cart-badge">{cartCount > 99 ? '99+' : cartCount}</span>
            </Link>
            <Link href="/wishlist">위시리스트</Link>
          </nav>
        </div>
      </div>

      {/* 로고 + 검색 */}
      <div className="header-main">
        <div className="container header-main-inner">
          <Link href="/" className="logo">
            <span className="logo-text">굿이지</span>
            <span className="logo-sub">GOODSPLATFORM</span>
          </Link>
          <form className="search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="찾고 싶은 굿즈를 검색하세요"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="search-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </button>
          </form>
        </div>
      </div>

      {/* 메인 네비 */}
      <nav className="main-nav">
        <div className="container">
          <ul className="nav-list">
            {NAV_ITEMS.map(item => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={pathname === item.href ? 'active' : ''}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

    </header>
  )
}

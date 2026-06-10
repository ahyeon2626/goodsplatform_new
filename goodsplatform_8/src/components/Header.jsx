import { Link, useLocation } from 'react-router-dom'
import { Search, ShoppingCart, Heart, User } from 'lucide-react'
import { useState } from 'react'

const Header = () => {
  const location = useLocation()
  const [searchQuery, setSearchQuery] = useState('')

  const isActive = (path) => {
    return location.pathname === path
  }

  const navLinks = [
    { path: '/', label: '홈' },
    { path: '/best', label: '베스트 상품' },
    { path: '/regional', label: '지역별 상품' },
    { path: '/category', label: '카테고리별 상품' },
    { path: '/events', label: '이벤트' },
  ]

  return (
    <header className="fixed top-0 left-0 right-0 bg-white shadow-md z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex-shrink-0">
            <div className="text-3xl font-bold text-primary-600">굿이지</div>
            <div className="text-xs text-gray-600 -mt-1">대한민국 굿즈가 한곳에!</div>
          </Link>

          <div className="flex-1 max-w-2xl mx-8">
            <div className="relative">
              <input
                type="text"
                placeholder="찾으시는 굿즈를 검색해보세요"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 pl-12 border-2 border-gray-300 rounded-full focus:outline-none focus:border-primary-500 transition"
              />
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <Link to="/wishlist" className="flex flex-col items-center group">
              <Heart className="text-gray-700 group-hover:text-red-500 transition" size={24} />
              <span className="text-xs text-gray-600 mt-1">위시리스트</span>
            </Link>
            <Link to="/cart" className="flex flex-col items-center group">
              <ShoppingCart className="text-gray-700 group-hover:text-primary-600 transition" size={24} />
              <span className="text-xs text-gray-600 mt-1">장바구니</span>
            </Link>
            <Link to="/login" className="flex flex-col items-center group">
              <User className="text-gray-700 group-hover:text-primary-600 transition" size={24} />
              <span className="text-xs text-gray-600 mt-1">로그인</span>
            </Link>
            <Link
              to="/signup"
              className="px-6 py-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 transition font-medium"
            >
              회원가입
            </Link>
          </div>
        </div>

        <nav className="border-t border-gray-200">
          <div className="flex justify-center space-x-8 py-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 font-medium transition ${
                  isActive(link.path)
                    ? 'text-primary-600 border-b-2 border-primary-600'
                    : 'text-gray-700 hover:text-primary-600'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  )
}

export default Header

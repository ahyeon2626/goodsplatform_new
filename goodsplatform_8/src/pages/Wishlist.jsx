import { Heart, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'

const Wishlist = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <Heart className="text-red-500" size={36} />
          <h1 className="text-4xl font-bold text-gray-800">위시리스트</h1>
        </div>
        <p className="text-gray-600 text-lg">관심있는 상품을 모아보세요</p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="text-sm text-gray-600">
            총 <span className="font-bold text-primary-600">0개</span>의 상품
          </div>
          <button className="text-red-500 hover:text-red-600 font-semibold flex items-center space-x-2">
            <Trash2 size={20} />
            <span>전체삭제</span>
          </button>
        </div>

        <div className="text-center py-16 text-gray-500">
          <Heart className="mx-auto mb-4 text-gray-400" size={64} />
          <p className="text-xl font-semibold mb-2">위시리스트가 비어있습니다</p>
          <p className="text-lg mb-6">마음에 드는 상품을 담아보세요</p>
          <Link
            to="/"
            className="inline-block px-8 py-3 bg-primary-600 text-white rounded-full font-semibold hover:bg-primary-700 transition"
          >
            쇼핑 계속하기
          </Link>
        </div>
      </div>

      <div className="mt-8 bg-gradient-to-r from-pink-50 to-red-50 rounded-2xl p-8">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">위시리스트 활용 팁</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow">
            <div className="text-red-500 font-bold text-4xl mb-2">01</div>
            <h3 className="font-bold text-lg mb-2">빠른 재구매</h3>
            <p className="text-gray-600 text-sm">자주 구매하는 상품을 담아두고 빠르게 재구매하세요</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow">
            <div className="text-red-500 font-bold text-4xl mb-2">02</div>
            <h3 className="font-bold text-lg mb-2">가격 알림</h3>
            <p className="text-gray-600 text-sm">관심 상품의 가격 변동을 알림으로 받아보세요</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow">
            <div className="text-red-500 font-bold text-4xl mb-2">03</div>
            <h3 className="font-bold text-lg mb-2">선물 목록</h3>
            <p className="text-gray-600 text-sm">선물하고 싶은 상품을 모아 공유할 수 있어요</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Wishlist

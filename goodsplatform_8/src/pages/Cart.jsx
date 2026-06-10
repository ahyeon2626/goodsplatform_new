import { ShoppingCart, Trash2, Plus, Minus } from 'lucide-react'
import { Link } from 'react-router-dom'

const Cart = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <ShoppingCart className="text-primary-600" size={36} />
          <h1 className="text-4xl font-bold text-gray-800">장바구니</h1>
        </div>
        <p className="text-gray-600 text-lg">선택하신 상품을 확인하세요</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <input type="checkbox" className="w-5 h-5 text-primary-600 border-gray-300 rounded" />
                <span className="font-semibold text-gray-700">전체선택</span>
              </div>
              <button className="text-red-500 hover:text-red-600 font-semibold flex items-center space-x-2">
                <Trash2 size={20} />
                <span>선택삭제</span>
              </button>
            </div>

            <div className="text-center py-16 text-gray-500">
              <ShoppingCart className="mx-auto mb-4 text-gray-400" size={64} />
              <p className="text-xl font-semibold mb-2">장바구니가 비어있습니다</p>
              <p className="text-lg mb-6">마음에 드는 상품을 담아보세요</p>
              <Link
                to="/"
                className="inline-block px-8 py-3 bg-primary-600 text-white rounded-full font-semibold hover:bg-primary-700 transition"
              >
                쇼핑 계속하기
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-36">
            <h2 className="text-xl font-bold mb-6 text-gray-800">결제 정보</h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>상품금액</span>
                <span>0원</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>배송비</span>
                <span>0원</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>할인금액</span>
                <span className="text-red-500">-0원</span>
              </div>
              <div className="border-t border-gray-200 pt-4 flex justify-between text-lg font-bold text-gray-800">
                <span>총 결제금액</span>
                <span className="text-primary-600">0원</span>
              </div>
            </div>

            <button
              disabled
              className="w-full py-3 bg-gray-300 text-gray-500 rounded-lg font-semibold cursor-not-allowed"
            >
              주문하기
            </button>

            <div className="mt-6 space-y-2 text-sm text-gray-600">
              <p>• 상품 금액 30,000원 이상 무료배송</p>
              <p>• 제주/도서산간 지역 추가 배송비 발생</p>
              <p>• 일부 상품 배송비 별도</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart

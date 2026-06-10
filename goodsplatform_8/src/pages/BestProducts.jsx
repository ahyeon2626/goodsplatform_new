import { TrendingUp } from 'lucide-react'

const BestProducts = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <TrendingUp className="text-primary-600" size={36} />
          <h1 className="text-4xl font-bold text-gray-800">베스트 상품</h1>
        </div>
        <p className="text-gray-600 text-lg">가장 인기있는 굿즈를 만나보세요</p>
      </div>

      <div className="mb-8 flex space-x-4">
        <button className="px-6 py-2 bg-primary-600 text-white rounded-full font-semibold">전체</button>
        <button className="px-6 py-2 bg-gray-200 text-gray-700 rounded-full font-semibold hover:bg-gray-300 transition">일간</button>
        <button className="px-6 py-2 bg-gray-200 text-gray-700 rounded-full font-semibold hover:bg-gray-300 transition">주간</button>
        <button className="px-6 py-2 bg-gray-200 text-gray-700 rounded-full font-semibold hover:bg-gray-300 transition">월간</button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-16">
        <div className="text-center text-gray-500">
          <TrendingUp className="mx-auto mb-4 text-gray-400" size={64} />
          <p className="text-xl font-semibold mb-2">베스트 상품 준비중</p>
          <p className="text-lg">곧 인기 상품들을 만나보실 수 있습니다</p>
        </div>
      </div>
    </div>
  )
}

export default BestProducts

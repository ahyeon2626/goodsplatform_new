import { Gift, Tag, Percent, Star } from 'lucide-react'

const Events = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <Gift className="text-primary-600" size={36} />
          <h1 className="text-4xl font-bold text-gray-800">이벤트</h1>
        </div>
        <p className="text-gray-600 text-lg">진행중인 다양한 이벤트와 혜택을 확인하세요</p>
      </div>

      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">이벤트 종류</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-red-500 to-pink-500 p-8 rounded-2xl shadow-lg text-white">
            <Tag className="mb-4" size={48} />
            <h3 className="text-2xl font-bold mb-2">특가 할인</h3>
            <p className="text-red-100">파격적인 할인 혜택</p>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-purple-500 p-8 rounded-2xl shadow-lg text-white">
            <Percent className="mb-4" size={48} />
            <h3 className="text-2xl font-bold mb-2">쿠폰 이벤트</h3>
            <p className="text-blue-100">추가 할인 쿠폰</p>
          </div>
          <div className="bg-gradient-to-br from-yellow-500 to-orange-500 p-8 rounded-2xl shadow-lg text-white">
            <Star className="mb-4" size={48} />
            <h3 className="text-2xl font-bold mb-2">신규 회원</h3>
            <p className="text-yellow-100">웰컴 혜택</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-16">
        <div className="text-center text-gray-500">
          <Gift className="mx-auto mb-4 text-gray-400" size={64} />
          <p className="text-xl font-semibold mb-2">이벤트 준비중</p>
          <p className="text-lg">곧 다양한 이벤트가 진행될 예정입니다</p>
        </div>
      </div>
    </div>
  )
}

export default Events

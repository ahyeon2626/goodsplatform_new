import { MapPin } from 'lucide-react'

const RegionalProducts = () => {
  const regions = [
    '서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종',
    '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <MapPin className="text-primary-600" size={36} />
          <h1 className="text-4xl font-bold text-gray-800">지역별 상품</h1>
        </div>
        <p className="text-gray-600 text-lg">전국 각지의 특색있는 굿즈를 지역별로 만나보세요</p>
      </div>

      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">지역 선택</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-9 gap-4">
          {regions.map((region) => (
            <button
              key={region}
              className="px-4 py-3 bg-white rounded-xl shadow hover:shadow-lg hover:bg-primary-50 transition font-semibold text-gray-700 hover:text-primary-600"
            >
              {region}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-16">
        <div className="text-center text-gray-500">
          <MapPin className="mx-auto mb-4 text-gray-400" size={64} />
          <p className="text-xl font-semibold mb-2">지역별 상품 준비중</p>
          <p className="text-lg">위 지역을 선택하시면 해당 지역의 굿즈를 보실 수 있습니다</p>
        </div>
      </div>
    </div>
  )
}

export default RegionalProducts

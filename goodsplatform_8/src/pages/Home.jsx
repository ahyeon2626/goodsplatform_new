import { Link } from 'react-router-dom'
import { TrendingUp, MapPin, Grid3x3, Gift } from 'lucide-react'

const Home = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <section className="mb-16">
        <div className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-3xl p-12 text-white">
          <h1 className="text-5xl font-bold mb-4">대한민국 굿즈가 한곳에!</h1>
          <p className="text-xl mb-8">전국 각지의 특색있는 굿즈를 만나보세요</p>
          <div className="flex space-x-4">
            <Link to="/best" className="px-8 py-3 bg-white text-primary-600 rounded-full font-semibold hover:bg-gray-100 transition">
              베스트 상품 보기
            </Link>
            <Link to="/regional" className="px-8 py-3 bg-primary-800 text-white rounded-full font-semibold hover:bg-primary-900 transition">
              지역별 탐색
            </Link>
          </div>
        </div>
      </section>

      <section className="mb-16">
        <h2 className="text-3xl font-bold mb-8 text-gray-800">카테고리별 쇼핑</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link to="/best" className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition group">
            <TrendingUp className="text-primary-600 mb-4 group-hover:scale-110 transition" size={48} />
            <h3 className="text-xl font-bold mb-2">베스트 상품</h3>
            <p className="text-gray-600">인기 굿즈를 만나보세요</p>
          </Link>
          <Link to="/regional" className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition group">
            <MapPin className="text-primary-600 mb-4 group-hover:scale-110 transition" size={48} />
            <h3 className="text-xl font-bold mb-2">지역별 상품</h3>
            <p className="text-gray-600">전국의 특산 굿즈</p>
          </Link>
          <Link to="/category" className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition group">
            <Grid3x3 className="text-primary-600 mb-4 group-hover:scale-110 transition" size={48} />
            <h3 className="text-xl font-bold mb-2">카테고리별</h3>
            <p className="text-gray-600">다양한 분류로 찾기</p>
          </Link>
          <Link to="/events" className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition group">
            <Gift className="text-primary-600 mb-4 group-hover:scale-110 transition" size={48} />
            <h3 className="text-xl font-bold mb-2">이벤트</h3>
            <p className="text-gray-600">특별한 혜택</p>
          </Link>
        </div>
      </section>

      <section className="mb-16">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">추천 상품</h2>
          <Link to="/best" className="text-primary-600 font-semibold hover:underline">전체보기 →</Link>
        </div>
        <div className="bg-white rounded-2xl shadow-lg p-12">
          <div className="text-center text-gray-500">
            <p className="text-lg">상품이 곧 업데이트될 예정입니다</p>
          </div>
        </div>
      </section>

      <section>
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">신상품</h2>
          <Link to="/category" className="text-primary-600 font-semibold hover:underline">전체보기 →</Link>
        </div>
        <div className="bg-white rounded-2xl shadow-lg p-12">
          <div className="text-center text-gray-500">
            <p className="text-lg">상품이 곧 업데이트될 예정입니다</p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home

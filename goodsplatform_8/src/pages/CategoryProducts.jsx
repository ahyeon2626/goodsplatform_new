import { Grid3x3, Package, Shirt, Coffee, Book, Palette, Music, Sparkles } from 'lucide-react'

const CategoryProducts = () => {
  const categories = [
    { name: '문구/사무', icon: Package },
    { name: '의류/패션', icon: Shirt },
    { name: '식품/음료', icon: Coffee },
    { name: '도서/출판', icon: Book },
    { name: '예술/공예', icon: Palette },
    { name: '음악/영상', icon: Music },
    { name: '생활/잡화', icon: Sparkles },
    { name: '기타', icon: Grid3x3 },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <Grid3x3 className="text-primary-600" size={36} />
          <h1 className="text-4xl font-bold text-gray-800">카테고리별 상품</h1>
        </div>
        <p className="text-gray-600 text-lg">원하는 카테고리의 굿즈를 찾아보세요</p>
      </div>

      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">카테고리</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {categories.map((category) => {
            const IconComponent = category.icon
            return (
              <button
                key={category.name}
                className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition group"
              >
                <IconComponent className="text-primary-600 mb-4 mx-auto group-hover:scale-110 transition" size={48} />
                <h3 className="text-lg font-bold text-gray-800">{category.name}</h3>
              </button>
            )
          })}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-16">
        <div className="text-center text-gray-500">
          <Grid3x3 className="mx-auto mb-4 text-gray-400" size={64} />
          <p className="text-xl font-semibold mb-2">카테고리별 상품 준비중</p>
          <p className="text-lg">위 카테고리를 선택하시면 해당 카테고리의 굿즈를 보실 수 있습니다</p>
        </div>
      </div>
    </div>
  )
}

export default CategoryProducts

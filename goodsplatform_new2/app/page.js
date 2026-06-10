import BannerSlider from '@/components/BannerSlider'
import ProductGrid from '@/components/ProductGrid'
import RegionGrid from '@/components/RegionGrid'
import { fetchPopularProducts, fetchRegions } from '@/lib/api'
import { DUMMY_PRODUCTS, DEFAULT_REGIONS } from '@/lib/dummy'
import Link from 'next/link'

export default async function HomePage() {
  const [products, regions] = await Promise.all([
    fetchPopularProducts(6).catch(() => DUMMY_PRODUCTS),
    fetchRegions().catch(() => DEFAULT_REGIONS),
  ])

  return (
    <main>
      <BannerSlider />

      {/* 인기 상품 */}
      <section className="section popular-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">인기 상품</h2>
              <p className="section-desc">지금 가장 많이 팔리는 굿즈</p>
            </div>
            <Link href="/best" className="view-all-btn">전체 보기 →</Link>
          </div>
          <ProductGrid products={products} />
        </div>
      </section>

      {/* 지역별 바로가기 */}
      <section className="section region-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">지역별 상품</h2>
              <p className="section-desc">원하는 지역의 굿즈를 찾아보세요</p>
            </div>
            <Link href="/regional" className="view-all-btn">전체 보기 →</Link>
          </div>
          <RegionGrid regions={regions} />
        </div>
      </section>
    </main>
  )
}

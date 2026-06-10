'use client'

import { useRouter } from 'next/navigation'

function fmt(n) {
  return Number(n).toLocaleString('ko-KR')
}

export default function ProductCard({ product }) {
  const router = useRouter()

  const handleWish = (e) => {
    e.stopPropagation()
    if (!localStorage.getItem('access_token')) {
      router.push('/login')
      return
    }
    // Supabase 연결 후 toggleWishlist 호출 예정
    alert('위시리스트는 Supabase 연결 후 사용 가능합니다')
  }

  return (
    <div className="product-card" onClick={() => router.push(`/product/${product.id}`)}>
      <div className="product-img-wrap">
        {product.badge && <span className="product-badge">{product.badge}</span>}
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} loading="lazy" />
        ) : (
          <div style={{
            width:'100%', height:'100%', background:'#eee',
            display:'flex', alignItems:'center', justifyContent:'center',
            color:'#aaa', fontSize:'12px'
          }}>
            이미지 준비 중
          </div>
        )}
        <button className="wish-btn" onClick={handleWish} aria-label="위시리스트">♡</button>
      </div>

      <div className="product-region">{product.region || ''}</div>
      <div className="product-name">{product.name}</div>
      <div className="product-price-row">
        {product.original_price && (
          <span className="product-original-price">{fmt(product.original_price)}원</span>
        )}
        {product.discount_rate && (
          <span className="product-discount">{product.discount_rate}%</span>
        )}
        <span className="product-price">{fmt(product.price)}원</span>
      </div>
    </div>
  )
}

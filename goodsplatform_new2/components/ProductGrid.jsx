import ProductCard from './ProductCard'

export default function ProductGrid({ products = [] }) {
  if (!products.length) {
    return (
      <p style={{ color:'#999', textAlign:'center', padding:'40px 0' }}>
        등록된 상품이 없습니다
      </p>
    )
  }

  return (
    <div className="products-grid">
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}

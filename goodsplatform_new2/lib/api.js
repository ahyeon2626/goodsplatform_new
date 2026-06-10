import { supabase } from './supabase'

/* ── 상품 ── */

export async function fetchPopularProducts(limit = 6) {
  const { data, error } = await supabase
    .from('products')
    .select('id,name,price,original_price,discount_rate,image_url,region,badge')
    .eq('is_hidden', false)
    .order('view_count', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data
}

export async function fetchProductsByRegion(regionId, limit = 12, page = 0) {
  const { data, error } = await supabase
    .from('products')
    .select('id,name,price,original_price,discount_rate,image_url,region,badge')
    .eq('region_id', regionId)
    .eq('is_hidden', false)
    .order('created_at', { ascending: false })
    .range(page * limit, (page + 1) * limit - 1)
  if (error) throw error
  return data
}

export async function fetchProductsByCategory(categoryId, limit = 12, page = 0) {
  const { data, error } = await supabase
    .from('products')
    .select('id,name,price,original_price,discount_rate,image_url,region,badge')
    .eq('category_id', categoryId)
    .eq('is_hidden', false)
    .order('created_at', { ascending: false })
    .range(page * limit, (page + 1) * limit - 1)
  if (error) throw error
  return data
}

export async function searchProducts(keyword, limit = 12) {
  const { data, error } = await supabase
    .from('products')
    .select('id,name,price,original_price,discount_rate,image_url,region,badge')
    .ilike('name', `%${keyword}%`)
    .eq('is_hidden', false)
    .limit(limit)
  if (error) throw error
  return data
}

export async function fetchProductDetail(id) {
  const { data, error } = await supabase
    .from('products').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

/* ── 지역 / 카테고리 ── */

export async function fetchRegions() {
  const { data, error } = await supabase
    .from('regions').select('*').order('sort_order', { ascending: true })
  if (error) throw error
  return data
}

export async function fetchCategories() {
  const { data, error } = await supabase
    .from('categories').select('*').order('sort_order', { ascending: true })
  if (error) throw error
  return data
}

/* ── 배너 ── */

export async function fetchBanners() {
  const { data, error } = await supabase
    .from('banners').select('*')
    .eq('is_active', true).order('sort_order', { ascending: true })
  if (error) throw error
  return data
}

/* ── 장바구니 ── */

export async function fetchCart() {
  const { data, error } = await supabase
    .from('cart_items').select('*,products(name,price,image_url)')
  if (error) throw error
  return data
}

export async function addToCart(productId, quantity = 1) {
  const { data, error } = await supabase
    .from('cart_items').insert({ product_id: productId, quantity }).select()
  if (error) throw error
  return data
}

export async function removeFromCart(cartItemId) {
  const { error } = await supabase
    .from('cart_items').delete().eq('id', cartItemId)
  if (error) throw error
}

/* ── 위시리스트 ── */

export async function fetchWishlist() {
  const { data, error } = await supabase
    .from('wishlist').select('*,products(name,price,image_url)')
  if (error) throw error
  return data
}

export async function toggleWishlist(productId) {
  const { data: existing } = await supabase
    .from('wishlist').select('id').eq('product_id', productId).maybeSingle()

  if (existing) {
    await supabase.from('wishlist').delete().eq('product_id', productId)
    return false
  }
  await supabase.from('wishlist').insert({ product_id: productId })
  return true
}

/* ── 인증 ── */

export async function loginUser(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  if (typeof window !== 'undefined') {
    localStorage.setItem('access_token', data.session.access_token)
  }
  return data
}

export async function registerUser(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
  return data
}

export async function logoutUser() {
  await supabase.auth.signOut()
  if (typeof window !== 'undefined') {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user_email')
  }
}

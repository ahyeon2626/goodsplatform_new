import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!url || url.includes('YOUR_PROJECT_ID')) {
  console.warn('[굿이지] .env.local에 Supabase 정보를 입력하세요. 현재 더미 데이터로 동작합니다.')
}

export const supabase = createClient(
  url  || 'https://placeholder.supabase.co',
  key  || 'placeholder'
)

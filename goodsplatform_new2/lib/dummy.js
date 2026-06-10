/* Supabase 미연결 시 홈페이지에서 사용하는 더미 데이터 */

export const DUMMY_PRODUCTS = [
  { id: 1, name: '서울 남산타워 키링',    price: 12000, original_price: 15000, discount_rate: 20,   image_url: null, region: '서울', badge: 'BEST' },
  { id: 2, name: '부산 해운대 엽서 세트', price: 8000,  original_price: null,  discount_rate: null, image_url: null, region: '부산', badge: 'NEW'  },
  { id: 3, name: '제주 감귤 파우치',      price: 18000, original_price: 22000, discount_rate: 18,   image_url: null, region: '제주', badge: null   },
  { id: 4, name: '경주 첨성대 텀블러',    price: 25000, original_price: null,  discount_rate: null, image_url: null, region: '경주', badge: null   },
  { id: 5, name: '전주 한옥 마을 머그',   price: 16000, original_price: 20000, discount_rate: 20,   image_url: null, region: '전주', badge: 'HOT'  },
  { id: 6, name: '강릉 커피 향 캔들',     price: 22000, original_price: null,  discount_rate: null, image_url: null, region: '강릉', badge: 'NEW'  },
]

export const DEFAULT_REGIONS = [
  { id: 1,  name: '서울', emoji: '🏙️', slug: 'seoul'    },
  { id: 2,  name: '부산', emoji: '🌊', slug: 'busan'    },
  { id: 3,  name: '제주', emoji: '🍊', slug: 'jeju'     },
  { id: 4,  name: '경주', emoji: '🏛️', slug: 'gyeongju' },
  { id: 5,  name: '전주', emoji: '🍜', slug: 'jeonju'   },
  { id: 6,  name: '강릉', emoji: '🌲', slug: 'gangneung'},
  { id: 7,  name: '인천', emoji: '✈️', slug: 'incheon'  },
  { id: 8,  name: '대구', emoji: '🍎', slug: 'daegu'    },
  { id: 9,  name: '광주', emoji: '🎨', slug: 'gwangju'  },
  { id: 10, name: '수원', emoji: '🏰', slug: 'suwon'    },
]

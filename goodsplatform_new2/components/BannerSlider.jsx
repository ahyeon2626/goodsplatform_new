'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

const BANNERS = [
  {
    id: 1, tag: 'NEW', bg: '#111', deco: '지역 굿즈',
    title: ['전국 각지의', '특별한 굿즈'],
    desc: '당신의 지역을 대표하는 특별한 아이템을 만나보세요',
    btn: '지역별 상품 보기', href: '/regional',
  },
  {
    id: 2, tag: 'BEST', bg: '#222', deco: '베스트',
    title: ['이달의', '베스트 상품'],
    desc: '가장 많은 사랑을 받고 있는 인기 굿즈를 만나보세요',
    btn: '베스트 상품 보기', href: '/best',
  },
  {
    id: 3, tag: 'EVENT', bg: '#333', deco: '이벤트',
    title: ['특별한', '이벤트 진행 중'],
    desc: '다양한 할인 혜택과 이벤트를 지금 바로 확인하세요',
    btn: '이벤트 확인하기', href: '/event',
  },
]

export default function BannerSlider() {
  const [current, setCurrent] = useState(0)

  const go = useCallback((idx) => {
    setCurrent((idx + BANNERS.length) % BANNERS.length)
  }, [])

  const next = useCallback(() => go(current + 1), [current, go])

  useEffect(() => {
    const timer = setInterval(next, 5000)
    return () => clearInterval(timer)
  }, [next])

  return (
    <section className="banner-section">
      <div
        className="banner-track"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {BANNERS.map((b) => (
          <div key={b.id} className="banner-slide" style={{ background: b.bg }}>
            <div className="banner-content">
              <span className="banner-tag">{b.tag}</span>
              <h2>{b.title[0]}<br/>{b.title[1]}</h2>
              <p>{b.desc}</p>
              <Link href={b.href} className="banner-btn">{b.btn}</Link>
            </div>
            <div className="banner-deco">{b.deco}</div>
          </div>
        ))}
      </div>

      <button className="banner-arrow prev" onClick={() => go(current - 1)} aria-label="이전">&#8249;</button>
      <button className="banner-arrow next" onClick={() => go(current + 1)} aria-label="다음">&#8250;</button>

      <div className="banner-dots">
        {BANNERS.map((_, i) => (
          <span
            key={i}
            className={`dot${i === current ? ' active' : ''}`}
            onClick={() => go(i)}
          />
        ))}
      </div>
    </section>
  )
}

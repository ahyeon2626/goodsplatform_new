#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
취향 분석 엔진
사용자의 선호 패턴을 분석하고 시각화 데이터 생성
"""

import json
from typing import Dict, List
from collections import Counter

class TasteAnalyzer:
    """사용자 취향 분석기"""
    
    def analyze_profile(self, user_profile: Dict) -> Dict:
        """
        사용자 취향 프로파일 분석
        
        Args:
            user_profile: 사용자 취향 벡터
        
        Returns:
            분석 결과 (시각화용 데이터 포함)
        """
        genre_vector = user_profile.get('genre_vector', {})
        mood_vector = user_profile.get('mood_vector', {})
        
        # 장르 분석
        genre_analysis = self._analyze_vector(
            genre_vector,
            "장르"
        )
        
        # 분위기 분석
        mood_analysis = self._analyze_vector(
            mood_vector,
            "분위기"
        )
        
        # 종합 평가
        taste_description = self._generate_taste_description(
            genre_vector,
            mood_vector
        )
        
        return {
            'genre_analysis': genre_analysis,
            'mood_analysis': mood_analysis,
            'taste_description': taste_description,
            'visualization_data': {
                'genre_chart': self._prepare_chart_data(genre_vector),
                'mood_wordcloud': self._prepare_wordcloud_data(mood_vector)
            }
        }
    
    def _analyze_vector(self, vector: Dict, vector_type: str) -> Dict:
        """벡터 분석"""
        if not vector:
            return {
                'top_items': [],
                'diversity_score': 0,
                'summary': f"{vector_type} 데이터가 없습니다."
            }
        
        # 상위 항목 추출
        sorted_items = sorted(
            vector.items(),
            key=lambda x: x[1],
            reverse=True
        )
        
        top_items = [
            {'id': k, 'score': round(v, 3)}
            for k, v in sorted_items[:5]
        ]
        
        # 다양성 점수 (엔트로피 기반)
        diversity_score = self._calculate_diversity(vector)
        
        # 요약
        summary = self._generate_vector_summary(sorted_items, vector_type)
        
        return {
            'top_items': top_items,
            'diversity_score': round(diversity_score, 3),
            'summary': summary
        }
    
    def _calculate_diversity(self, vector: Dict) -> float:
        """다양성 점수 계산 (정규화된 엔트로피)"""
        if not vector:
            return 0.0
        
        import math
        
        values = list(vector.values())
        total = sum(values)
        
        if total == 0:
            return 0.0
        
        # 정규화
        probs = [v / total for v in values]
        
        # 엔트로피 계산
        entropy = -sum(p * math.log2(p) for p in probs if p > 0)
        
        # 최대 엔트로피로 정규화
        max_entropy = math.log2(len(vector)) if len(vector) > 1 else 1
        
        return entropy / max_entropy if max_entropy > 0 else 0.0
    
    def _generate_vector_summary(
        self,
        sorted_items: List[tuple],
        vector_type: str
    ) -> str:
        """벡터 요약 생성"""
        if not sorted_items:
            return f"{vector_type} 선호도가 명확하지 않습니다."
        
        if len(sorted_items) == 1:
            return f"{vector_type}가 단일합니다."
        
        # 상위 1-2개 항목의 비중
        top_ratio = sorted_items[0][1]
        
        if top_ratio > 0.5:
            return f"특정 {vector_type}에 대한 선호가 강합니다."
        elif top_ratio > 0.3:
            return f"{vector_type} 선호도가 균형있게 분포되어 있습니다."
        else:
            return f"다양한 {vector_type}을 선호합니다."
    
    def _generate_taste_description(
        self,
        genre_vector: Dict,
        mood_vector: Dict
    ) -> str:
        """종합 취향 설명 생성"""
        descriptions = []
        
        if genre_vector:
            top_genre = max(genre_vector.items(), key=lambda x: x[1])
            descriptions.append(f"주로 선호하는 경향이 있습니다")
        
        if mood_vector:
            top_mood = max(mood_vector.items(), key=lambda x: x[1])
            descriptions.append(f"특정 감성의 콘텐츠를 선호합니다")
        
        if len(genre_vector) >= 3:
            descriptions.append("다양한 장르에 관심이 있습니다")
        
        if not descriptions:
            descriptions.append("아직 취향이 형성되는 단계입니다")
        
        return " ".join(descriptions)
    
    def _prepare_chart_data(self, vector: Dict) -> List[Dict]:
        """차트 데이터 준비 (장르 비율 그래프용)"""
        if not vector:
            return []
        
        total = sum(vector.values())
        if total == 0:
            return []
        
        chart_data = [
            {
                'id': k,
                'value': v,
                'percentage': round((v / total) * 100, 1)
            }
            for k, v in sorted(
                vector.items(),
                key=lambda x: x[1],
                reverse=True
            )
        ]
        
        return chart_data
    
    def _prepare_wordcloud_data(self, vector: Dict) -> List[Dict]:
        """워드클라우드 데이터 준비"""
        if not vector:
            return []
        
        # 값 정규화 (1-100)
        max_value = max(vector.values()) if vector else 1
        
        wordcloud_data = [
            {
                'id': k,
                'weight': round((v / max_value) * 100, 0)
            }
            for k, v in vector.items()
        ]
        
        return wordcloud_data
    
    def generate_report(
        self,
        user_profile: Dict,
        rated_contents: List[Dict]
    ) -> Dict:
        """
        종합 취향 리포트 생성
        
        Args:
            user_profile: 사용자 취향 프로파일
            rated_contents: 평가한 콘텐츠 목록
        
        Returns:
            취향 리포트
        """
        # 프로파일 분석
        analysis = self.analyze_profile(user_profile)
        
        # 통계 정보
        stats = {
            'total_rated': len(rated_contents),
            'avg_rating': self._calculate_avg_rating(rated_contents),
            'favorite_types': self._analyze_content_types(rated_contents)
        }
        
        return {
            'analysis': analysis,
            'statistics': stats,
            'timestamp': self._get_timestamp()
        }
    
    def _calculate_avg_rating(self, rated_contents: List[Dict]) -> float:
        """평균 평점 계산"""
        if not rated_contents:
            return 0.0
        
        ratings = [c.get('rating', 0) for c in rated_contents]
        return round(sum(ratings) / len(ratings), 2)
    
    def _analyze_content_types(self, rated_contents: List[Dict]) -> List[Dict]:
        """콘텐츠 타입별 분석"""
        type_counter = Counter()
        
        for content in rated_contents:
            content_type = content.get('type', 'unknown')
            type_counter[content_type] += 1
        
        return [
            {'type': t, 'count': c}
            for t, c in type_counter.most_common()
        ]
    
    def _get_timestamp(self) -> str:
        """타임스탬프 생성"""
        from datetime import datetime
        return datetime.now().strftime('%Y-%m-%d %H:%M:%S')


# 사용 예시
if __name__ == "__main__":
    analyzer = TasteAnalyzer()
    
    # 샘플 사용자 프로파일
    user_profile = {
        'genre_vector': {
            1: 0.45,  # 드라마
            4: 0.25,  # 스릴러
            6: 0.20,  # SF
            2: 0.10   # 로맨스
        },
        'mood_vector': {
            3: 0.35,  # 긴장감
            4: 0.30,  # 감동
            6: 0.20,  # 강렬한
            8: 0.15   # 차가운
        }
    }
    
    # 분석 실행
    result = analyzer.analyze_profile(user_profile)
    
    print("=== 취향 분석 결과 ===")
    print(json.dumps(result, indent=2, ensure_ascii=False))

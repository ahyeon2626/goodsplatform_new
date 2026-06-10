#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
콘텐츠 추천 엔진
Content-Based Filtering + Cosine Similarity
"""

import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from typing import List, Dict, Tuple
import json

class ContentRecommender:
    """콘텐츠 기반 추천 시스템"""
    
    def __init__(self):
        self.genre_weight = 0.5
        self.mood_weight = 0.3
        self.popularity_weight = 0.2
    
    def create_user_profile(self, user_ratings: List[Dict]) -> Dict:
        """
        사용자 취향 프로파일 생성
        
        Args:
            user_ratings: 사용자 평가 목록
                [{
                    'content_id': int,
                    'rating': float,
                    'genres': {genre_id: weight},
                    'moods': {mood_id: weight}
                }]
        
        Returns:
            사용자 취향 벡터
                {
                    'genre_vector': {genre_id: preference},
                    'mood_vector': {mood_id: preference}
                }
        """
        genre_scores = {}
        mood_scores = {}
        total_weight = 0
        
        for rating_info in user_ratings:
            rating = rating_info['rating']
            weight = rating / 5.0  # 0-1 정규화
            total_weight += weight
            
            # 장르 점수 누적
            for genre_id, genre_weight in rating_info.get('genres', {}).items():
                if genre_id not in genre_scores:
                    genre_scores[genre_id] = 0
                genre_scores[genre_id] += weight * genre_weight
            
            # 분위기 점수 누적
            for mood_id, mood_weight in rating_info.get('moods', {}).items():
                if mood_id not in mood_scores:
                    mood_scores[mood_id] = 0
                mood_scores[mood_id] += weight * mood_weight
        
        # 정규화
        if total_weight > 0:
            genre_scores = {k: v / total_weight for k, v in genre_scores.items()}
            mood_scores = {k: v / total_weight for k, v in mood_scores.items()}
        
        return {
            'genre_vector': genre_scores,
            'mood_vector': mood_scores
        }
    
    def calculate_similarity(
        self, 
        user_profile: Dict, 
        content: Dict
    ) -> Tuple[float, str]:
        """
        사용자 취향과 콘텐츠 간 유사도 계산
        
        Args:
            user_profile: 사용자 취향 프로파일
            content: 콘텐츠 정보
                {
                    'content_id': int,
                    'title': str,
                    'genres': {genre_id: weight},
                    'moods': {mood_id: weight},
                    'popularity_score': float
                }
        
        Returns:
            (유사도 점수, 설명)
        """
        # 장르 유사도
        genre_sim = self._cosine_similarity_dict(
            user_profile['genre_vector'],
            content.get('genres', {})
        )
        
        # 분위기 유사도
        mood_sim = self._cosine_similarity_dict(
            user_profile['mood_vector'],
            content.get('moods', {})
        )
        
        # 인기도 정규화 (0-10 -> 0-1)
        popularity_norm = min(content.get('popularity_score', 0) / 10.0, 1.0)
        
        # 최종 점수 계산
        final_score = (
            self.genre_weight * genre_sim +
            self.mood_weight * mood_sim +
            self.popularity_weight * popularity_norm
        )
        
        # 추천 이유 생성
        explanation = self._generate_explanation(
            user_profile, content, genre_sim, mood_sim
        )
        
        return final_score, explanation
    
    def recommend(
        self,
        user_profile: Dict,
        contents: List[Dict],
        top_n: int = 10,
        exclude_ids: List[int] = None
    ) -> List[Dict]:
        """
        사용자에게 콘텐츠 추천
        
        Args:
            user_profile: 사용자 취향 프로파일
            contents: 추천 후보 콘텐츠 목록
            top_n: 추천할 콘텐츠 수
            exclude_ids: 제외할 콘텐츠 ID 목록
        
        Returns:
            추천 결과 목록 (점수 높은 순)
        """
        if exclude_ids is None:
            exclude_ids = []
        
        recommendations = []
        
        for content in contents:
            # 이미 평가한 콘텐츠는 제외
            if content['content_id'] in exclude_ids:
                continue
            
            # 유사도 계산
            score, explanation = self.calculate_similarity(user_profile, content)
            
            recommendations.append({
                'content_id': content['content_id'],
                'title': content['title'],
                'score': round(score, 4),
                'explanation': explanation,
                'genres': content.get('genres', {}),
                'moods': content.get('moods', {}),
                'popularity': content.get('popularity_score', 0)
            })
        
        # 점수 기준 정렬
        recommendations.sort(key=lambda x: x['score'], reverse=True)
        
        return recommendations[:top_n]
    
    def _cosine_similarity_dict(self, vec1: Dict, vec2: Dict) -> float:
        """딕셔너리 형태의 벡터 간 코사인 유사도 계산"""
        if not vec1 or not vec2:
            return 0.0
        
        # 공통 키 찾기
        all_keys = set(vec1.keys()) | set(vec2.keys())
        
        # 벡터 생성
        v1 = np.array([vec1.get(k, 0) for k in all_keys])
        v2 = np.array([vec2.get(k, 0) for k in all_keys])
        
        # 코사인 유사도
        dot_product = np.dot(v1, v2)
        norm_v1 = np.linalg.norm(v1)
        norm_v2 = np.linalg.norm(v2)
        
        if norm_v1 == 0 or norm_v2 == 0:
            return 0.0
        
        return dot_product / (norm_v1 * norm_v2)
    
    def _generate_explanation(
        self,
        user_profile: Dict,
        content: Dict,
        genre_sim: float,
        mood_sim: float
    ) -> str:
        """추천 이유 생성"""
        explanations = []
        
        # 주요 장르 찾기
        user_genres = user_profile['genre_vector']
        content_genres = content.get('genres', {})
        
        if user_genres and content_genres:
            common_genres = set(user_genres.keys()) & set(content_genres.keys())
            if common_genres:
                # 가장 강한 공통 장르
                top_genre = max(common_genres, key=lambda g: user_genres.get(g, 0))
                explanations.append(f"선호하시는 장르와 일치합니다")
        
        # 주요 분위기 찾기
        user_moods = user_profile['mood_vector']
        content_moods = content.get('moods', {})
        
        if user_moods and content_moods:
            common_moods = set(user_moods.keys()) & set(content_moods.keys())
            if common_moods:
                explanations.append(f"선호하시는 분위기와 유사합니다")
        
        # 인기도
        if content.get('popularity_score', 0) >= 8.0:
            explanations.append("높은 평점을 받은 작품입니다")
        
        # 유사도에 따른 추가 설명
        if genre_sim > 0.8:
            explanations.append("장르 취향과 매우 일치합니다")
        
        if mood_sim > 0.8:
            explanations.append("감성 키워드가 높은 유사도를 보입니다")
        
        if not explanations:
            explanations.append("새로운 경험을 제공할 수 있는 콘텐츠입니다")
        
        return " | ".join(explanations)


# 사용 예시
if __name__ == "__main__":
    recommender = ContentRecommender()
    
    # 사용자 평가 데이터
    user_ratings = [
        {
            'content_id': 1,
            'rating': 5.0,
            'genres': {1: 0.6, 4: 0.4},  # 드라마, 스릴러
            'moods': {3: 0.7, 8: 0.3}     # 긴장감, 차가운
        },
        {
            'content_id': 2,
            'rating': 4.5,
            'genres': {6: 0.5, 1: 0.5},  # SF, 드라마
            'moods': {4: 0.5, 6: 0.5}     # 감동, 강렬한
        }
    ]
    
    # 사용자 프로파일 생성
    user_profile = recommender.create_user_profile(user_ratings)
    print("=== 사용자 취향 프로파일 ===")
    print(f"장르 벡터: {user_profile['genre_vector']}")
    print(f"분위기 벡터: {user_profile['mood_vector']}")
    print()
    
    # 추천 후보 콘텐츠
    contents = [
        {
            'content_id': 3,
            'title': '타이타닉',
            'genres': {2: 0.7, 1: 0.3},   # 로맨스, 드라마
            'moods': {4: 0.6, 10: 0.4},    # 감동, 슬픈
            'popularity_score': 8.8
        },
        {
            'content_id': 4,
            'title': '어벤져스',
            'genres': {3: 0.6, 6: 0.4},   # 액션, SF
            'moods': {6: 0.7, 3: 0.3},     # 강렬한, 긴장감
            'popularity_score': 9.0
        }
    ]
    
    # 추천 실행
    recommendations = recommender.recommend(
        user_profile,
        contents,
        top_n=5,
        exclude_ids=[1, 2]
    )
    
    print("=== 추천 결과 ===")
    for rec in recommendations:
        print(f"{rec['title']}")
        print(f"  점수: {rec['score']:.4f}")
        print(f"  이유: {rec['explanation']}")
        print()

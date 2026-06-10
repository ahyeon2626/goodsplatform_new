import json
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from collections import defaultdict, Counter


class RecommendationEngine:
    """콘텐츠 기반 추천 엔진"""
    
    def __init__(self, genre_weight=0.5, mood_weight=0.3, popularity_weight=0.2):
        self.genre_weight = genre_weight
        self.mood_weight = mood_weight
        self.popularity_weight = popularity_weight
    
    def build_user_profile(self, user_ratings):
        """
        사용자의 평가 이력으로부터 취향 프로파일 생성
        
        Args:
            user_ratings: [(content, rating), ...]
        
        Returns:
            dict: {genre_vector, mood_vector, keyword_vector}
        """
        genre_scores = defaultdict(float)
        mood_scores = defaultdict(float)
        keyword_counts = Counter()
        
        total_weight = 0
        
        for content, rating in user_ratings:
            # 가중치는 평점에 비례 (1.0 ~ 5.0)
            weight = rating / 5.0
            total_weight += weight
            
            # 장르 점수 누적
            genres = json.loads(content.genres) if content.genres else []
            for genre in genres:
                genre_scores[genre] += weight
            
            # 분위기 점수 누적
            moods = json.loads(content.moods) if content.moods else []
            for mood in moods:
                mood_scores[mood] += weight
            
            # 키워드 빈도 누적
            keywords = json.loads(content.keywords) if content.keywords else []
            for keyword in keywords:
                keyword_counts[keyword] += int(weight * 10)  # 정수로 변환
        
        # 정규화
        if total_weight > 0:
            genre_scores = {k: v/total_weight for k, v in genre_scores.items()}
            mood_scores = {k: v/total_weight for k, v in mood_scores.items()}
        
        return {
            'genre_vector': genre_scores,
            'mood_vector': mood_scores,
            'keyword_vector': dict(keyword_counts)
        }
    
    def calculate_genre_similarity(self, user_genres, content_genres_str):
        """장르 유사도 계산"""
        if not user_genres or not content_genres_str:
            return 0.0
        
        content_genres = json.loads(content_genres_str) if content_genres_str else []
        if not content_genres:
            return 0.0
        
        # 벡터 생성
        all_genres = set(user_genres.keys()) | set(content_genres)
        if not all_genres:
            return 0.0
        
        user_vec = np.array([user_genres.get(g, 0) for g in all_genres])
        content_vec = np.array([1.0 if g in content_genres else 0 for g in all_genres])
        
        # Cosine Similarity
        if np.linalg.norm(user_vec) == 0 or np.linalg.norm(content_vec) == 0:
            return 0.0
        
        similarity = np.dot(user_vec, content_vec) / (np.linalg.norm(user_vec) * np.linalg.norm(content_vec))
        return float(similarity)
    
    def calculate_mood_similarity(self, user_moods, content_moods_str):
        """분위기 유사도 계산"""
        if not user_moods or not content_moods_str:
            return 0.0
        
        content_moods = json.loads(content_moods_str) if content_moods_str else []
        if not content_moods:
            return 0.0
        
        # 벡터 생성
        all_moods = set(user_moods.keys()) | set(content_moods)
        if not all_moods:
            return 0.0
        
        user_vec = np.array([user_moods.get(m, 0) for m in all_moods])
        content_vec = np.array([1.0 if m in content_moods else 0 for m in all_moods])
        
        # Cosine Similarity
        if np.linalg.norm(user_vec) == 0 or np.linalg.norm(content_vec) == 0:
            return 0.0
        
        similarity = np.dot(user_vec, content_vec) / (np.linalg.norm(user_vec) * np.linalg.norm(content_vec))
        return float(similarity)
    
    def calculate_recommendation_score(self, user_profile, content):
        """
        추천 점수 계산
        
        Returns:
            float: 0.0 ~ 1.0
        """
        genre_sim = self.calculate_genre_similarity(
            user_profile['genre_vector'], 
            content.genres
        )
        
        mood_sim = self.calculate_mood_similarity(
            user_profile['mood_vector'],
            content.moods
        )
        
        # 인기도 정규화 (0 ~ 1)
        popularity_norm = min(content.popularity_score / 100.0, 1.0)
        
        # 가중치 결합
        score = (
            self.genre_weight * genre_sim +
            self.mood_weight * mood_sim +
            self.popularity_weight * popularity_norm
        )
        
        return score
    
    def generate_explanation(self, user_profile, content, similar_contents):
        """
        추천 이유 생성
        
        Args:
            user_profile: 사용자 취향 프로파일
            content: 추천된 콘텐츠
            similar_contents: 사용자가 좋아한 유사 콘텐츠들
        
        Returns:
            str: 추천 설명
        """
        explanations = []
        
        # 장르 유사성
        content_genres = json.loads(content.genres) if content.genres else []
        matching_genres = [g for g in content_genres if g in user_profile['genre_vector']]
        if matching_genres:
            explanations.append(f"선호하시는 '{', '.join(matching_genres[:2])}' 장르")
        
        # 분위기 유사성
        content_moods = json.loads(content.moods) if content.moods else []
        matching_moods = [m for m in content_moods if m in user_profile['mood_vector']]
        if matching_moods:
            explanations.append(f"'{', '.join(matching_moods[:2])}' 분위기")
        
        # 유사 콘텐츠
        if similar_contents:
            similar_titles = [c.title for c in similar_contents[:2]]
            explanations.append(f"좋아하신 '{similar_titles[0]}'과(와) 유사")
        
        if not explanations:
            return "당신의 취향에 맞는 새로운 콘텐츠입니다."
        
        return " | ".join(explanations)
    
    def recommend(self, user_profile, all_contents, user_rated_ids, limit=10):
        """
        추천 실행
        
        Args:
            user_profile: 사용자 취향 프로파일
            all_contents: 모든 콘텐츠 리스트
            user_rated_ids: 이미 평가한 콘텐츠 ID 세트
            limit: 추천 개수
        
        Returns:
            list: [(content, score, explanation), ...]
        """
        recommendations = []
        
        for content in all_contents:
            # 이미 평가한 콘텐츠는 제외
            if content.id in user_rated_ids:
                continue
            
            score = self.calculate_recommendation_score(user_profile, content)
            recommendations.append((content, score))
        
        # 점수순 정렬
        recommendations.sort(key=lambda x: x[1], reverse=True)
        
        # 상위 N개 선택 및 설명 생성
        result = []
        for content, score in recommendations[:limit]:
            # 유사한 이미 본 콘텐츠 찾기 (간단히 장르 매칭)
            similar_rated = []
            # 여기서는 간략화를 위해 생략, 필요시 구현
            
            explanation = self.generate_explanation(user_profile, content, similar_rated)
            result.append({
                'content': content.to_dict(),
                'score': round(score, 3),
                'explanation': explanation
            })
        
        return result

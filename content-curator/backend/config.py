import os

class Config:
    """애플리케이션 설정"""
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or 'sqlite:///content_curator.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # 추천 시스템 설정
    MIN_USER_SELECTIONS = 3  # 최소 선택 콘텐츠 수
    RECOMMENDATION_COUNT = 10  # 추천 개수
    
    # 가중치 설정
    GENRE_WEIGHT = 0.5
    MOOD_WEIGHT = 0.3
    POPULARITY_WEIGHT = 0.2

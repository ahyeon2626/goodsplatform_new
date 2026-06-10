from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class Content(db.Model):
    """콘텐츠 모델 (영화, 도서, 뮤지컬)"""
    __tablename__ = 'contents'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    content_type = db.Column(db.String(20), nullable=False)  # movie, book, musical
    genres = db.Column(db.String(200))  # JSON 문자열로 저장
    moods = db.Column(db.String(200))  # JSON 문자열로 저장
    keywords = db.Column(db.Text)  # JSON 문자열로 저장
    description = db.Column(db.Text)
    popularity_score = db.Column(db.Float, default=0.0)
    image_url = db.Column(db.String(500))
    release_year = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """딕셔너리로 변환"""
        import json
        return {
            'id': self.id,
            'title': self.title,
            'content_type': self.content_type,
            'genres': json.loads(self.genres) if self.genres else [],
            'moods': json.loads(self.moods) if self.moods else [],
            'keywords': json.loads(self.keywords) if self.keywords else [],
            'description': self.description,
            'popularity_score': self.popularity_score,
            'image_url': self.image_url,
            'release_year': self.release_year
        }


class User(db.Model):
    """사용자 모델"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # 관계
    preferences = db.relationship('UserPreference', backref='user', lazy=True, cascade='all, delete-orphan')
    ratings = db.relationship('Rating', backref='user', lazy=True, cascade='all, delete-orphan')


class UserPreference(db.Model):
    """사용자 취향 프로파일"""
    __tablename__ = 'user_preferences'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    genre_vector = db.Column(db.Text)  # JSON 문자열 {장르: 점수}
    mood_vector = db.Column(db.Text)  # JSON 문자열 {분위기: 점수}
    keyword_vector = db.Column(db.Text)  # JSON 문자열 {키워드: 빈도}
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """딕셔너리로 변환"""
        import json
        return {
            'genre_vector': json.loads(self.genre_vector) if self.genre_vector else {},
            'mood_vector': json.loads(self.mood_vector) if self.mood_vector else {},
            'keyword_vector': json.loads(self.keyword_vector) if self.keyword_vector else {}
        }


class Rating(db.Model):
    """사용자 평가 (좋아요/별점)"""
    __tablename__ = 'ratings'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    content_id = db.Column(db.Integer, db.ForeignKey('contents.id'), nullable=False)
    rating = db.Column(db.Float, nullable=False)  # 1.0 ~ 5.0
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # 관계
    content = db.relationship('Content', backref='ratings')

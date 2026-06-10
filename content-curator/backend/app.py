from flask import Flask, jsonify, request
from flask_cors import CORS
from config import Config
from models.content import db, User, Content, Rating, UserPreference
from utils.recommendation_engine import RecommendationEngine
import json

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)

db.init_app(app)

# 추천 엔진 초기화
recommender = RecommendationEngine(
    genre_weight=Config.GENRE_WEIGHT,
    mood_weight=Config.MOOD_WEIGHT,
    popularity_weight=Config.POPULARITY_WEIGHT
)


@app.route('/')
def index():
    """API 상태 확인"""
    return jsonify({
        'status': 'running',
        'message': 'Content Curator API',
        'version': '1.0.0'
    })


@app.route('/api/contents', methods=['GET'])
def get_contents():
    """콘텐츠 목록 조회"""
    content_type = request.args.get('type')  # movie, book, musical
    limit = request.args.get('limit', 50, type=int)
    
    query = Content.query
    if content_type:
        query = query.filter_by(content_type=content_type)
    
    contents = query.order_by(Content.popularity_score.desc()).limit(limit).all()
    
    return jsonify({
        'success': True,
        'count': len(contents),
        'contents': [c.to_dict() for c in contents]
    })


@app.route('/api/contents/<int:content_id>', methods=['GET'])
def get_content(content_id):
    """특정 콘텐츠 조회"""
    content = Content.query.get_or_404(content_id)
    return jsonify({
        'success': True,
        'content': content.to_dict()
    })


@app.route('/api/users', methods=['POST'])
def create_user():
    """사용자 생성"""
    data = request.get_json()
    username = data.get('username')
    
    if not username:
        return jsonify({'success': False, 'message': '사용자 이름이 필요합니다.'}), 400
    
    # 기존 사용자 확인
    existing_user = User.query.filter_by(username=username).first()
    if existing_user:
        return jsonify({
            'success': True,
            'user_id': existing_user.id,
            'message': '기존 사용자'
        })
    
    # 새 사용자 생성
    user = User(username=username)
    db.session.add(user)
    db.session.commit()
    
    return jsonify({
        'success': True,
        'user_id': user.id,
        'message': '사용자 생성 완료'
    }), 201


@app.route('/api/users/<int:user_id>/ratings', methods=['POST'])
def add_rating(user_id):
    """콘텐츠 평가 추가"""
    user = User.query.get_or_404(user_id)
    data = request.get_json()
    
    content_id = data.get('content_id')
    rating_value = data.get('rating', 5.0)
    
    if not content_id:
        return jsonify({'success': False, 'message': '콘텐츠 ID가 필요합니다.'}), 400
    
    content = Content.query.get_or_404(content_id)
    
    # 기존 평가 확인
    existing_rating = Rating.query.filter_by(user_id=user_id, content_id=content_id).first()
    if existing_rating:
        existing_rating.rating = rating_value
    else:
        rating = Rating(user_id=user_id, content_id=content_id, rating=rating_value)
        db.session.add(rating)
    
    db.session.commit()
    
    # 사용자 프로파일 업데이트
    update_user_profile(user_id)
    
    return jsonify({
        'success': True,
        'message': '평가가 저장되었습니다.'
    })


@app.route('/api/users/<int:user_id>/ratings', methods=['GET'])
def get_user_ratings(user_id):
    """사용자의 평가 목록 조회"""
    user = User.query.get_or_404(user_id)
    ratings = Rating.query.filter_by(user_id=user_id).all()
    
    return jsonify({
        'success': True,
        'count': len(ratings),
        'ratings': [{
            'content': rating.content.to_dict(),
            'rating': rating.rating,
            'created_at': rating.created_at.isoformat()
        } for rating in ratings]
    })


@app.route('/api/users/<int:user_id>/profile', methods=['GET'])
def get_user_profile(user_id):
    """사용자 취향 프로파일 조회"""
    user = User.query.get_or_404(user_id)
    preference = UserPreference.query.filter_by(user_id=user_id).first()
    
    if not preference:
        return jsonify({
            'success': False,
            'message': '프로파일이 없습니다. 먼저 콘텐츠를 평가해주세요.'
        }), 404
    
    profile_data = preference.to_dict()
    
    # 상위 장르/분위기 추출
    genre_vector = profile_data['genre_vector']
    mood_vector = profile_data['mood_vector']
    
    top_genres = sorted(genre_vector.items(), key=lambda x: x[1], reverse=True)[:5]
    top_moods = sorted(mood_vector.items(), key=lambda x: x[1], reverse=True)[:5]
    
    return jsonify({
        'success': True,
        'profile': {
            'genre_vector': genre_vector,
            'mood_vector': mood_vector,
            'keyword_vector': profile_data['keyword_vector'],
            'top_genres': [{'name': g, 'score': round(s, 3)} for g, s in top_genres],
            'top_moods': [{'name': m, 'score': round(s, 3)} for m, s in top_moods]
        }
    })


@app.route('/api/users/<int:user_id>/recommendations', methods=['GET'])
def get_recommendations(user_id):
    """사용자 맞춤 추천"""
    user = User.query.get_or_404(user_id)
    
    # 사용자 프로파일 조회
    preference = UserPreference.query.filter_by(user_id=user_id).first()
    if not preference:
        return jsonify({
            'success': False,
            'message': '프로파일이 없습니다. 먼저 콘텐츠를 평가해주세요.'
        }), 404
    
    user_profile = preference.to_dict()
    
    # 이미 평가한 콘텐츠 ID
    rated_ids = {r.content_id for r in user.ratings}
    
    # 콘텐츠 타입 필터
    content_type = request.args.get('type')
    limit = request.args.get('limit', 10, type=int)
    
    query = Content.query
    if content_type:
        query = query.filter_by(content_type=content_type)
    
    all_contents = query.all()
    
    # 추천 실행
    recommendations = recommender.recommend(
        user_profile=user_profile,
        all_contents=all_contents,
        user_rated_ids=rated_ids,
        limit=limit
    )
    
    return jsonify({
        'success': True,
        'count': len(recommendations),
        'recommendations': recommendations
    })


def update_user_profile(user_id):
    """사용자 프로파일 업데이트"""
    # 사용자의 모든 평가 가져오기
    ratings = Rating.query.filter_by(user_id=user_id).all()
    
    if not ratings:
        return
    
    # (콘텐츠, 평점) 튜플 생성
    user_ratings = [(r.content, r.rating) for r in ratings]
    
    # 프로파일 생성
    profile = recommender.build_user_profile(user_ratings)
    
    # DB에 저장
    preference = UserPreference.query.filter_by(user_id=user_id).first()
    if preference:
        preference.genre_vector = json.dumps(profile['genre_vector'], ensure_ascii=False)
        preference.mood_vector = json.dumps(profile['mood_vector'], ensure_ascii=False)
        preference.keyword_vector = json.dumps(profile['keyword_vector'], ensure_ascii=False)
    else:
        preference = UserPreference(
            user_id=user_id,
            genre_vector=json.dumps(profile['genre_vector'], ensure_ascii=False),
            mood_vector=json.dumps(profile['mood_vector'], ensure_ascii=False),
            keyword_vector=json.dumps(profile['keyword_vector'], ensure_ascii=False)
        )
        db.session.add(preference)
    
    db.session.commit()


@app.route('/api/init-db', methods=['POST'])
def init_database():
    """데이터베이스 초기화"""
    db.drop_all()
    db.create_all()
    return jsonify({
        'success': True,
        'message': '데이터베이스가 초기화되었습니다.'
    })


if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=5000)

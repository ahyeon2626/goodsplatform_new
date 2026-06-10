"""샘플 데이터 생성 스크립트"""
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import app, db
from models.content import Content
import json


def create_sample_movies():
    """영화 샘플 데이터"""
    movies = [
        {
            'title': '기생충',
            'content_type': 'movie',
            'genres': ['드라마', '스릴러', '코미디'],
            'moods': ['긴장감', '블랙코미디', '사회비판'],
            'keywords': ['계급', '가족', '반전', '사회문제'],
            'description': '전원 백수인 기택 가족이 부자 박사장 가족에게 들어가면서 벌어지는 이야기',
            'popularity_score': 98.5,
            'release_year': 2019
        },
        {
            'title': '인터스텔라',
            'content_type': 'movie',
            'genres': ['SF', '드라마', '어드벤처'],
            'moods': ['감동', '장엄', '철학적'],
            'keywords': ['우주', '시간', '가족애', '희생'],
            'description': '인류의 생존을 위해 새로운 행성을 찾아 떠나는 우주 탐험',
            'popularity_score': 95.0,
            'release_year': 2014
        },
        {
            'title': '라라랜드',
            'content_type': 'movie',
            'genres': ['로맨스', '뮤지컬', '드라마'],
            'moods': ['감성', '꿈', '아련함'],
            'keywords': ['사랑', '꿈', '음악', '성장'],
            'description': 'LA에서 꿈을 쫓는 두 남녀의 사랑 이야기',
            'popularity_score': 90.0,
            'release_year': 2016
        },
        {
            'title': '어바웃 타임',
            'content_type': 'movie',
            'genres': ['로맨스', '드라마', '판타지'],
            'moods': ['따뜻함', '감동', '행복'],
            'keywords': ['시간여행', '가족', '사랑', '일상'],
            'description': '시간을 되돌릴 수 있는 능력을 가진 남자의 사랑 이야기',
            'popularity_score': 88.0,
            'release_year': 2013
        },
        {
            'title': '조커',
            'content_type': 'movie',
            'genres': ['드라마', '스릴러', '범죄'],
            'moods': ['어둠', '광기', '우울'],
            'keywords': ['악당', '사회', '정신', '고독'],
            'description': '광대에서 악당이 되어가는 남자의 이야기',
            'popularity_score': 92.0,
            'release_year': 2019
        },
        {
            'title': '코코',
            'content_type': 'movie',
            'genres': ['애니메이션', '가족', '판타지'],
            'moods': ['따뜻함', '감동', '밝음'],
            'keywords': ['가족', '음악', '죽음', '기억'],
            'description': '죽은 자들의 세계에서 펼�치는 가족의 이야기',
            'popularity_score': 94.0,
            'release_year': 2017
        },
        {
            'title': '위플래쉬',
            'content_type': 'movie',
            'genres': ['드라마', '음악'],
            'moods': ['긴장감', '열정', '강렬함'],
            'keywords': ['음악', '도전', '완벽', '열정'],
            'description': '완벽을 추구하는 드러머와 교수의 치열한 대결',
            'popularity_score': 89.0,
            'release_year': 2014
        },
        {
            'title': '겨울왕국',
            'content_type': 'movie',
            'genres': ['애니메이션', '가족', '판타지'],
            'moods': ['밝음', '감동', '신남'],
            'keywords': ['마법', '자매', '사랑', '용기'],
            'description': '마법의 힘을 가진 엘사와 동생 안나의 모험',
            'popularity_score': 96.0,
            'release_year': 2013
        },
        {
            'title': '쇼생크 탈출',
            'content_type': 'movie',
            'genres': ['드라마'],
            'moods': ['희망', '감동', '긴장감'],
            'keywords': ['자유', '희망', '우정', '인내'],
            'description': '억울하게 수감된 은행가의 탈출 이야기',
            'popularity_score': 99.0,
            'release_year': 1994
        },
        {
            'title': '인생은 아름다워',
            'content_type': 'movie',
            'genres': ['드라마', '코미디', '전쟁'],
            'moods': ['따뜻함', '감동', '유머'],
            'keywords': ['가족', '희생', '사랑', '희망'],
            'description': '수용소에서도 아들에게 희망을 주는 아버지의 이야기',
            'popularity_score': 93.0,
            'release_year': 1997
        }
    ]
    
    return movies


def create_sample_books():
    """도서 샘플 데이터"""
    books = [
        {
            'title': '미드나잇 라이브러리',
            'content_type': 'book',
            'genres': ['판타지', '드라마', '철학'],
            'moods': ['위로', '철학적', '감동'],
            'keywords': ['선택', '후회', '삶', '희망'],
            'description': '죽음과 삶 사이의 도서관에서 인생의 선택을 돌아보는 이야기',
            'popularity_score': 91.0,
            'release_year': 2020
        },
        {
            'title': '아몬드',
            'content_type': 'book',
            'genres': ['드라마', '성장'],
            'moods': ['감동', '따뜻함', '성장'],
            'keywords': ['감정', '성장', '우정', '차이'],
            'description': '감정을 느끼지 못하는 소년의 성장 이야기',
            'popularity_score': 88.0,
            'release_year': 2017
        },
        {
            'title': '82년생 김지영',
            'content_type': 'book',
            'genres': ['드라마', '사회'],
            'moods': ['공감', '현실', '우울'],
            'keywords': ['여성', '사회', '현실', '가족'],
            'description': '평범한 여성의 일생을 통해 본 한국 사회',
            'popularity_score': 90.0,
            'release_year': 2016
        },
        {
            'title': '해리포터와 마법사의 돌',
            'content_type': 'book',
            'genres': ['판타지', '모험', '성장'],
            'moods': ['신남', '모험', '마법'],
            'keywords': ['마법', '우정', '선과악', '성장'],
            'description': '마법 학교에 입학한 소년의 모험',
            'popularity_score': 97.0,
            'release_year': 1997
        },
        {
            'title': '나미야 잡화점의 기적',
            'content_type': 'book',
            'genres': ['판타지', '드라마'],
            'moods': ['따뜻함', '감동', '희망'],
            'keywords': ['시간', '연결', '위로', '기적'],
            'description': '시간을 넘어 고민을 주고받는 잡화점 이야기',
            'popularity_score': 89.0,
            'release_year': 2012
        },
        {
            'title': '연금술사',
            'content_type': 'book',
            'genres': ['모험', '철학', '성장'],
            'moods': ['희망', '철학적', '여행'],
            'keywords': ['꿈', '운명', '여행', '자아'],
            'description': '자신의 운명을 찾아 떠나는 소년의 여정',
            'popularity_score': 92.0,
            'release_year': 1988
        },
        {
            'title': '완득이',
            'content_type': 'book',
            'genres': ['드라마', '성장'],
            'moods': ['유머', '따뜻함', '감동'],
            'keywords': ['가족', '성장', '학교', '현실'],
            'description': '다문화 가정 소년의 성장 이야기',
            'popularity_score': 85.0,
            'release_year': 2008
        },
        {
            'title': '데미안',
            'content_type': 'book',
            'genres': ['철학', '성장', '드라마'],
            'moods': ['철학적', '어둠', '성장'],
            'keywords': ['자아', '선과악', '성장', '내면'],
            'description': '자아를 찾아가는 청년의 정신적 성장 소설',
            'popularity_score': 87.0,
            'release_year': 1919
        }
    ]
    
    return books


def create_sample_musicals():
    """뮤지컬 샘플 데이터"""
    musicals = [
        {
            'title': '레미제라블',
            'content_type': 'musical',
            'genres': ['드라마', '뮤지컬', '역사'],
            'moods': ['감동', '장엄', '비극'],
            'keywords': ['혁명', '사랑', '희생', '정의'],
            'description': '19세기 프랑스 혁명기를 배경으로 한 대서사',
            'popularity_score': 96.0,
            'release_year': 1985
        },
        {
            'title': '위키드',
            'content_type': 'musical',
            'genres': ['판타지', '뮤지컬', '드라마'],
            'moods': ['신남', '감동', '마법'],
            'keywords': ['우정', '마법', '편견', '진실'],
            'description': '오즈의 마법사 이전 이야기, 녹색 마녀의 진실',
            'popularity_score': 94.0,
            'release_year': 2003
        },
        {
            'title': '맘마미아',
            'content_type': 'musical',
            'genres': ['뮤지컬', '코미디', '로맨스'],
            'moods': ['밝음', '신남', '행복'],
            'keywords': ['가족', '사랑', '결혼', '음악'],
            'description': 'ABBA의 음악으로 만든 유쾌한 가족 이야기',
            'popularity_score': 91.0,
            'release_year': 1999
        },
        {
            'title': '시카고',
            'content_type': 'musical',
            'genres': ['뮤지컬', '범죄', '코미디'],
            'moods': ['화려함', '강렬함', '섹시'],
            'keywords': ['범죄', '명성', '재즈', '욕망'],
            'description': '1920년대 시카고를 배경으로 한 범죄 뮤지컬',
            'popularity_score': 90.0,
            'release_year': 1975
        },
        {
            'title': '캣츠',
            'content_type': 'musical',
            'genres': ['뮤지컬', '판타지'],
            'moods': ['신비', '몽환', '감성'],
            'keywords': ['고양이', '춤', '환상', '재탄생'],
            'description': '고양이들의 축제를 그린 환상적인 뮤지컬',
            'popularity_score': 88.0,
            'release_year': 1981
        },
        {
            'title': '지킬 앤 하이드',
            'content_type': 'musical',
            'genres': ['드라마', '스릴러', '뮤지컬'],
            'moods': ['긴장감', '어둠', '강렬함'],
            'keywords': ['이중인격', '선과악', '실험', '사랑'],
            'description': '한 인간의 선과 악을 다룬 심리 스릴러',
            'popularity_score': 89.0,
            'release_year': 1990
        },
        {
            'title': '오페라의 유령',
            'content_type': 'musical',
            'genres': ['로맨스', '뮤지컬', '드라마'],
            'moods': ['감성', '장엄', '비극'],
            'keywords': ['사랑', '음악', '광기', '아름다움'],
            'description': '파리 오페라 극장의 유령과 프리마돈나의 이야기',
            'popularity_score': 97.0,
            'release_year': 1986
        }
    ]
    
    return musicals


def seed_database():
    """데이터베이스에 샘플 데이터 추가"""
    with app.app_context():
        # 데이터베이스 테이블 생성
        db.create_all()
        
        # 기존 데이터 삭제
        Content.query.delete()
        
        # 영화 추가
        for movie_data in create_sample_movies():
            movie = Content(
                title=movie_data['title'],
                content_type=movie_data['content_type'],
                genres=json.dumps(movie_data['genres'], ensure_ascii=False),
                moods=json.dumps(movie_data['moods'], ensure_ascii=False),
                keywords=json.dumps(movie_data['keywords'], ensure_ascii=False),
                description=movie_data['description'],
                popularity_score=movie_data['popularity_score'],
                release_year=movie_data['release_year']
            )
            db.session.add(movie)
        
        # 도서 추가
        for book_data in create_sample_books():
            book = Content(
                title=book_data['title'],
                content_type=book_data['content_type'],
                genres=json.dumps(book_data['genres'], ensure_ascii=False),
                moods=json.dumps(book_data['moods'], ensure_ascii=False),
                keywords=json.dumps(book_data['keywords'], ensure_ascii=False),
                description=book_data['description'],
                popularity_score=book_data['popularity_score'],
                release_year=book_data['release_year']
            )
            db.session.add(book)
        
        # 뮤지컬 추가
        for musical_data in create_sample_musicals():
            musical = Content(
                title=musical_data['title'],
                content_type=musical_data['content_type'],
                genres=json.dumps(musical_data['genres'], ensure_ascii=False),
                moods=json.dumps(musical_data['moods'], ensure_ascii=False),
                keywords=json.dumps(musical_data['keywords'], ensure_ascii=False),
                description=musical_data['description'],
                popularity_score=musical_data['popularity_score'],
                release_year=musical_data['release_year']
            )
            db.session.add(musical)
        
        db.session.commit()
        print(f"✅ 샘플 데이터 추가 완료:")
        print(f"   - 영화: {len(create_sample_movies())}개")
        print(f"   - 도서: {len(create_sample_books())}개")
        print(f"   - 뮤지컬: {len(create_sample_musicals())}개")


if __name__ == '__main__':
    seed_database()

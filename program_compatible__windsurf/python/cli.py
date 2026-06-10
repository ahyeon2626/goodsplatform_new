#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
CLI 인터페이스
PHP에서 호출할 수 있는 명령줄 인터페이스
"""

import sys
import json
import argparse
from api_client import KobisAPIClient
from recommender import ContentRecommender
from analyzer import TasteAnalyzer

def search_movies_by_genre(genre, limit=20):
    """장르별 영화 검색"""
    api_key = "6b12f7b531a3d2495712e66a89436180"
    client = KobisAPIClient(api_key)
    
    movies = client.search_movies_by_genre(genre, limit)
    
    return {
        'success': True,
        'movies': movies,
        'count': len(movies)
    }

def search_movies_by_keyword(keyword, limit=20):
    """키워드로 영화 검색"""
    api_key = "6b12f7b531a3d2495712e66a89436180"
    client = KobisAPIClient(api_key)
    
    movies = client.search_by_keyword(keyword, limit)
    
    return {
        'success': True,
        'movies': movies,
        'count': len(movies)
    }

def create_user_profile(ratings_data):
    """사용자 취향 프로파일 생성"""
    recommender = ContentRecommender()
    
    profile = recommender.create_user_profile(ratings_data)
    
    return {
        'success': True,
        'profile': profile
    }

def generate_recommendations(user_profile, contents, top_n=10):
    """추천 생성"""
    recommender = ContentRecommender()
    
    # 이미 평가한 콘텐츠 ID 추출
    exclude_ids = []
    
    recommendations = recommender.recommend(
        user_profile,
        contents,
        top_n=top_n,
        exclude_ids=exclude_ids
    )
    
    return {
        'success': True,
        'recommendations': recommendations,
        'count': len(recommendations)
    }

def analyze_taste(user_profile, rated_contents):
    """취향 분석"""
    analyzer = TasteAnalyzer()
    
    report = analyzer.generate_report(user_profile, rated_contents)
    
    return {
        'success': True,
        'report': report
    }

def main():
    parser = argparse.ArgumentParser(description='Culture Curator CLI')
    
    # 작업 타입
    parser.add_argument('--action', type=str, required=True,
                       choices=['search-genre', 'search-keyword', 'create-profile', 'recommend', 'analyze'],
                       help='수행할 작업')
    
    # 공통 파라미터
    parser.add_argument('--input', type=str, help='입력 JSON 파일 경로')
    parser.add_argument('--genre', type=str, help='검색할 장르')
    parser.add_argument('--keyword', type=str, help='검색 키워드')
    parser.add_argument('--limit', type=int, default=20, help='결과 개수 제한')
    
    args = parser.parse_args()
    
    try:
        result = None
        
        if args.action == 'search-genre':
            if not args.genre:
                raise ValueError('--genre 파라미터가 필요합니다')
            result = search_movies_by_genre(args.genre, args.limit)
            
        elif args.action == 'search-keyword':
            if not args.keyword:
                raise ValueError('--keyword 파라미터가 필요합니다')
            result = search_movies_by_keyword(args.keyword, args.limit)
            
        elif args.action == 'create-profile':
            if not args.input:
                raise ValueError('--input 파라미터가 필요합니다')
            
            with open(args.input, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            result = create_user_profile(data.get('ratings', []))
            
        elif args.action == 'recommend':
            if not args.input:
                raise ValueError('--input 파라미터가 필요합니다')
            
            with open(args.input, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            result = generate_recommendations(
                data.get('user_profile', {}),
                data.get('contents', []),
                data.get('top_n', 10)
            )
            
        elif args.action == 'analyze':
            if not args.input:
                raise ValueError('--input 파라미터가 필요합니다')
            
            with open(args.input, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            result = analyze_taste(
                data.get('user_profile', {}),
                data.get('rated_contents', [])
            )
        
        # 결과 출력
        print(json.dumps(result, ensure_ascii=False, indent=2))
        
    except Exception as e:
        error_result = {
            'success': False,
            'error': str(e)
        }
        print(json.dumps(error_result, ensure_ascii=False, indent=2))
        sys.exit(1)

if __name__ == '__main__':
    main()

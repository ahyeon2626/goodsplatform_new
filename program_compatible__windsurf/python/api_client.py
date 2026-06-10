#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
영화진흥위원회(KOBIS) API 클라이언트
장르별 영화 검색 기능 제공
"""

import requests
import json
from typing import List, Dict, Optional
from datetime import datetime, timedelta

class KobisAPIClient:
    """영화진흥위원회 API 클라이언트"""
    
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.base_url = "http://www.kobis.or.kr/kobisopenapi/webservice/rest"
        
    def search_movies_by_genre(self, genre: str, limit: int = 20) -> List[Dict]:
        """
        장르별 영화 검색
        
        Args:
            genre: 장르명 (드라마, 액션, 코미디 등)
            limit: 최대 결과 수
            
        Returns:
            영화 목록
        """
        # 영화목록 API 사용
        url = f"{self.base_url}/movie/searchMovieList.json"
        
        params = {
            'key': self.api_key,
            'repGenreNm': genre,
            'itemPerPage': limit,
            'curPage': 1
        }
        
        try:
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            if 'movieListResult' in data and 'movieList' in data['movieListResult']:
                movies = data['movieListResult']['movieList']
                return self._parse_movie_list(movies)
            else:
                return []
                
        except requests.RequestException as e:
            print(f"API 요청 실패: {e}")
            return []
    
    def get_movie_detail(self, movie_code: str) -> Optional[Dict]:
        """
        영화 상세 정보 조회
        
        Args:
            movie_code: 영화 코드
            
        Returns:
            영화 상세 정보
        """
        url = f"{self.base_url}/movie/searchMovieInfo.json"
        
        params = {
            'key': self.api_key,
            'movieCd': movie_code
        }
        
        try:
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            if 'movieInfoResult' in data and 'movieInfo' in data['movieInfoResult']:
                return self._parse_movie_detail(data['movieInfoResult']['movieInfo'])
            else:
                return None
                
        except requests.RequestException as e:
            print(f"API 요청 실패: {e}")
            return None
    
    def get_daily_boxoffice(self, target_date: str = None) -> List[Dict]:
        """
        일별 박스오피스 조회
        
        Args:
            target_date: 조회 날짜 (YYYYMMDD), 기본값은 어제
            
        Returns:
            박스오피스 영화 목록
        """
        if target_date is None:
            yesterday = datetime.now() - timedelta(days=1)
            target_date = yesterday.strftime('%Y%m%d')
        
        url = f"{self.base_url}/boxoffice/searchDailyBoxOfficeList.json"
        
        params = {
            'key': self.api_key,
            'targetDt': target_date
        }
        
        try:
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            if 'boxOfficeResult' in data and 'dailyBoxOfficeList' in data['boxOfficeResult']:
                return data['boxOfficeResult']['dailyBoxOfficeList']
            else:
                return []
                
        except requests.RequestException as e:
            print(f"API 요청 실패: {e}")
            return []
    
    def search_by_keyword(self, keyword: str, limit: int = 20) -> List[Dict]:
        """
        키워드로 영화 검색
        
        Args:
            keyword: 검색 키워드
            limit: 최대 결과 수
            
        Returns:
            영화 목록
        """
        url = f"{self.base_url}/movie/searchMovieList.json"
        
        params = {
            'key': self.api_key,
            'movieNm': keyword,
            'itemPerPage': limit,
            'curPage': 1
        }
        
        try:
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            if 'movieListResult' in data and 'movieList' in data['movieListResult']:
                movies = data['movieListResult']['movieList']
                return self._parse_movie_list(movies)
            else:
                return []
                
        except requests.RequestException as e:
            print(f"API 요청 실패: {e}")
            return []
    
    def _parse_movie_list(self, movies: List[Dict]) -> List[Dict]:
        """영화 목록 파싱"""
        parsed_movies = []
        
        for movie in movies:
            parsed_movie = {
                'movie_code': movie.get('movieCd', ''),
                'title': movie.get('movieNm', ''),
                'title_en': movie.get('movieNmEn', ''),
                'year': movie.get('prdtYear', ''),
                'directors': movie.get('directors', []),
                'genres': [g.get('genreNm', '') for g in movie.get('genres', [])],
                'nation': movie.get('repNationNm', ''),
                'type': movie.get('typeNm', '')
            }
            parsed_movies.append(parsed_movie)
        
        return parsed_movies
    
    def _parse_movie_detail(self, movie_info: Dict) -> Dict:
        """영화 상세 정보 파싱"""
        return {
            'movie_code': movie_info.get('movieCd', ''),
            'title': movie_info.get('movieNm', ''),
            'title_en': movie_info.get('movieNmEn', ''),
            'year': movie_info.get('prdtYear', ''),
            'open_date': movie_info.get('openDt', ''),
            'running_time': movie_info.get('showTm', ''),
            'directors': [d.get('peopleNm', '') for d in movie_info.get('directors', [])],
            'actors': [a.get('peopleNm', '') for a in movie_info.get('actors', [])[:5]],
            'genres': [g.get('genreNm', '') for g in movie_info.get('genres', [])],
            'nations': [n.get('nationNm', '') for n in movie_info.get('nations', [])],
            'watch_grade': movie_info.get('audits', [{}])[0].get('watchGradeNm', '') if movie_info.get('audits') else '',
            'type': movie_info.get('typeNm', '')
        }


# 사용 예시
if __name__ == "__main__":
    # API 키
    API_KEY = "6b12f7b531a3d2495712e66a89436180"
    
    # 클라이언트 초기화
    client = KobisAPIClient(API_KEY)
    
    # 장르별 영화 검색
    print("=== 드라마 장르 영화 검색 ===")
    drama_movies = client.search_movies_by_genre("드라마", limit=5)
    for movie in drama_movies:
        print(f"- {movie['title']} ({movie['year']})")
        print(f"  장르: {', '.join(movie['genres'])}")
        print(f"  감독: {', '.join([d.get('peopleNm', '') for d in movie['directors']])}")
        print()
    
    # 키워드 검색
    print("=== '어벤져스' 검색 ===")
    avengers = client.search_by_keyword("어벤져스", limit=3)
    for movie in avengers:
        print(f"- {movie['title']} ({movie['year']})")
        print()
    
    # 박스오피스
    print("=== 일별 박스오피스 TOP 5 ===")
    boxoffice = client.get_daily_boxoffice()[:5]
    for idx, movie in enumerate(boxoffice, 1):
        print(f"{idx}. {movie.get('movieNm')} (개봉일: {movie.get('openDt')})")

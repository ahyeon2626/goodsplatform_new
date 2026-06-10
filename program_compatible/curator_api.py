import sys
import json
import requests
import os

# --- Configuration & Keys ---
KOFIC_KEY = '6b12f7b531a3d2495712e66a89436180'
NAVER_CLIENT_ID = 'HUgg2tqenenO6vvTnLGD'
NAVER_CLIENT_SECRET = 'SQSFpOSm1J'

# Determine script directory for robust file paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MUSICAL_DATA_PATH = os.path.join(BASE_DIR, 'musical_data.json')
OUTPUT_DIR = os.path.join(BASE_DIR, 'out')
OUTPUT_FILE = os.path.join(OUTPUT_DIR, 'curator_result.html')

if not os.path.exists(OUTPUT_DIR):
    os.makedirs(OUTPUT_DIR)

def get_movie_data(keyword):
    """
    KOFIC API를 사용하여 영화 정보를 검색합니다.
    Ref: http://www.kobis.or.kr/kobisopenapi/homepg/apiservice/searchServiceInfo.do
    """
    url = "http://www.kobis.or.kr/kobisopenapi/webservice/rest/movie/searchMovieList.json"
    params = {
        'key': KOFIC_KEY,
        'movieNm': keyword,
        'itemPerPage': 10
    }
    
    try:
        res = requests.get(url, params=params)
        data = res.json()
        
        if 'movieListResult' not in data or 'movieList' not in data['movieListResult']:
            return []
            
        movies = data['movieListResult']['movieList']
        result_list = []
        for m in movies:
            result_list.append({
                'title': m['movieNm'],
                'sub_title': m.get('movieNmEn', ''),
                'details': f"장르: {m['repGenreNm']} | 개봉: {m['openDt']} | 감독: {', '.join([d['peopleNm'] for d in m['directors']])}",
                'desc': "영화진흥위원회 데이터 제공"
            })
        return result_list
    except Exception as e:
        return [{'title': 'Error', 'details': str(e), 'desc': ''}]

def get_book_data(keyword):
    """
    Naver Books API를 사용하여 도서 정보를 검색합니다.
    """
    url = "https://openapi.naver.com/v1/search/book.json"
    headers = {
        'X-Naver-Client-Id': NAVER_CLIENT_ID,
        'X-Naver-Client-Secret': NAVER_CLIENT_SECRET
    }
    params = {'query': keyword, 'display': 10}
    
    try:
        res = requests.get(url, headers=headers, params=params)
        data = res.json()
        
        if 'items' not in data:
            return []
            
        books = data['items']
        result_list = []
        for b in books:
            result_list.append({
                'title': b['title'],
                'sub_title': b.get('author', ''),
                'details': f"출판사: {b['publisher']} | 가격: {b['discount']}원",
                'desc': b.get('description', ''),
                'image': b.get('image', '')
            })
        return result_list
    except Exception as e:
        return [{'title': 'Error', 'details': str(e), 'desc': ''}]

def get_musical_data(keyword):
    """
    로컬 mock 데이터를 사용하여 뮤지컬 정보를 검색합니다.
    """
    try:
        with open(MUSICAL_DATA_PATH, 'r', encoding='utf-8') as f:
            musicals = json.load(f)
        
        # Keyword filtering
        filtered = [m for m in musicals if keyword in m['title'] or keyword in "".join(m['genre'])]
        
        result_list = []
        for m in filtered:
            result_list.append({
                'title': m['title'],
                'sub_title': m['theater'],
                'details': f"장르: {', '.join(m['genre'])} | 기간: {m['start_date']}~{m['end_date']}",
                'desc': m['synopsis']
            })
        return result_list
    except Exception as e:
        return [{'title': 'Error', 'details': f"Local Data Error: {str(e)}", 'desc': ''}]

def generate_html(category, keyword, items):
    html = f"""
    <div class='result-header'>
        <h2>'{keyword}' 검색 결과 ({category})</h2>
    </div>
    <div class='container'>
    """
    
    if not items:
        html += "<div class='no-result'>검색 결과가 없습니다.</div>"
    
    for item in items:
        image_tag = f"<img src='{item['image']}' class='cover-img'>" if 'image' in item and item['image'] else ""
        
        html += f"""
        <div class="card">
            {image_tag}
            <div class="card-content">
                <div class="title">{item['title']}</div>
                <div class="sub-title">{item.get('sub_title', '')}</div>
                <div class="msg">{item['details']}</div>
                <div class="desc">{item['desc'][:100]}...</div>
            </div>
        </div>
        """
    
    html += "</div>"
    return html

# --- Main Execution ---
if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("<div class='error'>파라미터가 부족합니다.</div>")
        sys.exit()
        
    category = sys.argv[1] # movie, book, musical
    keyword = sys.argv[2]
    
    items = []
    
    if category == 'movie':
        items = get_movie_data(keyword)
    elif category == 'book':
        items = get_book_data(keyword)
    elif category == 'musical':
        items = get_musical_data(keyword)
    
    output_html = generate_html(category, keyword, items)
    
    # Simple CSS injection for standalone look if included
    style = """
    <style>
      .container { display: flex; flex-wrap: wrap; gap: 20px; justify-content: center; }
      .card { background: white; width: 300px; padding: 20px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); display: flex; flex-direction: column; }
      .cover-img { width: 100%; height: 200px; object-fit: cover; border-radius: 8px; margin-bottom: 10px; }
      .title { font-size: 18px; font-weight: bold; margin-bottom: 5px; color: #333; }
      .sub-title { font-size: 14px; color: #555; margin-bottom: 10px; }
      .msg { font-size: 13px; color: #777; margin-bottom: 10px; }
      .desc { font-size: 13px; color: #444; line-height: 1.4; }
      .result-header { text-align: center; width: 100%; margin-bottom: 20px; }
    </style>
    """
    
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        f.write(style + output_html)
    
    # Optional: Print to stdout for debugging
    # print("Saved to " + target_file)

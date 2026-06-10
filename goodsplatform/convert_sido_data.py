#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""
한국 시도 경계 데이터 (BND_SIDO_PG) Shapefile을 GeoJSON으로 변환
"""

import os
import json
import geopandas as gpd
from pathlib import Path
import warnings
warnings.filterwarnings('ignore')

def check_dependencies():
    """필요한 라이브러리 확인"""
    try:
        import geopandas
        import shapely
        print("✅ 필요한 라이브러리가 설치되어 있습니다.")
        return True
    except ImportError as e:
        print(f"❌ 필요한 라이브러리가 없습니다: {e}")
        print("다음 명령어로 설치하세요:")
        print("pip3 install geopandas shapely")
        return False

def convert_sido_shapefile():
    """
    BND_SIDO_PG Shapefile을 GeoJSON으로 변환
    """
    shapefile_path = Path("../BND_SIDO_PG/BND_SIDO_PG.shp")
    
    if not shapefile_path.exists():
        print(f"❌ Shapefile을 찾을 수 없습니다: {shapefile_path}")
        return None
    
    print(f"📖 읽는 중: {shapefile_path}")
    
    try:
        # 여러 인코딩 시도
        encodings = ['utf-8', 'cp949', 'euc-kr', 'latin1']
        gdf = None
        
        for encoding in encodings:
            try:
                print(f"   - {encoding} 인코딩으로 시도 중...")
                gdf = gpd.read_file(shapefile_path, encoding=encoding)
                print(f"   - ✅ {encoding} 인코딩으로 성공!")
                break
            except UnicodeDecodeError:
                print(f"   - ❌ {encoding} 인코딩 실패")
                continue
        
        if gdf is None:
            print("   - ❌ 모든 인코딩 시도 실패")
            return None
            
        print(f"   - 레코드 수: {len(gdf)}")
        print(f"   - 컬럼: {list(gdf.columns)}")
        
        # 컬럼 정보 출력
        if 'CTP_KOR_NM' in gdf.columns:
            print(f"   - 시도명: {list(gdf['CTP_KOR_NM'].unique())}")
        elif 'SIDO_NM' in gdf.columns:
            print(f"   - 시도명: {list(gdf['SIDO_NM'].unique())}")
        
        # 좌표계 확인 및 변환
        if gdf.crs is None:
            print("   - 좌표계 정보가 없습니다. WGS84로 가정합니다.")
            gdf.crs = "EPSG:4326"
        elif gdf.crs.to_epsg() != 4326:
            print(f"   - 좌표계를 {gdf.crs}에서 WGS84로 변환 중...")
            gdf = gdf.to_crs("EPSG:4326")
        else:
            print("   - 이미 WGS84 좌표계입니다.")
        
        # 데이터 단순화 (파일 크기 최적화)
        print("   - 데이터 단순화 중...")
        gdf['geometry'] = gdf.geometry.simplify(tolerance=0.001, preserve_topology=True)
        
        # 출력 디렉토리 생성
        output_dir = Path("data")
        output_dir.mkdir(exist_ok=True)
        
        # 개별 시도별 GeoJSON 파일 생성
        sido_code_mapping = {
            '서울특별시': 'seoul',
            '부산광역시': 'busan', 
            '대구광역시': 'daegu',
            '인천광역시': 'incheon',
            '광주광역시': 'gwangju',
            '대전광역시': 'daejeon',
            '울산광역시': 'ulsan',
            '세종특별자치시': 'sejong',
            '경기도': 'gyeonggi',
            '강원특별자치도': 'gangwon',
            '충청북도': 'chungbuk',
            '충청남도': 'chungnam',
            '전북특별자치도': 'jeonbuk',
            '전라남도': 'jeonnam',
            '경상북도': 'gyeongbuk',
            '경상남도': 'gyeongnam',
            '제주특별자치도': 'jeju'
        }
        
        # 시도명 컬럼 확인
        sido_column = None
        if 'CTP_KOR_NM' in gdf.columns:
            sido_column = 'CTP_KOR_NM'
        elif 'SIDO_NM' in gdf.columns:
            sido_column = 'SIDO_NM'
        elif 'NAME' in gdf.columns:
            sido_column = 'NAME'
        else:
            print("❌ 시도명 컬럼을 찾을 수 없습니다.")
            return None
        
        individual_files = []
        all_features = []
        
        for _, row in gdf.iterrows():
            sido_name = row[sido_column]
            sido_code = sido_code_mapping.get(sido_name, sido_name.lower())
            
            # 개별 시도 데이터
            sido_gdf = gdf[gdf[sido_column] == sido_name].copy()
            
            # 속성 정보 추가
            sido_gdf['sido_name'] = sido_name
            sido_gdf['sido_code'] = sido_code
            
            # GeoJSON으로 변환
            geojson_data = json.loads(sido_gdf.to_json())
            
            # 개별 파일 저장
            output_file = output_dir / f"sido_{sido_code}.geojson"
            with open(output_file, 'w', encoding='utf-8') as f:
                json.dump(geojson_data, f, ensure_ascii=False, indent=2)
            
            file_size = output_file.stat().st_size / 1024  # KB
            individual_files.append({
                'name': sido_name,
                'code': sido_code,
                'file': output_file.name,
                'size': file_size
            })
            
            print(f"✅ 변환 완료: sido_{sido_code}.geojson ({file_size:.1f} KB)")
            
            # 통합 파일을 위해 features 수집
            for feature in geojson_data['features']:
                all_features.append(feature)
        
        # 통합 GeoJSON 파일 생성
        print("\n🔗 통합 시도 GeoJSON 파일 생성 중...")
        combined_geojson = {
            "type": "FeatureCollection",
            "features": all_features
        }
        
        combined_file = output_dir / "korea-sido-boundaries.geojson"
        with open(combined_file, 'w', encoding='utf-8') as f:
            json.dump(combined_geojson, f, ensure_ascii=False, indent=2)
        
        combined_size = combined_file.stat().st_size / (1024 * 1024)  # MB
        print(f"✅ 통합 파일 생성 완료: {combined_file.name} ({combined_size:.1f} MB)")
        print(f"   총 {len(all_features)}개의 시도 포함")
        
        return individual_files, combined_file
        
    except Exception as e:
        print(f"❌ 변환 실패: {e}")
        return None

def create_sido_mapping(individual_files):
    """
    시도 매핑 JSON 파일 생성
    """
    mapping = {}
    for file_info in individual_files:
        mapping[file_info['code']] = {
            'name': file_info['name'],
            'file': file_info['file']
        }
    
    output_file = Path("data/sido-mapping.json")
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(mapping, f, ensure_ascii=False, indent=2)
    
    print(f"📋 시도 매핑 파일 생성: {output_file}")
    return output_file

def main():
    """메인 실행 함수"""
    print("🗺️  한국 시도 경계 데이터 (BND_SIDO_PG) 변환 시작")
    print("=" * 60)
    
    # 의존성 확인
    if not check_dependencies():
        return
    
    # 시도 Shapefile 변환
    result = convert_sido_shapefile()
    
    if result is None:
        print("❌ 변환에 실패했습니다.")
        return
    
    individual_files, combined_file = result
    
    # 매핑 파일 생성
    mapping_file = create_sido_mapping(individual_files)
    
    print("\n" + "=" * 60)
    print("🎉 변환 완료! 총 17개 시도 처리됨")
    print("\n📁 생성된 파일들:")
    
    for file_info in individual_files:
        print(f"   - {file_info['name']}: {file_info['file']} ({file_info['size']:.1f} KB)")
    
    print(f"   - 통합 파일: {combined_file.name}")
    print(f"   - 매핑 파일: {mapping_file.name}")
    
    print(f"\n🌐 이제 다음 파일들을 웹에서 사용할 수 있습니다:")
    print(f"   - goodsplatform/data/korea-sido-boundaries.geojson")
    print(f"   - goodsplatform/data/sido-mapping.json")
    
    print(f"\n🎊 모든 작업이 완료되었습니다!")
    print(f"이제 웹사이트에서 정확한 시도 경계 지도를 사용할 수 있습니다.")

if __name__ == "__main__":
    main() 
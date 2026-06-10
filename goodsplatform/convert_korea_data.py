#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
실제 시군구 경계 데이터를 GeoJSON으로 변환하는 스크립트
"""

import geopandas as gpd
import json
import os
from pathlib import Path
import glob

def convert_shapefile_to_geojson(shapefile_path, output_path):
    """
    Shapefile을 GeoJSON으로 변환
    """
    try:
        print(f"📖 읽는 중: {shapefile_path}")
        gdf = gpd.read_file(shapefile_path)
        
        # 데이터 정보 출력
        print(f"   - 레코드 수: {len(gdf)}")
        print(f"   - 컬럼: {list(gdf.columns)}")
        
        # WGS84 좌표계로 변환 (웹 지도에서 사용하는 표준)
        if gdf.crs != 'EPSG:4326':
            print("   - 좌표계를 WGS84로 변환 중...")
            gdf = gdf.to_crs('EPSG:4326')
        
        # 기하학적 데이터 단순화 (파일 크기 줄이기)
        print("   - 데이터 단순화 중...")
        gdf['geometry'] = gdf['geometry'].simplify(tolerance=0.001)
        
        # GeoJSON으로 저장
        print(f"💾 저장 중: {output_path}")
        gdf.to_file(output_path, driver='GeoJSON', encoding='utf-8')
        
        file_size = output_path.stat().st_size / 1024  # KB
        print(f"✅ 변환 완료: {output_path.name} ({file_size:.1f} KB)")
        return True, gdf
        
    except Exception as e:
        print(f"❌ 변환 실패: {shapefile_path}")
        print(f"   오류: {e}")
        return False, None

def process_korea_boundary_data():
    """
    실제 시군구 경계 데이터를 처리
    """
    # 기본 경로 설정
    base_path = Path("../시군구 경계")  # goodsplatform에서 상위 디렉토리로
    output_dir = Path("data")
    
    # 출력 디렉토리 생성
    output_dir.mkdir(exist_ok=True)
    
    print("🗺️  한국 시군구 경계 데이터 변환 시작")
    print("=" * 60)
    
    # 실제 존재하는 지역 폴더들 찾기
    region_folders = []
    for folder in base_path.glob("LARD_ADM_SECT_SGG_*"):
        if folder.is_dir():
            region_folders.append(folder)
    
    print(f"📁 발견된 지역 폴더: {len(region_folders)}개")
    for folder in region_folders:
        print(f"   - {folder.name}")
    print()
    
    successful_conversions = []
    all_features = []
    
    # 각 지역별로 변환
    for region_folder in region_folders:
        # 지역명 추출 (LARD_ADM_SECT_SGG_ 뒤의 부분)
        region_name = region_folder.name.replace("LARD_ADM_SECT_SGG_", "")
        
        print(f"🏙️  처리 중: {region_name}")
        
        # .shp 파일 찾기
        shp_files = list(region_folder.glob("*.shp"))
        
        if not shp_files:
            print(f"⚠️  .shp 파일을 찾을 수 없음: {region_folder}")
            continue
            
        # 첫 번째 .shp 파일 사용
        shp_file = shp_files[0]
        output_file = output_dir / f"{region_name}.geojson"
        
        success, gdf = convert_shapefile_to_geojson(shp_file, output_file)
        
        if success:
            successful_conversions.append((region_name, output_file))
            
            # 통합 파일을 위해 features 수집
            geojson_data = json.loads(gdf.to_json())
            
            # 지역 이름을 영어 코드로 매핑
            region_code_mapping = {
                '서울': 'seoul',
                '부산': 'busan', 
                '대구': 'daegu',
                '인천': 'incheon',
                '광주': 'gwangju',
                '대전': 'daejeon',
                '울산': 'ulsan',
                '세종': 'sejong',
                '경기': 'gyeonggi',
                '강원특별자치도': 'gangwon',
                '충북': 'chungbuk',
                '충남': 'chungnam',
                '전북특별자치도': 'jeonbuk',
                '전남': 'jeonnam',
                '경북': 'gyeongbuk',
                '경남': 'gyeongnam',
                '제주': 'jeju'
            }
            
            for feature in geojson_data['features']:
                feature['properties']['region_name'] = region_name
                feature['properties']['region_code'] = region_code_mapping.get(region_name, region_name.lower())
                all_features.append(feature)
        
        print()
    
    # 통합 GeoJSON 파일 생성
    if all_features:
        print("🔗 통합 GeoJSON 파일 생성 중...")
        merged_geojson = {
            "type": "FeatureCollection",
            "features": all_features
        }
        
        merged_file = output_dir / "korea-all-regions.geojson"
        with open(merged_file, 'w', encoding='utf-8') as f:
            json.dump(merged_geojson, f, ensure_ascii=False, indent=2)
        
        merged_size = merged_file.stat().st_size / 1024  # KB
        print(f"✅ 통합 파일 생성 완료: {merged_file.name} ({merged_size:.1f} KB)")
        print(f"   총 {len(all_features)}개의 시군구 포함")
    
    # 변환 결과 요약
    print("\n" + "=" * 60)
    print(f"🎉 변환 완료! 총 {len(successful_conversions)}개 지역 처리됨")
    print("\n📁 생성된 파일들:")
    
    for region_name, output_file in successful_conversions:
        file_size = output_file.stat().st_size / 1024
        print(f"   - {region_name}: {output_file.name} ({file_size:.1f} KB)")
    
    if all_features:
        print(f"   - 통합 파일: korea-all-regions.geojson ({merged_size:.1f} KB)")
    
    print(f"\n🌐 이제 다음 파일들을 웹에서 사용할 수 있습니다:")
    print(f"   - goodsplatform/regional-korea-d3.html")
    print(f"   - goodsplatform/data/korea-all-regions.geojson")
    
    return successful_conversions

def create_region_mapping():
    """
    지역 매핑 JSON 파일 생성 (웹에서 사용할 수 있도록)
    실제로 변환된 모든 지역을 자동으로 포함
    """
    # 변환된 모든 지역을 자동으로 감지
    data_dir = Path("data")
    geojson_files = list(data_dir.glob("*.geojson"))
    
    # 완전한 지역 매핑 (17개 시도)
    region_mapping = {
        '서울': {'code': 'seoul', 'name': '서울특별시'},
        '부산': {'code': 'busan', 'name': '부산광역시'},
        '대구': {'code': 'daegu', 'name': '대구광역시'},
        '인천': {'code': 'incheon', 'name': '인천광역시'},
        '광주': {'code': 'gwangju', 'name': '광주광역시'},
        '대전': {'code': 'daejeon', 'name': '대전광역시'},
        '울산': {'code': 'ulsan', 'name': '울산광역시'},
        '세종': {'code': 'sejong', 'name': '세종특별자치시'},
        '경기': {'code': 'gyeonggi', 'name': '경기도'},
        '강원특별자치도': {'code': 'gangwon', 'name': '강원특별자치도'},
        '충북': {'code': 'chungbuk', 'name': '충청북도'},
        '충남': {'code': 'chungnam', 'name': '충청남도'},
        '전북특별자치도': {'code': 'jeonbuk', 'name': '전북특별자치도'},
        '전남': {'code': 'jeonnam', 'name': '전라남도'},
        '경북': {'code': 'gyeongbuk', 'name': '경상북도'},
        '경남': {'code': 'gyeongnam', 'name': '경상남도'},
        '제주': {'code': 'jeju', 'name': '제주특별자치도'}
    }
    
    # 실제로 변환된 지역만 포함 (파일이 존재하는 것들)
    existing_regions = {}
    for file_path in geojson_files:
        if file_path.name != "korea-all-regions.geojson":
            region_key = file_path.stem  # .geojson 제거
            if region_key in region_mapping:
                existing_regions[region_key] = region_mapping[region_key]
    
    print(f"📋 총 {len(existing_regions)}개 지역이 매핑에 포함됩니다:")
    for region, info in existing_regions.items():
        print(f"   - {region} → {info['name']} ({info['code']})")
    
    output_file = Path("data/region-mapping.json")
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(existing_regions, f, ensure_ascii=False, indent=2)
    
    print(f"📋 지역 매핑 파일 생성: {output_file}")
    return output_file

if __name__ == "__main__":
    # 필요한 라이브러리 확인
    try:
        import geopandas
        import shapely
        print("✅ 필요한 라이브러리가 설치되어 있습니다.")
    except ImportError:
        print("❌ 필요한 라이브러리가 설치되지 않았습니다.")
        print("다음 명령어로 설치하세요:")
        print("pip install geopandas shapely")
        exit(1)
    
    # 데이터 변환 실행
    successful_files = process_korea_boundary_data()
    
    if successful_files:
        # 지역 매핑 파일 생성
        create_region_mapping()
        
        print("\n🎊 모든 작업이 완료되었습니다!")
        print("이제 웹사이트에서 정확한 시군구 경계 지도를 사용할 수 있습니다.")
    else:
        print("❌ 변환된 파일이 없습니다. 데이터 경로를 확인하세요.") 
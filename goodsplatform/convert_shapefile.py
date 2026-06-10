#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Shapefile을 GeoJSON으로 변환하여 웹에서 사용할 수 있도록 하는 스크립트
"""

import geopandas as gpd
import json
import os
from pathlib import Path

def convert_shapefile_to_geojson(shapefile_path, output_path):
    """
    Shapefile을 GeoJSON으로 변환
    
    Args:
        shapefile_path: .shp 파일 경로
        output_path: 출력할 .geojson 파일 경로
    """
    try:
        # Shapefile 읽기
        print(f"읽는 중: {shapefile_path}")
        gdf = gpd.read_file(shapefile_path)
        
        # WGS84 좌표계로 변환 (웹 지도에서 사용하는 표준)
        if gdf.crs != 'EPSG:4326':
            print("좌표계를 WGS84로 변환 중...")
            gdf = gdf.to_crs('EPSG:4326')
        
        # 기하학적 데이터 단순화 (파일 크기 줄이기)
        print("데이터 단순화 중...")
        gdf['geometry'] = gdf['geometry'].simplify(tolerance=0.001)
        
        # GeoJSON으로 저장
        print(f"저장 중: {output_path}")
        gdf.to_file(output_path, driver='GeoJSON', encoding='utf-8')
        
        print(f"✅ 변환 완료: {shapefile_path} → {output_path}")
        return True
        
    except Exception as e:
        print(f"❌ 변환 실패: {shapefile_path}")
        print(f"오류: {e}")
        return False

def batch_convert_all_regions():
    """
    모든 지역의 Shapefile을 일괄 변환
    """
    # 기본 경로 설정 (사용자의 데이터 위치에 맞게 수정)
    base_path = Path(".")  # 현재 디렉토리
    output_dir = Path("data")
    
    # 출력 디렉토리 생성
    output_dir.mkdir(exist_ok=True)
    
    # 지역별 폴더 및 파일 매핑
    regions = {
        'seoul': 'LARD_ADM_SECT_SGG_서울',
        'busan': 'LARD_ADM_SECT_SGG_부산',
        'daegu': 'LARD_ADM_SECT_SGG_대구',
        'incheon': 'LARD_ADM_SECT_SGG_인천',
        'gwangju': 'LARD_ADM_SECT_SGG_광주',
        'daejeon': 'LARD_ADM_SECT_SGG_대전',
        'ulsan': 'LARD_ADM_SECT_SGG_울산',
        'sejong': 'LARD_ADM_SECT_SGG_세종',
        'gyeonggi': 'LARD_ADM_SECT_SGG_경기',
        'gangwon': 'LARD_ADM_SECT_SGG_강원',
        'chungbuk': 'LARD_ADM_SECT_SGG_충북',
        'chungnam': 'LARD_ADM_SECT_SGG_충남',
        'jeonbuk': 'LARD_ADM_SECT_SGG_전북',
        'jeonnam': 'LARD_ADM_SECT_SGG_전남',
        'gyeongbuk': 'LARD_ADM_SECT_SGG_경북',
        'gyeongnam': 'LARD_ADM_SECT_SGG_경남',
        'jeju': 'LARD_ADM_SECT_SGG_제주'
    }
    
    successful_conversions = []
    
    for region_code, folder_name in regions.items():
        folder_path = base_path / folder_name
        
        if not folder_path.exists():
            print(f"⚠️  폴더를 찾을 수 없음: {folder_path}")
            continue
            
        # .shp 파일 찾기
        shp_files = list(folder_path.glob("*.shp"))
        
        if not shp_files:
            print(f"⚠️  .shp 파일을 찾을 수 없음: {folder_path}")
            continue
            
        # 첫 번째 .shp 파일 사용
        shp_file = shp_files[0]
        output_file = output_dir / f"{region_code}.geojson"
        
        if convert_shapefile_to_geojson(shp_file, output_file):
            successful_conversions.append((region_code, output_file))
    
    # 성공한 변환 결과 출력
    print(f"\n✅ 총 {len(successful_conversions)}개 지역 변환 완료:")
    for region_code, output_file in successful_conversions:
        file_size = output_file.stat().st_size / 1024  # KB
        print(f"  - {region_code}: {output_file} ({file_size:.1f} KB)")
    
    return successful_conversions

def merge_all_regions(geojson_files, output_path):
    """
    모든 지역의 GeoJSON을 하나로 합치기
    """
    try:
        all_features = []
        
        for region_code, geojson_path in geojson_files:
            with open(geojson_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
                
            # 각 feature에 지역 코드 추가
            for feature in data['features']:
                feature['properties']['region_code'] = region_code
                all_features.append(feature)
        
        # 통합 GeoJSON 생성
        merged_geojson = {
            "type": "FeatureCollection",
            "features": all_features
        }
        
        # 저장
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(merged_geojson, f, ensure_ascii=False, indent=2)
        
        print(f"✅ 통합 파일 생성 완료: {output_path}")
        return True
        
    except Exception as e:
        print(f"❌ 통합 실패: {e}")
        return False

if __name__ == "__main__":
    print("🗺️  한국 행정구역 데이터 변환 시작")
    print("=" * 50)
    
    # 필요한 라이브러리 확인
    try:
        import geopandas
        import shapely
    except ImportError:
        print("❌ 필요한 라이브러리가 설치되지 않았습니다.")
        print("다음 명령어로 설치하세요:")
        print("pip install geopandas shapely")
        exit(1)
    
    # 일괄 변환 수행
    successful_files = batch_convert_all_regions()
    
    if successful_files:
        # 통합 파일 생성
        print("\n🔗 통합 GeoJSON 파일 생성 중...")
        merge_all_regions(successful_files, Path("data/korea-all-regions.geojson"))
        
        print("\n✅ 모든 작업 완료!")
        print("\n📁 생성된 파일들:")
        print("  - data/korea-all-regions.geojson (통합 파일)")
        print("  - data/[지역명].geojson (개별 지역 파일들)")
        
        print("\n🌐 이제 웹에서 사용할 수 있습니다!")
        print("   regional-korea-d3.html 파일을 확인하세요.")
    else:
        print("❌ 변환된 파일이 없습니다. 데이터 경로를 확인하세요.") 
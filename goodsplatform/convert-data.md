# 한국 경계 데이터 활용 가이드

## 1. 데이터 변환 방법

### QGIS 사용 (무료, 추천)
1. QGIS 다운로드: https://qgis.org/
2. 각 지역별 .shp 파일을 QGIS에서 열기
3. 레이어 우클릭 → "다른 이름으로 내보내기" → GeoJSON 선택
4. 좌표계를 WGS84 (EPSG:4326)으로 설정

### 온라인 변환 도구
1. mapshaper.org 방문
2. .shp, .dbf, .shx 파일을 동시에 업로드
3. Export → GeoJSON 선택

### Python 사용
```python
import geopandas as gpd
import json

# Shapefile 읽기
gdf = gpd.read_file('LARD_ADM_SECT_SGG_서울/파일명.shp')

# WGS84 좌표계로 변환
gdf = gdf.to_crs('EPSG:4326')

# GeoJSON으로 저장
gdf.to_file('seoul.geojson', driver='GeoJSON')
```

## 2. 웹에서 사용 방법

### A. D3.js 사용 (가장 유연함)
```javascript
// GeoJSON 데이터 로드
d3.json('korea-regions.geojson').then(function(data) {
    // SVG 생성 및 지도 그리기
});
```

### B. Leaflet 사용 (인터랙티브 지도)
```javascript
// GeoJSON 레이어 추가
L.geoJSON(geoJsonData, {
    onEachFeature: function (feature, layer) {
        layer.on('click', function() {
            selectRegion(feature.properties.name);
        });
    }
}).addTo(map);
```

### C. 직접 SVG Path 생성
GeoJSON 좌표를 SVG path 문자열로 변환

## 3. 파일 구조 제안
```
goodsplatform/
├── data/
│   ├── korea-regions.geojson  # 전체 지역 통합
│   ├── seoul.geojson         # 개별 지역 파일들
│   ├── busan.geojson
│   └── ...
├── js/
│   └── map.js               # 지도 관련 JavaScript
└── index.html
```

## 4. 장점
- 정확한 행정구역 경계
- 확대/축소 시에도 깔끔한 표시
- 각 지역의 상세 정보 포함 가능
- 반응형 디자인 가능 
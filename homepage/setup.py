#!/usr/bin/env python3
"""
PDF to Markdown 변환기 설치 및 설정 스크립트
필요한 라이브러리들을 자동으로 설치하고 테스트합니다.
"""

import subprocess
import sys
import os
from pathlib import Path

def install_requirements():
    """requirements.txt의 라이브러리들을 설치합니다."""
    print("필요한 라이브러리들을 설치하는 중...")
    
    try:
        # pip 업그레이드
        subprocess.check_call([sys.executable, "-m", "pip", "install", "--upgrade", "pip"])
        
        # requirements.txt 설치
        if os.path.exists("requirements.txt"):
            subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
            print("✅ 모든 라이브러리가 성공적으로 설치되었습니다!")
            return True
        else:
            print("❌ requirements.txt 파일을 찾을 수 없습니다.")
            return False
    except subprocess.CalledProcessError as e:
        print(f"❌ 라이브러리 설치 중 오류가 발생했습니다: {e}")
        return False

def test_imports():
    """설치된 라이브러리들이 정상적으로 import되는지 테스트합니다."""
    print("\n라이브러리 가용성 테스트 중...")
    
    libraries = [
        ('PyMuPDF', 'fitz'),
        ('pdfplumber', 'pdfplumber'),
        ('PyPDF2', 'PyPDF2'),
        ('Pillow', 'PIL')
    ]
    
    available = []
    
    for lib_name, import_name in libraries:
        try:
            __import__(import_name)
            print(f"✅ {lib_name}: 사용 가능")
            available.append(lib_name)
        except ImportError:
            print(f"❌ {lib_name}: 사용 불가")
    
    if len(available) >= 1:
        print(f"\n✅ PDF 처리를 위한 {len(available)}개의 라이브러리가 사용 가능합니다.")
        return True
    else:
        print("\n❌ PDF 처리 라이브러리가 하나도 설치되지 않았습니다.")
        return False

def create_test_environment():
    """테스트 환경을 설정합니다."""
    print("\n테스트 environment 설정 중...")
    
    # 실행 권한 설정 (Linux/Mac)
    if os.name != 'nt':  # Windows가 아닌 경우
        try:
            os.chmod('pdf_to_markdown.py', 0o755)
            os.chmod('example_usage.py', 0o755)
            print("✅ 스크립트 실행 권한이 설정되었습니다.")
        except Exception as e:
            print(f"⚠️ 실행 권한 설정 실패: {e}")
    
    # 디렉토리 확인
    current_files = list(Path('.').glob('*.py'))
    print(f"✅ 현재 디렉토리에 {len(current_files)}개의 Python 파일이 있습니다:")
    for file in current_files:
        print(f"  - {file.name}")

def show_usage_instructions():
    """사용법 안내를 출력합니다."""
    print(f"""
{'='*60}
🎉 PDF to Markdown 변환기 설치가 완료되었습니다!

📋 사용법:

1. 단일 PDF 파일 변환:
   python pdf_to_markdown.py your_file.pdf

2. 출력 파일명 지정:
   python pdf_to_markdown.py your_file.pdf -o output.md

3. 디렉토리의 모든 PDF 파일 일괄 변환:
   python pdf_to_markdown.py /path/to/pdf/directory

4. 다른 PDF 처리 방법 사용:
   python pdf_to_markdown.py your_file.pdf -m pdfplumber
   python pdf_to_markdown.py your_file.pdf -m pypdf2

5. 예제 실행 (샘플 PDF 생성 및 테스트):
   python example_usage.py

📚 고급 옵션:
   --no-formatting    서식 보존 비활성화
   -v, --verbose      상세 로그 출력
   -h, --help         도움말 보기

🔧 문제 해결:
   - PDF 파일이 변환되지 않는다면 다른 처리 방법(-m 옵션)을 시도해보세요
   - 테이블이 제대로 추출되지 않는다면 pdfplumber 방법을 사용해보세요
   - 한글 문서의 경우 pymupdf 방법이 가장 좋은 결과를 제공합니다

{'='*60}
""")

def main():
    """메인 설치 및 설정 함수"""
    print("PDF to Markdown 변환기 설치 및 설정")
    print("=" * 50)
    
    # 1. 라이브러리 설치
    install_success = install_requirements()
    
    if not install_success:
        print("\n라이브러리 설치에 실패했습니다. 수동으로 설치해주세요:")
        print("pip install PyMuPDF pdfplumber PyPDF2 Pillow")
        return
    
    # 2. import 테스트
    test_success = test_imports()
    
    if not test_success:
        print("\n일부 라이브러리를 import할 수 없습니다.")
        print("최소 하나의 PDF 처리 라이브러리가 필요합니다.")
        return
    
    # 3. 테스트 환경 설정
    create_test_environment()
    
    # 4. 사용법 안내
    show_usage_instructions()

if __name__ == "__main__":
    main() 
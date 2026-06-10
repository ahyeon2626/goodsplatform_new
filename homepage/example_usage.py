#!/usr/bin/env python3
"""
PDF to Markdown 변환기 사용 예제
다양한 방법으로 PDF를 마크다운으로 변환하는 예제들을 보여줍니다.
"""

from pdf_to_markdown import PDFToMarkdownConverter, batch_convert_pdfs
from pathlib import Path
import os

def example_single_file_conversion():
    """단일 PDF 파일 변환 예제"""
    print("=== 단일 파일 변환 예제 ===")
    
    # PDF 파일 경로 (실제 PDF 파일이 있을 때 사용)
    pdf_file = "sample.pdf"
    
    if os.path.exists(pdf_file):
        # 기본 설정으로 변환
        converter = PDFToMarkdownConverter()
        markdown_content = converter.convert_pdf_to_markdown(pdf_file)
        print(f"변환 완료: {pdf_file} -> {pdf_file.replace('.pdf', '.md')}")
    else:
        print(f"예제 파일 {pdf_file}이 없습니다.")

def example_different_methods():
    """다양한 PDF 처리 방법 비교 예제"""
    print("\n=== 다양한 처리 방법 비교 ===")
    
    pdf_file = "sample.pdf"
    
    if os.path.exists(pdf_file):
        methods = ['pymupdf', 'pdfplumber', 'pypdf2']
        
        for method in methods:
            try:
                print(f"\n{method} 방법으로 변환 중...")
                converter = PDFToMarkdownConverter(method=method)
                output_file = f"output_{method}.md"
                converter.convert_pdf_to_markdown(pdf_file, output_file)
                print(f"완료: {output_file}")
            except Exception as e:
                print(f"{method} 방법 사용 불가: {e}")
    else:
        print(f"예제 파일 {pdf_file}이 없습니다.")

def example_batch_conversion():
    """디렉토리 일괄 변환 예제"""
    print("\n=== 디렉토리 일괄 변환 예제 ===")
    
    # 현재 디렉토리의 모든 PDF 파일 변환
    batch_convert_pdfs(".", method='pymupdf', preserve_formatting=True)

def example_custom_formatting():
    """커스텀 서식 설정 예제"""
    print("\n=== 커스텀 서식 설정 예제 ===")
    
    pdf_file = "sample.pdf"
    
    if os.path.exists(pdf_file):
        # 서식 보존 비활성화
        converter = PDFToMarkdownConverter(
            method='pymupdf', 
            preserve_formatting=False
        )
        
        markdown_content = converter.convert_pdf_to_markdown(
            pdf_file, 
            "simple_output.md"
        )
        print("단순 텍스트 변환 완료: simple_output.md")
    else:
        print(f"예제 파일 {pdf_file}이 없습니다.")

def create_sample_pdf():
    """테스트용 샘플 PDF 생성 (reportlab 필요)"""
    try:
        from reportlab.pdfgen import canvas
        from reportlab.lib.pagesizes import letter
        
        print("\n=== 샘플 PDF 생성 ===")
        
        c = canvas.Canvas("sample.pdf", pagesize=letter)
        
        # 첫 번째 페이지
        c.setFont("Helvetica-Bold", 16)
        c.drawString(100, 750, "샘플 PDF 문서")
        
        c.setFont("Helvetica", 12)
        c.drawString(100, 720, "이것은 PDF to Markdown 변환기 테스트용 문서입니다.")
        
        # 리스트 예제
        c.drawString(100, 680, "주요 기능:")
        c.drawString(120, 660, "• PyMuPDF를 사용한 고품질 텍스트 추출")
        c.drawString(120, 640, "• 서식 보존 (볼드, 이탤릭, 헤딩)")
        c.drawString(120, 620, "• 테이블 감지 및 마크다운 테이블 변환")
        c.drawString(120, 600, "• 일괄 처리 지원")
        
        # 두 번째 페이지
        c.showPage()
        c.setFont("Helvetica-Bold", 14)
        c.drawString(100, 750, "사용법")
        
        c.setFont("Helvetica", 12)
        c.drawString(100, 720, "1. 필요한 라이브러리 설치:")
        c.drawString(120, 700, "pip install -r requirements.txt")
        
        c.drawString(100, 660, "2. 스크립트 실행:")
        c.drawString(120, 640, "python pdf_to_markdown.py sample.pdf")
        
        c.save()
        print("샘플 PDF 생성 완료: sample.pdf")
        return True
        
    except ImportError:
        print("reportlab이 설치되지 않아 샘플 PDF를 생성할 수 없습니다.")
        print("설치: pip install reportlab")
        return False

def main():
    """메인 예제 실행 함수"""
    print("PDF to Markdown 변환기 사용 예제")
    print("=" * 50)
    
    # 샘플 PDF 생성 시도
    has_sample = create_sample_pdf()
    
    if has_sample or os.path.exists("sample.pdf"):
        # 각종 예제 실행
        example_single_file_conversion()
        example_different_methods()
        example_custom_formatting()
    
    example_batch_conversion()
    
    print("\n=== 명령행 사용법 ===")
    print("단일 파일 변환:")
    print("  python pdf_to_markdown.py document.pdf")
    print("")
    print("출력 파일 지정:")
    print("  python pdf_to_markdown.py document.pdf -o output.md")
    print("")
    print("다른 처리 방법 사용:")
    print("  python pdf_to_markdown.py document.pdf -m pdfplumber")
    print("")
    print("디렉토리 일괄 변환:")
    print("  python pdf_to_markdown.py /path/to/pdf/directory")
    print("")
    print("서식 보존 비활성화:")
    print("  python pdf_to_markdown.py document.pdf --no-formatting")

if __name__ == "__main__":
    main() 
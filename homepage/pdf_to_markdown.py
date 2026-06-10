#!/usr/bin/env python3
"""
PDF to Markdown Converter
PDF 파일을 마크다운 형식으로 변환하는 스크립트입니다.
"""

import os
import sys
import argparse
from pathlib import Path
import logging

# PDF 처리 라이브러리 import
try:
    import fitz  # PyMuPDF
    PYMUPDF_AVAILABLE = True
except ImportError:
    PYMUPDF_AVAILABLE = False

try:
    import pdfplumber
    PDFPLUMBER_AVAILABLE = True
except ImportError:
    PDFPLUMBER_AVAILABLE = False

try:
    from PyPDF2 import PdfReader
    PYPDF2_AVAILABLE = True
except ImportError:
    PYPDF2_AVAILABLE = False

# 마크다운 처리
import re

# 로깅 설정
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


class PDFToMarkdownConverter:
    def __init__(self, method='pymupdf', preserve_formatting=True):
        """
        PDF to Markdown 변환기 초기화
        
        Args:
            method (str): 사용할 PDF 처리 방법 ('pymupdf', 'pdfplumber', 'pypdf2')
            preserve_formatting (bool): 서식 보존 여부
        """
        self.method = method
        self.preserve_formatting = preserve_formatting
        
        # 사용 가능한 라이브러리 확인
        self.available_methods = []
        if PYMUPDF_AVAILABLE:
            self.available_methods.append('pymupdf')
        if PDFPLUMBER_AVAILABLE:
            self.available_methods.append('pdfplumber')
        if PYPDF2_AVAILABLE:
            self.available_methods.append('pypdf2')
            
        if not self.available_methods:
            raise ImportError("PDF 처리 라이브러리가 설치되지 않았습니다. requirements.txt를 참조하세요.")
        
        if method not in self.available_methods:
            logger.warning(f"요청된 방법 '{method}'을(를) 사용할 수 없습니다. 사용 가능한 방법: {self.available_methods}")
            self.method = self.available_methods[0]
            logger.info(f"기본 방법 '{self.method}'을(를) 사용합니다.")

    def extract_text_pymupdf(self, pdf_path):
        """PyMuPDF를 사용하여 PDF에서 텍스트 추출"""
        doc = fitz.open(pdf_path)
        text_blocks = []
        
        for page_num in range(len(doc)):
            page = doc.load_page(page_num)
            
            if self.preserve_formatting:
                # 텍스트 블록과 서식 정보 유지
                blocks = page.get_text("dict")
                page_text = self._process_pymupdf_blocks(blocks, page_num + 1)
            else:
                # 단순 텍스트 추출
                page_text = page.get_text()
                if page_text.strip():
                    page_text = f"\n## 페이지 {page_num + 1}\n\n{page_text}\n"
            
            if page_text.strip():
                text_blocks.append(page_text)
        
        doc.close()
        return "\n".join(text_blocks)

    def _process_pymupdf_blocks(self, blocks, page_num):
        """PyMuPDF 블록을 마크다운으로 변환"""
        markdown_content = [f"\n## 페이지 {page_num}\n"]
        
        for block in blocks.get("blocks", []):
            if "lines" in block:
                block_text = []
                for line in block["lines"]:
                    line_text = ""
                    for span in line["spans"]:
                        text = span["text"]
                        font_size = span["size"]
                        font_flags = span["flags"]
                        
                        # 헤딩 처리 (큰 폰트 사이즈)
                        if font_size > 16:
                            text = f"### {text}"
                        elif font_size > 14:
                            text = f"#### {text}"
                        
                        # 볼드 처리
                        if font_flags & 2**4:  # bold flag
                            text = f"**{text}**"
                        
                        # 이탤릭 처리
                        if font_flags & 2**6:  # italic flag
                            text = f"*{text}*"
                        
                        line_text += text
                    
                    if line_text.strip():
                        block_text.append(line_text)
                
                if block_text:
                    markdown_content.append("\n".join(block_text) + "\n")
        
        return "\n".join(markdown_content)

    def extract_text_pdfplumber(self, pdf_path):
        """pdfplumber를 사용하여 PDF에서 텍스트 추출"""
        text_blocks = []
        
        with pdfplumber.open(pdf_path) as pdf:
            for page_num, page in enumerate(pdf.pages, 1):
                text = page.extract_text()
                
                if text and text.strip():
                    if self.preserve_formatting:
                        # 테이블 추출 시도
                        tables = page.extract_tables()
                        page_content = [f"\n## 페이지 {page_num}\n"]
                        
                        if tables:
                            for table in tables:
                                page_content.append(self._table_to_markdown(table))
                        
                        # 일반 텍스트 추가
                        page_content.append(text)
                        text_blocks.append("\n".join(page_content))
                    else:
                        text_blocks.append(f"\n## 페이지 {page_num}\n\n{text}\n")
        
        return "\n".join(text_blocks)

    def _table_to_markdown(self, table):
        """테이블을 마크다운 테이블로 변환"""
        if not table or len(table) < 2:
            return ""
        
        markdown_table = []
        
        # 헤더
        header = table[0]
        markdown_table.append("| " + " | ".join(str(cell) if cell else "" for cell in header) + " |")
        markdown_table.append("| " + " | ".join("---" for _ in header) + " |")
        
        # 데이터 행
        for row in table[1:]:
            markdown_table.append("| " + " | ".join(str(cell) if cell else "" for cell in row) + " |")
        
        return "\n" + "\n".join(markdown_table) + "\n"

    def extract_text_pypdf2(self, pdf_path):
        """PyPDF2를 사용하여 PDF에서 텍스트 추출"""
        reader = PdfReader(pdf_path)
        text_blocks = []
        
        for page_num, page in enumerate(reader.pages, 1):
            text = page.extract_text()
            
            if text and text.strip():
                text_blocks.append(f"\n## 페이지 {page_num}\n\n{text}\n")
        
        return "\n".join(text_blocks)

    def clean_and_format_text(self, text):
        """텍스트 정리 및 마크다운 서식 개선"""
        # 과도한 공백 제거
        text = re.sub(r'\n\s*\n\s*\n', '\n\n', text)
        
        # 문장 끝 정리
        text = re.sub(r'([.!?])\s*\n\s*([A-Z가-힣])', r'\1 \2', text)
        
        # 리스트 항목 감지 및 변환
        lines = text.split('\n')
        formatted_lines = []
        
        for line in lines:
            line = line.strip()
            if not line:
                formatted_lines.append('')
                continue
            
            # 숫자 리스트 감지
            if re.match(r'^\d+\.?\s+', line):
                line = re.sub(r'^(\d+)\.?\s+', r'1. ', line)
            
            # 불릿 포인트 감지
            elif re.match(r'^[•·▪▫-]\s+', line):
                line = re.sub(r'^[•·▪▫-]\s+', '- ', line)
            
            formatted_lines.append(line)
        
        return '\n'.join(formatted_lines)

    def convert_pdf_to_markdown(self, pdf_path, output_path=None):
        """
        PDF 파일을 마크다운으로 변환
        
        Args:
            pdf_path (str): PDF 파일 경로
            output_path (str): 출력 마크다운 파일 경로 (None이면 자동 생성)
        
        Returns:
            str: 변환된 마크다운 텍스트
        """
        if not os.path.exists(pdf_path):
            raise FileNotFoundError(f"PDF 파일을 찾을 수 없습니다: {pdf_path}")
        
        logger.info(f"PDF 변환 시작: {pdf_path} (방법: {self.method})")
        
        try:
            # 선택된 방법에 따라 텍스트 추출
            if self.method == 'pymupdf' and PYMUPDF_AVAILABLE:
                text = self.extract_text_pymupdf(pdf_path)
            elif self.method == 'pdfplumber' and PDFPLUMBER_AVAILABLE:
                text = self.extract_text_pdfplumber(pdf_path)
            elif self.method == 'pypdf2' and PYPDF2_AVAILABLE:
                text = self.extract_text_pypdf2(pdf_path)
            else:
                raise ValueError(f"지원되지 않는 방법: {self.method}")
            
            # 텍스트 정리 및 서식 개선
            text = self.clean_and_format_text(text)
            
            # 파일 정보 헤더 추가
            pdf_name = Path(pdf_path).stem
            header = f"# {pdf_name}\n\n> PDF에서 변환된 문서\n> 원본 파일: `{pdf_path}`\n> 변환 방법: {self.method}\n\n---\n"
            
            markdown_content = header + text
            
            # 출력 파일 경로 설정
            if output_path is None:
                output_path = str(Path(pdf_path).with_suffix('.md'))
            
            # 마크다운 파일 저장
            with open(output_path, 'w', encoding='utf-8') as f:
                f.write(markdown_content)
            
            logger.info(f"변환 완료: {output_path}")
            return markdown_content
            
        except Exception as e:
            logger.error(f"PDF 변환 중 오류 발생: {str(e)}")
            raise


def batch_convert_pdfs(directory_path, method='pymupdf', preserve_formatting=True):
    """
    디렉토리 내 모든 PDF 파일을 마크다운으로 일괄 변환
    
    Args:
        directory_path (str): PDF 파일들이 있는 디렉토리 경로
        method (str): 사용할 PDF 처리 방법
        preserve_formatting (bool): 서식 보존 여부
    """
    converter = PDFToMarkdownConverter(method=method, preserve_formatting=preserve_formatting)
    
    pdf_files = list(Path(directory_path).glob("*.pdf"))
    
    if not pdf_files:
        logger.info(f"디렉토리에서 PDF 파일을 찾을 수 없습니다: {directory_path}")
        return
    
    logger.info(f"{len(pdf_files)}개의 PDF 파일을 발견했습니다.")
    
    success_count = 0
    for pdf_file in pdf_files:
        try:
            converter.convert_pdf_to_markdown(str(pdf_file))
            success_count += 1
        except Exception as e:
            logger.error(f"파일 변환 실패 {pdf_file}: {str(e)}")
    
    logger.info(f"변환 완료: {success_count}/{len(pdf_files)} 파일")


def main():
    parser = argparse.ArgumentParser(description="PDF 파일을 마크다운으로 변환")
    parser.add_argument("input", help="입력 PDF 파일 또는 디렉토리 경로")
    parser.add_argument("-o", "--output", help="출력 마크다운 파일 경로")
    parser.add_argument("-m", "--method", 
                       choices=['pymupdf', 'pdfplumber', 'pypdf2'], 
                       default='pymupdf',
                       help="PDF 처리 방법 (기본값: pymupdf)")
    parser.add_argument("--no-formatting", action="store_true",
                       help="서식 보존 비활성화")
    parser.add_argument("-v", "--verbose", action="store_true",
                       help="상세 로그 출력")
    
    args = parser.parse_args()
    
    if args.verbose:
        logging.getLogger().setLevel(logging.DEBUG)
    
    try:
        input_path = Path(args.input)
        
        if input_path.is_file() and input_path.suffix.lower() == '.pdf':
            # 단일 파일 변환
            converter = PDFToMarkdownConverter(
                method=args.method, 
                preserve_formatting=not args.no_formatting
            )
            converter.convert_pdf_to_markdown(str(input_path), args.output)
            
        elif input_path.is_dir():
            # 디렉토리 일괄 변환
            batch_convert_pdfs(
                str(input_path), 
                method=args.method, 
                preserve_formatting=not args.no_formatting
            )
        else:
            logger.error("유효한 PDF 파일 또는 디렉토리를 지정해주세요.")
            sys.exit(1)
            
    except Exception as e:
        logger.error(f"오류: {str(e)}")
        sys.exit(1)


if __name__ == "__main__":
    main() 
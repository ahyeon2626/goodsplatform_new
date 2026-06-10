#!/usr/bin/env python3
"""
고급 PDF 배치 변환 스크립트
여러 PDF 파일을 다양한 옵션으로 일괄 변환합니다.
"""

import os
import sys
import argparse
import json
from pathlib import Path
import logging
from datetime import datetime
import subprocess

# 기존 변환기 import
sys.path.insert(0, '/home/ahyeon2626/.local/lib/python3.10/site-packages')
from pdf_to_markdown import PDFToMarkdownConverter, batch_convert_pdfs

# 로깅 설정
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


class AdvancedBatchConverter:
    def __init__(self):
        self.results = []
        self.start_time = datetime.now()
        
    def scan_directory(self, directory_path, recursive=False):
        """디렉토리에서 PDF 파일들을 스캔"""
        pdf_files = []
        
        if recursive:
            # 재귀적으로 하위 디렉토리까지 검색
            for root, dirs, files in os.walk(directory_path):
                for file in files:
                    if file.lower().endswith('.pdf'):
                        pdf_files.append(os.path.join(root, file))
        else:
            # 현재 디렉토리만 검색
            path = Path(directory_path)
            pdf_files = list(path.glob("*.pdf"))
            pdf_files = [str(f) for f in pdf_files]
        
        return pdf_files
    
    def convert_with_multiple_methods(self, pdf_path, output_dir=None):
        """하나의 PDF를 여러 방법으로 변환하여 비교"""
        methods = ['pymupdf', 'pdfplumber', 'pypdf2']
        results = {}
        
        pdf_name = Path(pdf_path).stem
        
        for method in methods:
            try:
                logger.info(f"{method} 방법으로 변환 중: {pdf_path}")
                
                converter = PDFToMarkdownConverter(method=method)
                
                # 출력 파일명 설정
                if output_dir:
                    output_file = os.path.join(output_dir, f"{pdf_name}_{method}.md")
                else:
                    output_file = f"{pdf_name}_{method}.md"
                
                # 변환 실행
                markdown_content = converter.convert_pdf_to_markdown(pdf_path, output_file)
                
                # 결과 저장
                results[method] = {
                    'success': True,
                    'output_file': output_file,
                    'file_size': os.path.getsize(output_file) if os.path.exists(output_file) else 0,
                    'content_length': len(markdown_content)
                }
                
            except Exception as e:
                logger.error(f"{method} 방법 실패: {str(e)}")
                results[method] = {
                    'success': False,
                    'error': str(e)
                }
        
        return results
    
    def batch_convert_advanced(self, directory_path, options=None):
        """고급 옵션으로 배치 변환"""
        if options is None:
            options = {
                'methods': ['pymupdf'],
                'recursive': False,
                'compare_methods': False,
                'preserve_formatting': True,
                'create_summary': True
            }
        
        # PDF 파일 스캔
        pdf_files = self.scan_directory(directory_path, options.get('recursive', False))
        
        if not pdf_files:
            logger.info(f"디렉토리에서 PDF 파일을 찾을 수 없습니다: {directory_path}")
            return
        
        logger.info(f"{len(pdf_files)}개의 PDF 파일을 발견했습니다.")
        
        # 결과 디렉토리 생성
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        result_dir = f"conversion_results_{timestamp}"
        os.makedirs(result_dir, exist_ok=True)
        
        total_results = {}
        
        for pdf_file in pdf_files:
            pdf_name = Path(pdf_file).stem
            logger.info(f"변환 중: {pdf_name}")
            
            try:
                if options.get('compare_methods', False):
                    # 여러 방법으로 변환하여 비교
                    file_results = self.convert_with_multiple_methods(pdf_file, result_dir)
                else:
                    # 단일 방법으로 변환
                    method = options.get('methods', ['pymupdf'])[0]
                    converter = PDFToMarkdownConverter(
                        method=method,
                        preserve_formatting=options.get('preserve_formatting', True)
                    )
                    
                    output_file = os.path.join(result_dir, f"{pdf_name}.md")
                    markdown_content = converter.convert_pdf_to_markdown(pdf_file, output_file)
                    
                    file_results = {
                        method: {
                            'success': True,
                            'output_file': output_file,
                            'file_size': os.path.getsize(output_file) if os.path.exists(output_file) else 0,
                            'content_length': len(markdown_content)
                        }
                    }
                
                total_results[pdf_name] = file_results
                
            except Exception as e:
                logger.error(f"파일 변환 실패 {pdf_file}: {str(e)}")
                total_results[pdf_name] = {'error': str(e)}
        
        # 요약 리포트 생성
        if options.get('create_summary', True):
            self.create_summary_report(total_results, result_dir)
        
        logger.info(f"모든 변환 완료. 결과: {result_dir}")
        return total_results
    
    def create_summary_report(self, results, output_dir):
        """변환 결과 요약 리포트 생성"""
        summary_file = os.path.join(output_dir, "conversion_summary.md")
        
        with open(summary_file, 'w', encoding='utf-8') as f:
            f.write(f"# PDF to Markdown 변환 결과 요약\n\n")
            f.write(f"**변환 시간**: {self.start_time.strftime('%Y-%m-%d %H:%M:%S')}\n\n")
            
            # 통계
            total_files = len(results)
            successful_files = sum(1 for r in results.values() if any(
                method_result.get('success', False) 
                for method_result in r.values() 
                if isinstance(method_result, dict)
            ))
            
            f.write(f"## 📊 변환 통계\n\n")
            f.write(f"- **총 파일 수**: {total_files}\n")
            f.write(f"- **성공**: {successful_files}\n")
            f.write(f"- **실패**: {total_files - successful_files}\n")
            f.write(f"- **성공률**: {(successful_files/total_files*100):.1f}%\n\n")
            
            # 파일별 상세 결과
            f.write(f"## 📄 파일별 변환 결과\n\n")
            
            for pdf_name, file_results in results.items():
                f.write(f"### {pdf_name}\n\n")
                
                if 'error' in file_results:
                    f.write(f"❌ **오류**: {file_results['error']}\n\n")
                    continue
                
                # 방법별 결과
                for method, method_result in file_results.items():
                    if isinstance(method_result, dict):
                        if method_result.get('success', False):
                            f.write(f"✅ **{method}**: 성공\n")
                            f.write(f"   - 출력파일: `{method_result['output_file']}`\n")
                            f.write(f"   - 파일크기: {method_result['file_size']:,} bytes\n")
                            f.write(f"   - 내용길이: {method_result['content_length']:,} characters\n")
                        else:
                            f.write(f"❌ **{method}**: 실패 - {method_result.get('error', '알 수 없는 오류')}\n")
                
                f.write("\n")
            
            # 추천사항
            f.write(f"## 💡 추천사항\n\n")
            f.write(f"- **PyMuPDF**: 가장 빠르고 정확한 텍스트 추출\n")
            f.write(f"- **pdfplumber**: 테이블이 많은 문서에 최적\n")
            f.write(f"- **PyPDF2**: 가볍고 간단한 변환\n\n")
            
        logger.info(f"요약 리포트 생성: {summary_file}")


def main():
    parser = argparse.ArgumentParser(description="고급 PDF 배치 변환 도구")
    parser.add_argument("directory", nargs='?', default='.', help="PDF 파일들이 있는 디렉토리")
    parser.add_argument("-r", "--recursive", action="store_true", help="하위 디렉토리까지 재귀 검색")
    parser.add_argument("-c", "--compare", action="store_true", help="여러 방법으로 변환하여 비교")
    parser.add_argument("-m", "--method", choices=['pymupdf', 'pdfplumber', 'pypdf2'], 
                       default='pymupdf', help="사용할 변환 방법")
    parser.add_argument("--no-formatting", action="store_true", help="서식 보존 비활성화")
    parser.add_argument("--no-summary", action="store_true", help="요약 리포트 생성 안 함")
    
    args = parser.parse_args()
    
    # 옵션 설정
    options = {
        'methods': [args.method],
        'recursive': args.recursive,
        'compare_methods': args.compare,
        'preserve_formatting': not args.no_formatting,
        'create_summary': not args.no_summary
    }
    
    # 변환 실행
    converter = AdvancedBatchConverter()
    results = converter.batch_convert_advanced(args.directory, options)
    
    print(f"\n🎉 변환 완료! 결과를 확인하세요.")


if __name__ == "__main__":
    main() 
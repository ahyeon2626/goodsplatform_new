#!/bin/bash
# PDF to Markdown 간편 변환 스크립트

# Python 경로 설정
export PYTHONPATH="/home/ahyeon2626/.local/lib/python3.10/site-packages:$PYTHONPATH"

# 사용법 출력 함수
show_usage() {
    echo "========================================"
    echo "🔄 PDF to Markdown 간편 변환기"
    echo "========================================"
    echo ""
    echo "사용법:"
    echo "  ./convert_pdf.sh [PDF파일명]"
    echo ""
    echo "예시:"
    echo "  ./convert_pdf.sh document.pdf"
    echo "  ./convert_pdf.sh \"파일 이름에 공백.pdf\""
    echo ""
    echo "옵션:"
    echo "  ./convert_pdf.sh all        # 모든 PDF 파일 일괄 변환"
    echo "  ./convert_pdf.sh list       # PDF 파일 목록 보기"
    echo "  ./convert_pdf.sh clean      # 생성된 .md 파일들 삭제"
    echo ""
}

# PDF 파일 목록 보기
list_pdfs() {
    echo "📁 현재 디렉토리의 PDF 파일들:"
    echo "================================"
    if ls *.pdf 1> /dev/null 2>&1; then
        ls -la *.pdf
    else
        echo "❌ PDF 파일이 없습니다."
        echo ""
        echo "💡 PDF 파일을 업로드하는 방법:"
        echo "   1. VSCode 파일 탐색기에서 드래그 앤 드롭"
        echo "   2. 터미널에서: scp [Windows경로] [현재경로]"
    fi
    echo ""
}

# 모든 PDF 파일 변환
convert_all() {
    echo "🔄 모든 PDF 파일을 변환하는 중..."
    echo "================================"
    
    if ls *.pdf 1> /dev/null 2>&1; then
        for pdf in *.pdf; do
            echo "변환 중: $pdf"
            python3 pdf_to_markdown.py "$pdf"
        done
        echo ""
        echo "✅ 모든 변환이 완료되었습니다!"
        echo ""
        echo "📄 생성된 마크다운 파일들:"
        ls -la *.md 2>/dev/null || echo "❌ 마크다운 파일이 생성되지 않았습니다."
    else
        echo "❌ 변환할 PDF 파일이 없습니다."
        list_pdfs
    fi
}

# 생성된 마크다운 파일들 삭제
clean_markdown() {
    echo "🧹 생성된 마크다운 파일들을 삭제하는 중..."
    
    if ls *.md 1> /dev/null 2>&1; then
        echo "삭제할 파일들:"
        ls -la *.md
        echo ""
        read -p "정말로 삭제하시겠습니까? (y/N): " confirm
        if [[ $confirm == [yY] || $confirm == [yY][eE][sS] ]]; then
            rm *.md
            echo "✅ 마크다운 파일들이 삭제되었습니다."
        else
            echo "❌ 삭제가 취소되었습니다."
        fi
    else
        echo "❌ 삭제할 마크다운 파일이 없습니다."
    fi
}

# 단일 파일 변환
convert_single() {
    local pdf_file="$1"
    
    if [[ ! -f "$pdf_file" ]]; then
        echo "❌ 파일을 찾을 수 없습니다: $pdf_file"
        echo ""
        list_pdfs
        return 1
    fi
    
    echo "🔄 PDF 변환 중: $pdf_file"
    echo "=========================="
    
    # 변환 실행
    python3 pdf_to_markdown.py "$pdf_file"
    
    # 결과 확인
    local md_file="${pdf_file%.pdf}.md"
    if [[ -f "$md_file" ]]; then
        echo ""
        echo "✅ 변환 완료!"
        echo "📄 원본 PDF: $pdf_file ($(du -h "$pdf_file" | cut -f1))"
        echo "📝 변환된 MD: $md_file ($(du -h "$md_file" | cut -f1))"
        echo ""
        echo "📖 마크다운 파일 미리보기:"
        echo "=========================="
        head -n 20 "$md_file"
        
        if [[ $(wc -l < "$md_file") -gt 20 ]]; then
            echo "..."
            echo "(더 많은 내용이 있습니다. 전체 내용: cat '$md_file')"
        fi
    else
        echo "❌ 변환에 실패했습니다."
    fi
}

# 메인 로직
main() {
    # 인자 확인
    if [[ $# -eq 0 ]]; then
        show_usage
        list_pdfs
        return 0
    fi
    
    case "$1" in
        "help" | "-h" | "--help")
            show_usage
            ;;
        "list" | "ls")
            list_pdfs
            ;;
        "all")
            convert_all
            ;;
        "clean")
            clean_markdown
            ;;
        *)
            convert_single "$1"
            ;;
    esac
}

# 스크립트 실행
main "$@" 
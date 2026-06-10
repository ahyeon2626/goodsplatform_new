#!/usr/bin/env python3
"""
PDF to Markdown 웹 변환기
웹 브라우저에서 PDF 파일을 업로드하고 마크다운으로 변환하는 서비스
"""

import os
import sys
import tempfile
from pathlib import Path
from werkzeug.utils import secure_filename
import zipfile
from datetime import datetime

# Flask import
try:
    from flask import Flask, request, render_template_string, send_file, jsonify, redirect, url_for
    FLASK_AVAILABLE = True
except ImportError:
    FLASK_AVAILABLE = False

# PDF 변환기 import
sys.path.insert(0, '/home/ahyeon2626/.local/lib/python3.10/site-packages')
from pdf_to_markdown import PDFToMarkdownConverter

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB 최대 파일 크기

# HTML 템플릿
HTML_TEMPLATE = """
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PDF to Markdown 변환기</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        
        .container {
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            padding: 40px;
            max-width: 600px;
            width: 100%;
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        
        .header h1 {
            color: #333;
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        
        .header p {
            color: #666;
            font-size: 1.1em;
        }
        
        .upload-area {
            border: 3px dashed #667eea;
            border-radius: 15px;
            padding: 40px;
            text-align: center;
            margin-bottom: 30px;
            transition: all 0.3s ease;
            cursor: pointer;
        }
        
        .upload-area:hover {
            border-color: #764ba2;
            background-color: #f8f9ff;
        }
        
        .upload-area.dragover {
            border-color: #764ba2;
            background-color: #f0f2ff;
        }
        
        .upload-icon {
            font-size: 3em;
            color: #667eea;
            margin-bottom: 15px;
        }
        
        .upload-text {
            font-size: 1.2em;
            color: #333;
            margin-bottom: 10px;
        }
        
        .upload-subtext {
            color: #666;
            font-size: 0.9em;
        }
        
        input[type="file"] {
            display: none;
        }
        
        .options {
            background: #f8f9fa;
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 30px;
        }
        
        .options h3 {
            color: #333;
            margin-bottom: 15px;
        }
        
        .option-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
        }
        
        .option-row:last-child {
            margin-bottom: 0;
        }
        
        select, input[type="checkbox"] {
            padding: 8px;
            border: 1px solid #ddd;
            border-radius: 5px;
        }
        
        .btn {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 15px 40px;
            border-radius: 25px;
            font-size: 1.1em;
            cursor: pointer;
            transition: all 0.3s ease;
            width: 100%;
        }
        
        .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(0,0,0,0.2);
        }
        
        .btn:disabled {
            background: #ccc;
            cursor: not-allowed;
            transform: none;
            box-shadow: none;
        }
        
        .progress {
            display: none;
            margin-top: 20px;
        }
        
        .progress-bar {
            width: 100%;
            height: 10px;
            background: #f0f0f0;
            border-radius: 5px;
            overflow: hidden;
        }
        
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #667eea, #764ba2);
            width: 0%;
            transition: width 0.3s ease;
            animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.7; }
            100% { opacity: 1; }
        }
        
        .result {
            display: none;
            margin-top: 30px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 10px;
        }
        
        .result.success {
            border-left: 5px solid #28a745;
        }
        
        .result.error {
            border-left: 5px solid #dc3545;
        }
        
        .file-list {
            margin-top: 20px;
        }
        
        .file-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px;
            background: white;
            border-radius: 5px;
            margin-bottom: 10px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }
        
        .download-btn {
            background: #28a745;
            color: white;
            border: none;
            padding: 8px 15px;
            border-radius: 5px;
            cursor: pointer;
            text-decoration: none;
            font-size: 0.9em;
        }
        
        .download-btn:hover {
            background: #218838;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📄→📝</h1>
            <h1>PDF to Markdown 변환기</h1>
            <p>PDF 파일을 마크다운 형식으로 변환하세요</p>
        </div>
        
        <form id="uploadForm" enctype="multipart/form-data">
            <div class="upload-area" id="uploadArea">
                <div class="upload-icon">📁</div>
                <div class="upload-text">PDF 파일을 선택하거나 드래그하세요</div>
                <div class="upload-subtext">최대 16MB까지 지원</div>
                <input type="file" id="fileInput" name="files" multiple accept=".pdf">
            </div>
            
            <div class="options">
                <h3>⚙️ 변환 옵션</h3>
                <div class="option-row">
                    <label>변환 방법:</label>
                    <select name="method" id="method">
                        <option value="pymupdf">PyMuPDF (권장 - 빠르고 정확)</option>
                        <option value="pdfplumber">pdfplumber (테이블 처리 우수)</option>
                        <option value="pypdf2">PyPDF2 (가볍고 간단)</option>
                    </select>
                </div>
                <div class="option-row">
                    <label>서식 보존:</label>
                    <input type="checkbox" name="preserve_formatting" id="preserve_formatting" checked>
                </div>
                <div class="option-row">
                    <label>ZIP으로 다운로드:</label>
                    <input type="checkbox" name="zip_download" id="zip_download">
                </div>
            </div>
            
            <button type="submit" class="btn" id="convertBtn">
                🔄 변환 시작
            </button>
        </form>
        
        <div class="progress" id="progress">
            <div class="progress-bar">
                <div class="progress-fill" id="progressFill"></div>
            </div>
            <p style="text-align: center; margin-top: 10px;">변환 중...</p>
        </div>
        
        <div class="result" id="result">
            <div id="resultContent"></div>
            <div class="file-list" id="fileList"></div>
        </div>
    </div>
    
    <script>
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        const form = document.getElementById('uploadForm');
        const convertBtn = document.getElementById('convertBtn');
        const progress = document.getElementById('progress');
        const result = document.getElementById('result');
        const resultContent = document.getElementById('resultContent');
        const fileList = document.getElementById('fileList');
        
        // 드래그 앤 드롭 처리
        uploadArea.addEventListener('click', () => fileInput.click());
        
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            fileInput.files = e.dataTransfer.files;
            updateFileList();
        });
        
        fileInput.addEventListener('change', updateFileList);
        
        function updateFileList() {
            const files = Array.from(fileInput.files);
            if (files.length > 0) {
                uploadArea.innerHTML = `
                    <div class="upload-icon">✅</div>
                    <div class="upload-text">${files.length}개 파일 선택됨</div>
                    <div class="upload-subtext">${files.map(f => f.name).join(', ')}</div>
                `;
            }
        }
        
        // 폼 제출 처리
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            if (fileInput.files.length === 0) {
                alert('파일을 선택해주세요.');
                return;
            }
            
            const formData = new FormData(form);
            
            convertBtn.disabled = true;
            convertBtn.textContent = '변환 중...';
            progress.style.display = 'block';
            result.style.display = 'none';
            
            try {
                const response = await fetch('/convert', {
                    method: 'POST',
                    body: formData
                });
                
                const data = await response.json();
                
                progress.style.display = 'none';
                result.style.display = 'block';
                
                if (response.ok) {
                    result.className = 'result success';
                    resultContent.innerHTML = `
                        <h3>✅ 변환 완료!</h3>
                        <p>${data.total_files}개 파일 중 ${data.successful_files}개 성공</p>
                    `;
                    
                    // 파일 다운로드 링크 생성
                    fileList.innerHTML = '';
                    data.files.forEach(file => {
                        const fileItem = document.createElement('div');
                        fileItem.className = 'file-item';
                        fileItem.innerHTML = `
                            <span>${file.name}</span>
                            <a href="/download/${file.id}" class="download-btn">📥 다운로드</a>
                        `;
                        fileList.appendChild(fileItem);
                    });
                    
                    if (data.zip_file) {
                        const zipItem = document.createElement('div');
                        zipItem.className = 'file-item';
                        zipItem.style.background = '#e8f5e8';
                        zipItem.innerHTML = `
                            <span><strong>📦 전체 ZIP 파일</strong></span>
                            <a href="/download/${data.zip_file}" class="download-btn">📥 ZIP 다운로드</a>
                        `;
                        fileList.appendChild(zipItem);
                    }
                } else {
                    result.className = 'result error';
                    resultContent.innerHTML = `
                        <h3>❌ 변환 실패</h3>
                        <p>${data.error}</p>
                    `;
                }
            } catch (error) {
                progress.style.display = 'none';
                result.style.display = 'block';
                result.className = 'result error';
                resultContent.innerHTML = `
                    <h3>❌ 오류 발생</h3>
                    <p>${error.message}</p>
                `;
            }
            
            convertBtn.disabled = false;
            convertBtn.textContent = '🔄 변환 시작';
        });
    </script>
</body>
</html>
"""

# 전역 변수
temp_files = {}

@app.route('/')
def index():
    """메인 페이지"""
    return render_template_string(HTML_TEMPLATE)

@app.route('/convert', methods=['POST'])
def convert_files():
    """PDF 파일 변환 처리"""
    try:
        files = request.files.getlist('files')
        method = request.form.get('method', 'pymupdf')
        preserve_formatting = 'preserve_formatting' in request.form
        zip_download = 'zip_download' in request.form
        
        if not files or all(f.filename == '' for f in files):
            return jsonify({'error': '파일을 선택해주세요.'}), 400
        
        # 변환기 초기화
        converter = PDFToMarkdownConverter(method=method, preserve_formatting=preserve_formatting)
        
        results = []
        successful_files = 0
        
        # 임시 디렉토리 생성
        temp_dir = tempfile.mkdtemp()
        
        for file in files:
            if file and file.filename.lower().endswith('.pdf'):
                filename = secure_filename(file.filename)
                
                # 파일 저장
                pdf_path = os.path.join(temp_dir, filename)
                file.save(pdf_path)
                
                try:
                    # 변환 실행
                    md_filename = filename.replace('.pdf', '.md')
                    md_path = os.path.join(temp_dir, md_filename)
                    
                    converter.convert_pdf_to_markdown(pdf_path, md_path)
                    
                    # 결과 저장
                    file_id = f"{datetime.now().strftime('%Y%m%d_%H%M%S')}_{md_filename}"
                    temp_files[file_id] = md_path
                    
                    results.append({
                        'name': md_filename,
                        'id': file_id,
                        'success': True
                    })
                    successful_files += 1
                    
                except Exception as e:
                    results.append({
                        'name': filename,
                        'error': str(e),
                        'success': False
                    })
        
        # ZIP 파일 생성 (요청된 경우)
        zip_file_id = None
        if zip_download and successful_files > 0:
            zip_filename = f"converted_markdown_{datetime.now().strftime('%Y%m%d_%H%M%S')}.zip"
            zip_path = os.path.join(temp_dir, zip_filename)
            
            with zipfile.ZipFile(zip_path, 'w') as zipf:
                for result in results:
                    if result.get('success') and result['id'] in temp_files:
                        zipf.write(temp_files[result['id']], result['name'])
            
            zip_file_id = f"zip_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
            temp_files[zip_file_id] = zip_path
        
        response_data = {
            'total_files': len(files),
            'successful_files': successful_files,
            'files': [r for r in results if r.get('success')],
            'errors': [r for r in results if not r.get('success')]
        }
        
        if zip_file_id:
            response_data['zip_file'] = zip_file_id
        
        return jsonify(response_data)
        
    except Exception as e:
        return jsonify({'error': f'서버 오류: {str(e)}'}), 500

@app.route('/download/<file_id>')
def download_file(file_id):
    """파일 다운로드"""
    if file_id not in temp_files:
        return "파일을 찾을 수 없습니다.", 404
    
    file_path = temp_files[file_id]
    
    if not os.path.exists(file_path):
        return "파일이 존재하지 않습니다.", 404
    
    filename = os.path.basename(file_path)
    
    return send_file(
        file_path,
        as_attachment=True,
        download_name=filename,
        mimetype='application/octet-stream'
    )

def main():
    if not FLASK_AVAILABLE:
        print("Flask가 설치되지 않았습니다.")
        print("설치 명령어: pip install flask")
        return
    
    print("🌐 PDF to Markdown 웹 변환기 시작")
    print("📍 브라우저에서 http://localhost:5000 접속")
    print("⏹️  종료하려면 Ctrl+C")
    
    app.run(host='0.0.0.0', port=5000, debug=False)

if __name__ == "__main__":
    main() 
/**
 * 앱 초기화 및 상태 체크
 */

// 시스템 상태 확인
async function checkSystemStatus() {
    try {
        const response = await fetch('check_status.php');
        const status = await response.json();
        
        console.log('System Status:', status);
        
        // 데이터베이스 미설정 시 경고 표시
        if (status.database !== 'Connected') {
            showWarning('데이터베이스가 설정되지 않았습니다. UI는 작동하지만 일부 기능이 제한됩니다. DB_SETUP.md를 참고하세요.');
        }
        
        // Python 모듈 미설치 시 경고
        if (status.python_modules !== 'Installed') {
            console.warn('Python modules not installed. Some features may not work.');
        }
        
        return status;
    } catch (error) {
        console.error('Status check failed:', error);
        return null;
    }
}

// 경고 메시지 표시
function showWarning(message) {
    const warningDiv = document.createElement('div');
    warningDiv.className = 'system-warning';
    warningDiv.innerHTML = `
        <div style="background: #fff3cd; border: 1px solid #ffc107; padding: 1rem; margin: 1rem 2rem; border-radius: 8px; color: #856404;">
            <strong>⚠️ 알림:</strong> ${message}
            <button onclick="this.parentElement.style.display='none'" style="float: right; border: none; background: none; cursor: pointer;">✕</button>
        </div>
    `;
    
    const mainContent = document.querySelector('.main-content, .page-content');
    if (mainContent) {
        mainContent.insertBefore(warningDiv, mainContent.firstChild);
    }
}

// 페이지 로드 시 상태 체크
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', function() {
        checkSystemStatus();
    });
}

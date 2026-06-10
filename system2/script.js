// 위치 기반 근태 관리 시스템
let employees = [];
let attendanceRecords = [];
let schoolLocation = { lat: 36.35466966999793, lng: 127.42084980011032, radius: 500 };
let currentLocation = null;
let currentEmployee = null;
let isOnlineMode = true; // 서버 연결 상태
let allowForceStatsRefresh = false;

// 오늘 미처리(출근 열림) 세션 찾기
function findOpenCheckInsToday() {
    const today = getLocalDateStr();
    const openList = [];
    if (!employees || !attendanceRecords) return openList;
    for (const employee of employees) {
        const recs = attendanceRecords
            .filter(r => r.employeeId === employee.id && r.date === today)
            .sort((a, b) => (a.time || '00:00:00').localeCompare(b.time || '00:00:00'));
        if (recs.length === 0) continue;
        const last = recs[recs.length - 1];
        if (last.status === '출근') {
            openList.push({ employee, last });
        }
    }
    return openList;
}

// 오늘 열려있는 모든 출근 세션 강제 퇴근 처리
async function forceCheckoutAllOpenToday(reason = '자동 정합성 보정') {
    const openList = findOpenCheckInsToday();
    if (openList.length === 0) return 0;
    const now = new Date();
    const dateStr = getLocalDateStr(now);
    const timeStr = now.toTimeString().slice(0, 8);
    let success = 0;
    for (const { employee } of openList) {
        const record = {
            employeeId: employee.id,
            name: employee.name,
            date: dateStr,
            time: timeStr,
            status: '퇴근',
            location: '교내',
            note: reason
        };
        try {
            if (isOnlineMode && typeof apiClient !== 'undefined' && apiClient.addAttendanceRecord) {
                await apiClient.addAttendanceRecord(record);
            }
            attendanceRecords.push(record);
            success++;
        } catch (e) {
            console.warn('강제 퇴근 처리 실패:', employee.id, e);
        }
    }
    return success;
}

// 상태 표시 업데이트 함수
function updateOnlineStatus(status, message) {
    const indicator = document.getElementById('onlineStatusIndicator');
    if (!indicator) return;
    
    const statusText = indicator.querySelector('.status-text');
    
    // 기존 클래스 제거
    indicator.classList.remove('online', 'offline', 'connecting');
    
    // 새 상태 적용
    indicator.classList.add(status);
    if (statusText) {
        statusText.textContent = message;
    }

    console.log(`📶 상태 업데이트: ${status} - ${message}`);
}

// 로컬 타임존 기준 YYYY-MM-DD 생성 (전역)
function getLocalDateStr(dateObj = new Date()) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// DOM 요소들
const loginPanel = document.getElementById('loginPanel');
const mainHeader = document.getElementById('mainHeader');
const currentRole = document.getElementById('currentRole');
const logoutBtn = document.getElementById('logoutBtn');
const adminLoginBtn = document.getElementById('adminLoginBtn');
const employeeLoginBtn = document.getElementById('employeeLoginBtn');
// const settingsLoginBtn = document.getElementById('settingsLoginBtn'); // 제거됨
const adminPanel = document.getElementById('adminPanel');
const employeePanel = document.getElementById('employeePanel');
const settingsPanel = document.getElementById('settingsPanel');
const myPagePanel = document.getElementById('myPagePanel');

// 관리자 인증 모달 요소들
const adminAuthModal = document.getElementById('adminAuthModal');
const closeAuthModal = document.getElementById('closeAuthModal');
const adminSetupForm = document.getElementById('adminSetupForm');
const adminLoginForm = document.getElementById('adminLoginForm');
const setupAdminBtn = document.getElementById('setupAdminBtn');
const loginAdminBtn = document.getElementById('loginAdminBtn');
const authError = document.getElementById('authError');

// 현재 사용자 역할
let currentUserRole = null;
let autoRefreshInterval = null;
let scheduleRefreshInterval = null; // 시간표 실시간 업데이트용

// 관리자 패널 요소들
const employeeIdInput = document.getElementById('employeeId');
const employeeNameInput = document.getElementById('employeeName');
const employeeDeptInput = document.getElementById('employeeDept');
const addEmployeeBtn = document.getElementById('addEmployee');
const employeeList = document.getElementById('employeeList');
const filterDate = document.getElementById('filterDate');
const filterEmployee = document.getElementById('filterEmployee');
const filterStatus = document.getElementById('filterStatus');
const filterRecordsBtn = document.getElementById('filterRecords');
const exportDataBtn = document.getElementById('exportData');
const recordsTable = document.getElementById('recordsTable');

// 직원 패널 요소들
const empIdInput = document.getElementById('empId');
const empNameInput = document.getElementById('empName');
const verifyEmployeeBtn = document.getElementById('verifyEmployee');
const attendanceSection = document.getElementById('attendanceSection');
const checkInBtn = document.getElementById('checkInBtn');
const checkOutBtn = document.getElementById('checkOutBtn');
const employeeInfo = document.getElementById('employeeInfo');
const currentLocationDiv = document.getElementById('currentLocation');
const myRecords = document.getElementById('myRecords');

// 설정 패널 요소들
const schoolLatInput = document.getElementById('schoolLat');
const schoolLngInput = document.getElementById('schoolLng');
const allowedRadiusInput = document.getElementById('allowedRadius');
const saveLocationBtn = document.getElementById('saveLocation');
const getCurrentLocationBtn = document.getElementById('getCurrentLocation');
const locationStatus = document.getElementById('locationStatus');
const createTableBtn = document.getElementById('createTable');
const resetDataBtn = document.getElementById('resetData');

// 상태 메시지
const statusMessage = document.getElementById('statusMessage');

// 마이페이지 요소들
const backToAttendanceBtn = document.getElementById('backToAttendance');
const profileInfo = document.getElementById('profileInfo');
const firstCheckIn = document.getElementById('firstCheckIn');
const reCheckIn = document.getElementById('reCheckIn');
const lastCheckOut = document.getElementById('lastCheckOut');
const totalWorkTime = document.getElementById('totalWorkTime');
const currentStatus = document.getElementById('currentStatus');
const weeklyAttendance = document.getElementById('weeklyAttendance');
const weeklyAbsent = document.getElementById('weeklyAbsent');
const weeklyWorkHours = document.getElementById('weeklyWorkHours');
// 출석률 제거됨
const recentRecords = document.getElementById('recentRecords');
const quickLocation = document.getElementById('quickLocation');
const quickCheckInBtn = document.getElementById('quickCheckIn');
const quickCheckOutBtn = document.getElementById('quickCheckOut');
const scheduleGrid = document.getElementById('scheduleGrid');

// 관리자 시간표 요소들
const scheduleEmployeeSelect = document.getElementById('scheduleEmployeeSelect');
const scheduleWeekSelect = document.getElementById('scheduleWeekSelect');
const loadScheduleBtn = document.getElementById('loadSchedule');
const adminScheduleContainer = document.getElementById('adminScheduleContainer');

// 모바일 터치 이벤트 지원 함수
function addMobileSupport() {
    // 터치 이벤트를 클릭 이벤트로 변환
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.addEventListener('touchstart', function(e) {
            e.preventDefault();
            this.click();
        }, { passive: false });
    });
    
    // 입력 필드 모바일 최적화
    const inputs = document.querySelectorAll('input[type="text"]');
    inputs.forEach(input => {
        // 모바일에서 입력 필드 포커스 개선
        input.addEventListener('touchstart', function() {
            setTimeout(() => {
                this.focus();
            }, 100);
        });
        
        // 가상 키보드 대응
        input.addEventListener('focus', function() {
            setTimeout(() => {
                this.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 300);
        });
    });
}

// 위치 권한 요청 개선
function requestLocationPermission() {
    if (!navigator.geolocation) {
        showStatus('이 기기는 위치 서비스를 지원하지 않습니다.', 'error');
        return Promise.reject('Geolocation not supported');
    }
    
    return new Promise((resolve, reject) => {
        // 위치 권한 상태 확인 (가능한 경우)
        if (navigator.permissions) {
            navigator.permissions.query({ name: 'geolocation' })
                .then(result => {
                    if (result.state === 'denied') {
                        showStatus('위치 권한이 거부되었습니다. 브라우저 설정에서 위치 권한을 허용해주세요.', 'error');
                        reject('Permission denied');
                        return;
                    }
                    
                    // 위치 정보 요청
                    navigator.geolocation.getCurrentPosition(
                        position => resolve(position),
                        error => {
                            let errorMessage = '위치 정보를 가져올 수 없습니다.';
                            switch(error.code) {
                                case error.PERMISSION_DENIED:
                                    errorMessage = '위치 권한이 거부되었습니다. 브라우저 설정에서 위치 권한을 허용해주세요.';
                                    break;
                                case error.POSITION_UNAVAILABLE:
                                    errorMessage = '위치 정보를 사용할 수 없습니다.';
                                    break;
                                case error.TIMEOUT:
                                    errorMessage = '위치 정보 요청이 시간 초과되었습니다.';
                                    break;
                            }
                            showStatus(errorMessage, 'error');
                            reject(error);
                        },
                        {
                            enableHighAccuracy: true,
                            timeout: 10000,
                            maximumAge: 60000
                        }
                    );
                })
                .catch(() => {
                    // permissions API가 지원되지 않는 경우 직접 위치 요청
                    navigator.geolocation.getCurrentPosition(
                        position => resolve(position),
                        error => {
                            showStatus('위치 정보를 가져올 수 없습니다: ' + error.message, 'error');
                            reject(error);
                        },
                        {
                            enableHighAccuracy: true,
                            timeout: 10000,
                            maximumAge: 60000
                        }
                    );
                });
        } else {
            // permissions API가 지원되지 않는 경우
            navigator.geolocation.getCurrentPosition(
                position => resolve(position),
                error => {
                    showStatus('위치 정보를 가져올 수 없습니다: ' + error.message, 'error');
                    reject(error);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 60000
                }
            );
        }
    });
}

// 데이터 마이그레이션 함수 (department -> dept)
function migrateEmployeeData(employees) {
    // employees가 배열이 아니면 빈 배열 반환
    if (!Array.isArray(employees)) {
        console.warn('⚠️ employees가 배열이 아닙니다:', typeof employees, employees);
        return [];
    }
    
    return employees.map(employee => {
        if (employee.department && !employee.dept) {
            return {
                ...employee,
                dept: employee.department
            };
        }
        return employee;
    });
}

// 데이터 로드 함수
async function loadInitialData() {
    updateOnlineStatus('connecting', '서버 연결 중...');
    
    try {
        // 서버에서 데이터 로드 시도
        const [employeesData, recordsData, locationData] = await Promise.all([
            apiClient.getEmployees(),
            apiClient.getAttendanceRecords(),
            apiClient.getSchoolLocation()
        ]);
        
        // 안전한 데이터 처리
        console.log('🔍 서버 응답 데이터:', { employeesData, recordsData, locationData });
        
        employees = migrateEmployeeData(employeesData);
        attendanceRecords = Array.isArray(recordsData) ? recordsData : [];
        
        if (locationData) {
            schoolLocation = {
                lat: locationData.latitude,
                lng: locationData.longitude,
                radius: locationData.allowed_radius
            };
        }
        
        isOnlineMode = true;
        updateOnlineStatus('online', '온라인 - 데이터 동기화됨');
        console.log('✅ 온라인 모드: 서버 연결 성공');
        console.log('📊 로드된 직원 수:', employees.length);
        console.log('📊 로드된 출퇴근 기록 수:', attendanceRecords.length);
        showStatus('서버에서 데이터를 불러왔습니다.', 'success');
        
    } catch (error) {
        console.error('서버 데이터 로드 실패:', error);
        console.log('🔄 온라인 모드 유지: localStorage를 보조 데이터로 사용');
        
        // localStorage에서 보조 데이터 로드
        const localEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
        employees = migrateEmployeeData(localEmployees);
        attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
        schoolLocation = JSON.parse(localStorage.getItem('schoolLocation') || '{"lat": 36.35466966999793, "lng": 127.42084980011032, "radius": 500}');
        
        // 마이그레이션된 데이터를 다시 저장
        if (localEmployees.length !== employees.length || JSON.stringify(localEmployees) !== JSON.stringify(employees)) {
            localStorage.setItem('employees', JSON.stringify(employees));
        }
        
        // 온라인 모드 유지 (서버 재연결 시도를 위해)
        isOnlineMode = true;
        updateOnlineStatus('connecting', '재연결 시도 중...');
        console.log('✅ 온라인 모드 유지: 서버 재연결 대기 중');
        showStatus('서버 연결을 재시도합니다. 데이터는 자동 동기화됩니다.', 'info');
        
        // 5초 후 서버 재연결 시도
        setTimeout(async () => {
            try {
                console.log('🔄 서버 재연결 시도...');
                const testData = await apiClient.getEmployees();
                if (testData) {
                    console.log('✅ 서버 재연결 성공!');
                    updateOnlineStatus('online', '온라인 - 연결 복구됨');
                    showStatus('서버 연결이 복구되었습니다. 데이터가 동기화됩니다.', 'success');
                    // 데이터 재로드
                    await loadInitialData();
                }
            } catch (retryError) {
                console.log('🔄 서버 재연결 실패, 다음에 다시 시도합니다.');
                updateOnlineStatus('connecting', '재연결 대기 중...');
            }
        }, 5000);
    }
}

// 초기화
document.addEventListener('DOMContentLoaded', async function() {
    // 초기 상태 표시
    updateOnlineStatus('connecting', '시스템 초기화 중...');
    
    // 로그인 버튼 이벤트
    if (adminLoginBtn) {
        adminLoginBtn.addEventListener('click', showAdminAuth);
    }
    if (employeeLoginBtn) {
        employeeLoginBtn.addEventListener('click', () => login('employee'));
    }
    
    // 관리자 인증 모달 이벤트
    if (closeAuthModal) {
        closeAuthModal.addEventListener('click', hideAdminAuth);
    }
    if (setupAdminBtn) {
        setupAdminBtn.addEventListener('click', setupAdmin);
    }
    if (loginAdminBtn) {
        loginAdminBtn.addEventListener('click', authenticateAdmin);
    }
    
    // 모달 외부 클릭 시 닫기
    if (adminAuthModal) {
        adminAuthModal.addEventListener('click', (e) => {
            if (e.target === adminAuthModal) {
                hideAdminAuth();
            }
        });
    }
    
    // 로그아웃 버튼 이벤트
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // 관리자 패널 이벤트
    if (addEmployeeBtn) {
        addEmployeeBtn.addEventListener('click', addEmployee);
    }
    
    // 데이터 동기화 버튼
    const forceSyncBtn = document.getElementById('forceSync');
    if (forceSyncBtn) {
        forceSyncBtn.addEventListener('click', forceUploadLocalData);
    }
    if (filterRecordsBtn) {
        filterRecordsBtn.addEventListener('click', filterRecords);
    }
    const refreshRecordsBtn = document.getElementById('refreshRecords');
    if (refreshRecordsBtn) {
        refreshRecordsBtn.addEventListener('click', async () => {
            console.log('🔄 수동 새로고침 요청');
            await displayRecords();
            updateStats();
            showStatus('출퇴근 기록이 새로고침되었습니다.', 'success');
        });
    }
    if (exportDataBtn) {
        exportDataBtn.addEventListener('click', exportToCSV);
    }
    
    // 직원 패널 이벤트
    if (verifyEmployeeBtn) {
        verifyEmployeeBtn.addEventListener('click', verifyEmployee);
    }
    if (checkInBtn) {
        checkInBtn.addEventListener('click', () => checkAttendance('출근'));
    }
    if (checkOutBtn) {
        checkOutBtn.addEventListener('click', () => checkAttendance('퇴근'));
    }
    
    // 설정 패널 이벤트 (관리자 패널에 통합됨)
    const getCurrentLocationBtn = document.getElementById('getCurrentLocation');
    const saveLocationBtn = document.getElementById('saveLocation');
    const clearAllDataBtn = document.getElementById('clearAllData');
    
    if (getCurrentLocationBtn) {
        getCurrentLocationBtn.addEventListener('click', getCurrentLocation);
    }
    if (saveLocationBtn) {
        saveLocationBtn.addEventListener('click', saveSchoolLocation);
    }
    if (clearAllDataBtn) {
        clearAllDataBtn.addEventListener('click', clearAllData);
    }
    
    // 관리자 시간표 이벤트
    if (loadScheduleBtn) {
        loadScheduleBtn.addEventListener('click', loadAdminSchedule);
    }
    
    // 시간표 직원 선택 이벤트 (선택 상태 유지 강화)
    if (scheduleEmployeeSelect) {
        scheduleEmployeeSelect.addEventListener('change', function() {
            const selectedValue = this.value;
            if (selectedValue) {
                const selectedEmployee = employees.find(emp => emp.id === selectedValue);
                if (selectedEmployee) {
                    console.log(`👤 시간표 직원 선택됨: ${selectedEmployee.name} (${selectedValue})`);
                    
                    // 선택 상태 시각적 강조
                    this.style.backgroundColor = '#e8f5e8';
                    this.style.borderColor = '#28a745';
                    this.style.fontWeight = 'bold';
                    
                    // 상태 메시지 표시
                    showStatus(`${selectedEmployee.name} 직원이 선택되었습니다. 시간표 불러오기를 클릭하세요.`, 'info');
                }
            } else {
                // 선택 해제 시 기본 스타일
                this.style.backgroundColor = '';
                this.style.borderColor = '';
                this.style.fontWeight = '';
            }
        });
    }
    
    // 마이페이지 이벤트는 showMyPage 함수에서 동적으로 추가
    
    // 데이터 로드
    await loadInitialData();
    
    // 모바일 지원 초기화
    addMobileSupport();
    
    // 자동 퇴근 모니터링 시작
    startAutoCheckoutMonitoring();
    
    // 초기 설정 - 로그인 화면만 표시
    // 관리자 관련 함수들은 로그인 후에만 실행
});

// 관리자 인증 관련 함수들
function showAdminAuth() {
    const adminData = localStorage.getItem('adminData');
    
    if (!adminData) {
        // 관리자 계정이 없으면 설정 화면 표시
        adminSetupForm.style.display = 'block';
        adminLoginForm.style.display = 'none';
    } else {
        // 관리자 계정이 있으면 로그인 화면 표시
        adminSetupForm.style.display = 'none';
        adminLoginForm.style.display = 'block';
    }
    
    adminAuthModal.style.display = 'flex';
    clearAuthError();
}

function hideAdminAuth() {
    adminAuthModal.style.display = 'none';
    clearAuthInputs();
    clearAuthError();
}

function clearAuthInputs() {
    const inputs = adminAuthModal.querySelectorAll('input');
    inputs.forEach(input => input.value = '');
}

function clearAuthError() {
    if (authError) {
        authError.style.display = 'none';
        authError.textContent = '';
    }
}

function showAuthError(message) {
    if (authError) {
        authError.textContent = message;
        authError.style.display = 'block';
    }
}

function setupAdmin() {
    const adminId = document.getElementById('setupAdminId').value.trim();
    const password = document.getElementById('setupAdminPassword').value;
    const confirmPassword = document.getElementById('confirmAdminPassword').value;
    
    if (!adminId || !password || !confirmPassword) {
        showAuthError('모든 필드를 입력해주세요.');
        return;
    }
    
    if (password !== confirmPassword) {
        showAuthError('비밀번호가 일치하지 않습니다.');
        return;
    }
    
    if (password.length < 4) {
        showAuthError('비밀번호는 최소 4자 이상이어야 합니다.');
        return;
    }
    
    // 관리자 정보 저장 (실제 환경에서는 해시화 필요)
    const adminData = {
        id: adminId,
        password: password,
        createdAt: new Date().toISOString()
    };
    
    localStorage.setItem('adminData', JSON.stringify(adminData));
    hideAdminAuth();
    login('admin');
}

function authenticateAdmin() {
    const adminId = document.getElementById('adminId').value.trim();
    const password = document.getElementById('adminPassword').value;
    
    if (!adminId || !password) {
        showAuthError('ID와 비밀번호를 입력해주세요.');
        return;
    }
    
    const adminData = JSON.parse(localStorage.getItem('adminData'));
    
    if (!adminData || adminData.id !== adminId || adminData.password !== password) {
        showAuthError('ID 또는 비밀번호가 올바르지 않습니다.');
        return;
    }
    
    hideAdminAuth();
    login('admin');
}

// 로그인 처리
async function login(role) {
    currentUserRole = role;
    loginPanel.style.display = 'none';
    mainHeader.style.display = 'flex';
    
    // 역할에 따른 패널 표시
    if (role === 'admin') {
        currentRole.textContent = '👨‍💼 관리자';
        currentRole.style.background = '#007bff';
        
        // 관리자 패널 강제 표시 (다중 보장)
        adminPanel.style.display = 'block';
        adminPanel.classList.remove('hidden');
        employeePanel.style.display = 'none';
        employeePanel.classList.add('hidden');
        settingsPanel.style.display = 'none';
        settingsPanel.classList.add('hidden');
        
        console.log('👨‍💼 관리자 패널 표시 완료');
        
        // 기본 데이터 로드
        updateStats();
        displayEmployeeList();
        await displayRecords();
        updateEmployeeFilter(); // 직원 필터 및 시간표용 드롭다운 업데이트
        loadSchoolLocation();
        
        // 패널 표시 상태 재확인 및 강제 표시
        setTimeout(() => {
            const adminPanelCheck = document.getElementById('adminPanel');
            if (adminPanelCheck && (adminPanelCheck.style.display === 'none' || adminPanelCheck.classList.contains('hidden'))) {
                console.log('⚠️ 관리자 패널이 숨겨져 있어 강제로 다시 표시합니다.');
                adminPanelCheck.style.display = 'block';
                adminPanelCheck.classList.remove('hidden');
            }
        }, 100);
        
        // 관리자 실시간 대시보드 시작 (5초마다)
        startAutoRefresh();
        
        // 🚀 강화된 초기 데이터 로드
        console.log('🚀 관리자 대시보드 초기 데이터 로드 시작...');
        try {
            const [latestRecords, latestEmployees] = await Promise.all([
                apiClient.getAttendanceRecords(),
                apiClient.getEmployees()
            ]);
            
            console.log('📊 [초기로드] 서버 응답 확인:');
            console.log(`- 출퇴근 기록: ${latestRecords ? latestRecords.length : 'null'}개`);
            console.log(`- 직원 데이터: ${latestEmployees ? latestEmployees.length : 'null'}명`);
            
            // 🔍 오늘 데이터 특별 확인
            if (latestRecords && Array.isArray(latestRecords)) {
                const today = getLocalDateStr();
                const todayRecords = latestRecords.filter(record => record.date === today);
                console.log(`📅 [초기로드] 오늘(${today}) 기록: ${todayRecords.length}개`);
                
                if (todayRecords.length > 0) {
                    console.log('📋 [초기로드] 오늘의 기록들:', todayRecords);
                    
                    // 출근/결석 미리 계산
                    const attendanceCount = todayRecords.filter(r => r.status === '출근').length;
                    const absentCount = todayRecords.filter(r => r.status === '결석').length;
                    console.log(`📊 [초기로드] 미리 계산된 통계: 출근 ${attendanceCount}명, 결석 ${absentCount}명`);
                }
            }
            console.log(`- 직원 데이터: ${latestEmployees ? latestEmployees.length : 'null'}개`);
            
            if (latestRecords && Array.isArray(latestRecords)) {
                attendanceRecords = latestRecords;
                console.log('✅ [초기로드] 출퇴근 기록 설정 완료');
                await displayRecords();
            } else {
                console.warn('⚠️ [초기로드] 출퇴근 기록이 없거나 유효하지 않습니다. 빈 배열로 초기화합니다.');
                attendanceRecords = [];
            }
            
            if (latestEmployees && Array.isArray(latestEmployees)) {
                employees = migrateEmployeeData(latestEmployees);
                console.log('✅ [초기로드] 직원 데이터 설정 완료');
                displayEmployeeList();
                updateEmployeeFilter();
            } else {
                console.warn('⚠️ [초기로드] 직원 데이터가 없거나 유효하지 않습니다. 빈 배열로 초기화합니다.');
                employees = [];
            }
            
            // 🔧 데이터 설정 후 강제 통계 업데이트 (지연 실행)
            console.log('📊 [초기로드] 통계 업데이트 시작...');
            
            // 즉시 한 번 실행
            updateStats();
            
            // 0.5초 후 다시 한 번 실행 (DOM이 완전히 준비된 후)
            setTimeout(() => {
                console.log('🔄 [초기로드] 지연 통계 업데이트 실행...');
                updateStats();
            }, 500);
            
            // 1초 후 마지막으로 한 번 더 실행 (확실히 하기 위해)
            setTimeout(() => {
                console.log('🔄 [초기로드] 최종 통계 업데이트 실행...');
                updateStats();
                console.log('✅ 관리자 대시보드 초기 로드 완료');
            }, 1000);
            
            // 로컬 데이터 동기화 체크
            checkAndSuggestSync();
            
        } catch (error) {
            console.error('❌ 초기 데이터 로드 실패:', error);
            console.error('오류 스택:', error.stack);
            
            // 오류 발생 시에도 빈 배열로라도 초기화
            if (!attendanceRecords || !Array.isArray(attendanceRecords)) {
                attendanceRecords = [];
                console.log('🔧 [초기로드] attendanceRecords를 빈 배열로 초기화');
            }
            if (!employees || !Array.isArray(employees)) {
                employees = [];
                console.log('🔧 [초기로드] employees를 빈 배열로 초기화');
            }
            
            // 빈 데이터로라도 통계 업데이트
            updateStats();
        }
    } else if (role === 'employee') {
        currentRole.textContent = '👤 직원';
        currentRole.style.background = '#28a745';
        adminPanel.style.display = 'none';
        employeePanel.style.display = 'block';
        settingsPanel.style.display = 'none';
        
        // 직원 데이터 로드 (API 또는 로컬에서)
        console.log('🔄 직원 로그인: 데이터 로드 중...');
        try {
            if (isOnlineMode) {
                // API에서 직원 목록과 출퇴근 기록 가져오기
                const [latestEmployees, latestRecords] = await Promise.all([
                    apiClient.getEmployees(),
                    apiClient.getAttendanceRecords()
                ]);
                
                if (latestEmployees && latestEmployees.length > 0) {
                    employees = migrateEmployeeData(latestEmployees);
                    console.log(`✅ ${employees.length}명의 직원 데이터 로드됨`);
                }
                
                if (latestRecords && latestRecords.length > 0) {
                    // API 데이터를 로컬 형식으로 변환
                    attendanceRecords = latestRecords.map(record => ({
                        employeeId: record.employee_id,
                        employeeName: record.employee_name,
                        date: record.record_date,
                        time: record.record_time,
                        status: record.status,
                        location: record.location_type || record.location,
                        coordinates: record.gps_coordinates,
                        timestamp: record.created_at || new Date().toISOString()
                    }));
                    console.log(`✅ ${attendanceRecords.length}개의 출퇴근 기록 로드됨`);
                }
            }
        } catch (error) {
            console.warn('⚠️ 직원 로그인 시 API 데이터 로드 실패, 로컬 데이터 사용:', error);
        }
        
        getUserLocation();
        displayMyRecords();
    }
}

// 로그아웃 처리
function logout() {
    // 상태 초기화
    currentEmployee = null;
    currentUserRole = null;
    
    // 모든 자동 새로고침 중지
    stopAutoRefresh();
    stopMyPageAutoRefresh();
    stopScheduleAutoRefresh(); // 🕐 시간표 실시간 업데이트도 중지
    
    // 모든 패널 숨기기
    employeePanel.style.display = 'none';
    adminPanel.style.display = 'none';
    settingsPanel.style.display = 'none';
    myPagePanel.style.display = 'none';
    
    // 헤더 숨기기
    if (mainHeader) {
        mainHeader.style.display = 'none';
    }
    
    // 관리자 인증 모달도 숨기기
    if (adminAuthModal) {
        adminAuthModal.style.display = 'none';
    }
    
    // 초기 로그인 화면으로 돌아가기
    if (loginPanel) {
        loginPanel.style.display = 'block';
        console.log('✅ 로그인 패널 표시됨');
    } else {
        console.error('❌ 로그인 패널을 찾을 수 없습니다!');
    }
    
    // 페이지 제목도 초기화
    if (currentRole) {
        currentRole.textContent = '';
    }
    
    // 성공 메시지 표시
    showStatus('로그아웃되었습니다. 다시 로그인해주세요.', 'success');
    
    console.log('✅ 로그아웃 완료 - 초기 화면으로 복귀');
}

// 자동 새로고침 시작 (실시간 대시보드를 위해 강화됨)
function startAutoRefresh() {
    // 기존 인터벌이 있으면 먼저 정리
    stopAutoRefresh();
    
    console.log('🔄 관리자 실시간 대시보드 시작 (1초 간격 - 상태 변경 빠른 반영)');
    autoRefreshInterval = setInterval(async () => {
        if (currentUserRole === 'admin' && isOnlineMode) {
            try {
                // 관리자 패널이 표시되어 있는지 먼저 확인
                const adminPanel = document.getElementById('adminPanel');
                if (!adminPanel || adminPanel.style.display === 'none') {
                    console.log('⚠️ 관리자 패널이 숨겨져 있습니다. 실시간 업데이트를 건너뜁니다.');
                    return;
                }
                
                // 서버에서 최신 데이터 가져오기 (출퇴근 기록 우선)
                console.log('🔄 [실시간업데이트] 서버에서 최신 데이터 가져오는 중...');
                const latestRecords = await apiClient.getAttendanceRecords();
                
                if (latestRecords && Array.isArray(latestRecords)) {
                    console.log(`📊 [실시간업데이트] 서버에서 받은 기록 수: ${latestRecords.length}`);
                    
                    // 🔍 데이터 상세 검증
                    const today = getLocalDateStr();
                    const todayRecordsFromServer = latestRecords.filter(record => record.date === today);
                    console.log(`📅 [실시간업데이트] 서버의 오늘 기록: ${todayRecordsFromServer.length}개`);
                    
                    if (todayRecordsFromServer.length > 0) {
                        console.log('📋 [실시간업데이트] 오늘의 최근 기록들:', todayRecordsFromServer.slice(-3));
                    }
                    
                    // 🚨 중요: 기존에 데이터가 있었는데 서버에서 오늘 기록이 없으면 업데이트 중단
                    const currentTodayRecords = attendanceRecords ? attendanceRecords.filter(record => record.date === today) : [];
                    if (currentTodayRecords.length > 0 && todayRecordsFromServer.length === 0) {
                        console.warn('⚠️ [실시간업데이트] 기존에 오늘 기록이 있었는데 서버에서 0개 반환! 업데이트 중단');
                        console.log(`현재 오늘 기록: ${currentTodayRecords.length}개, 서버 오늘 기록: ${todayRecordsFromServer.length}개`);
                        return; // 업데이트 중단
                    }
                    
                    // 데이터 변경 감지 (더 정확한 비교)
                    const recordsChanged = JSON.stringify(attendanceRecords) !== JSON.stringify(latestRecords);
                    const forceUpdate = !attendanceRecords || attendanceRecords.length === 0;
                    
                    if (recordsChanged || forceUpdate) {
                        console.log('🔄 관리자: 새로운 출퇴근 기록 감지! 상태 업데이트 중...');
                        console.log(`📊 기존 기록 수: ${attendanceRecords ? attendanceRecords.length : 0} → 새 기록 수: ${latestRecords.length}`);
                        
                        // 🔄 과거 데이터 보존을 위한 스마트 병합
                        const previousRecords = attendanceRecords || [];
                        
                        // 서버 데이터가 과거 데이터를 포함하는지 확인
                        const serverDateRange = latestRecords.length > 0 ? {
                            oldest: Math.min(...latestRecords.map(r => new Date(r.date).getTime())),
                            newest: Math.max(...latestRecords.map(r => new Date(r.date).getTime()))
                        } : null;
                        
                        if (serverDateRange && previousRecords.length > 0) {
                            // 서버 데이터보다 오래된 로컬 데이터 찾기
                            const oldLocalRecords = previousRecords.filter(record => {
                                const recordTime = new Date(record.date).getTime();
                                return recordTime < serverDateRange.oldest;
                            });
                            
                            if (oldLocalRecords.length > 0) {
                                console.log(`🔄 [데이터병합] 과거 데이터 ${oldLocalRecords.length}건 보존`);
                                // 과거 데이터 + 서버 데이터 병합
                                attendanceRecords = [...oldLocalRecords, ...latestRecords];
                            } else {
                                attendanceRecords = latestRecords;
                            }
                        } else {
                            attendanceRecords = latestRecords;
                        }
                        
                        // 🚨 긴급 검증: 데이터가 제대로 설정되었는지 확인
                        if (!attendanceRecords || attendanceRecords.length === 0) {
                            console.error('❌ [실시간업데이트] attendanceRecords가 비어있음! 이전 데이터로 롤백');
                            attendanceRecords = previousRecords || [];
                        } else {
                            console.log(`✅ [데이터병합] 최종 기록 수: ${attendanceRecords.length}건`);
                        }
                        
                        // 관리자 패널이 여전히 표시되어 있는지 다시 확인
                        if (adminPanel && adminPanel.style.display !== 'none') {
                            // 직원 데이터도 함께 업데이트 (통계 계산 전에 필요)
                            const latestEmployees = await apiClient.getEmployees();
                            if (latestEmployees && Array.isArray(latestEmployees)) {
                                console.log(`👥 [실시간업데이트] 직원 데이터 업데이트: ${latestEmployees.length}명`);
                                employees = migrateEmployeeData(latestEmployees);
                                displayEmployeeList();
                                updateEmployeeFilter();
                            } else {
                                console.warn('⚠️ [실시간업데이트] 직원 데이터가 유효하지 않습니다');
                            }
                            
                            // 핵심 UI만 빠르게 업데이트 (상태 변경 우선)
                            console.log('📊 [실시간업데이트] 통계 업데이트 시작...');
                            updateStats();
                            
                            console.log('📋 [실시간업데이트] 기록 표시 업데이트 시작...');
                            await displayRecords();
                            
                            // 🌙 자동 퇴근 처리 체크 (관리자 패널에서도)
                            await checkAutoCheckOutForAllEmployees();
                            
                            console.log('✅ 관리자 상태 업데이트 완료');
                            updateOnlineStatus('online', '온라인 - 실시간 동기화');
                        } else {
                            console.warn('⚠️ [실시간업데이트] 관리자 패널이 숨겨져 있어 업데이트를 건너뜁니다');
                            // 데이터는 업데이트했지만 UI는 건너뛴 경우 롤백
                            attendanceRecords = previousRecords;
                        }
                    } else {
                        // 변경이 없으면 상태만 업데이트
                        updateOnlineStatus('online', '온라인 - 대기 중');
                    }
                } else {
                    console.warn('⚠️ [실시간업데이트] 서버에서 유효하지 않은 데이터를 받았습니다:', latestRecords);
                }
            } catch (error) {
                console.error('❌ 관리자 실시간 데이터 업데이트 실패:', error);
                updateOnlineStatus('connecting', '연결 재시도 중...');
                
                // 오류 발생 시에도 관리자 패널 보호
                const adminPanel = document.getElementById('adminPanel');
                if (adminPanel && currentUserRole === 'admin') {
                    adminPanel.style.display = 'block';
                }
            }
        }
    }, 1000); // 1초마다 실시간 업데이트 (상태 변경 빠른 반영)
}

// 자동 새로고침 중지
function stopAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
        console.log('🔄 자동 새로고침 중지');
    }
}

// 마이페이지 자동 새로고침 시작 (폰-PC 동기화용)
let myPageRefreshInterval = null;

function startMyPageAutoRefresh() {
    // 기존 인터벌이 있으면 먼저 정리
    stopMyPageAutoRefresh();
    
    console.log('🔄 마이페이지 실시간 업데이트 시작 (1초 간격 - 상태 변경 빠른 반영)');
    myPageRefreshInterval = setInterval(async () => {
        if (currentUserRole === 'employee' && isOnlineMode && !myPagePanel.classList.contains('hidden')) {
            try {
                // 서버에서 최신 출퇴근 기록 가져오기
                const latestRecords = await apiClient.getAttendanceRecords();
                
                if (latestRecords) {
                    // API 데이터를 로컬 형식으로 변환
                    const convertedRecords = latestRecords.map(record => ({
                        employeeId: record.employee_id,
                        employeeName: record.employee_name,
                        date: record.record_date,
                        time: record.record_time,
                        status: record.status,
                        location: record.location_type || record.location,
                        coordinates: record.gps_coordinates,
                        timestamp: record.created_at || new Date().toISOString()
                    }));
                    
                    // 🔄 과거 데이터 보존을 위한 스마트 병합 (마이페이지용)
                    const previousRecords = attendanceRecords || [];
                    
                    // 서버 데이터가 과거 데이터를 포함하는지 확인
                    const serverDateRange = convertedRecords.length > 0 ? {
                        oldest: Math.min(...convertedRecords.map(r => new Date(r.date).getTime())),
                        newest: Math.max(...convertedRecords.map(r => new Date(r.date).getTime()))
                    } : null;

                    let finalRecords = convertedRecords;
                    if (serverDateRange && previousRecords.length > 0) {
                        // 서버 데이터보다 오래된 로컬 데이터 찾기
                        const oldLocalRecords = previousRecords.filter(record => {
                            const recordTime = new Date(record.date).getTime();
                            return recordTime < serverDateRange.oldest;
                        });

                        if (oldLocalRecords.length > 0) {
                            console.log(`🔄 [마이페이지병합] 과거 데이터 ${oldLocalRecords.length}건 보존`);
                            finalRecords = [...oldLocalRecords, ...convertedRecords];
                        }
                    }
                    
                    // 데이터가 변경되었는지 확인
                    const hasChanged = JSON.stringify(attendanceRecords) !== JSON.stringify(finalRecords);
                    
                    if (hasChanged) {
                        console.log('🔄 마이페이지: 새로운 출퇴근 기록 감지! 상태 업데이트 중...');
                        attendanceRecords = finalRecords;
                        
                        // 현재 상태만 빠르게 업데이트
                        updateTodayStatus();
                        updateWeeklyStats();
                        
                        
                        console.log('✅ 마이페이지 상태 업데이트 완료');
                    }
                }
            } catch (error) {
                console.warn('⚠️ 마이페이지 실시간 업데이트 실패:', error);
            }
        }
    }, 1000); // 1초마다 업데이트 (상태 변경 빠른 반영)
}

function stopMyPageAutoRefresh() {
    if (myPageRefreshInterval) {
        clearInterval(myPageRefreshInterval);
        myPageRefreshInterval = null;
        console.log('🔄 마이페이지 자동 새로고침 중지');
    }
}

// 🕐 시간표 실시간 업데이트 시작 (30분마다 현재 시간대 강조)
function startScheduleAutoRefresh() {
    if (scheduleRefreshInterval) {
        clearInterval(scheduleRefreshInterval);
    }
    
    console.log('🕐 시간표 실시간 업데이트 시작 (30분마다 현재 시간대 강조)');
    scheduleRefreshInterval = setInterval(async () => {
        if (currentUserRole === 'employee' && !myPagePanel.classList.contains('hidden')) {
            try {
                console.log('🕐 시간표 현재 시간대 업데이트 중...');
                await updateAttendanceSchedule();
                
                // 🌙 자동 퇴근 처리 체크 (24:00 이후)
                await checkAutoCheckOut();
            } catch (error) {
                console.warn('⚠️ 시간표 실시간 업데이트 실패:', error);
            }
        }
    }, 30000); // 30초마다 업데이트 (현재 시간대 강조용)
}

function stopScheduleAutoRefresh() {
    if (scheduleRefreshInterval) {
        clearInterval(scheduleRefreshInterval);
        scheduleRefreshInterval = null;
        console.log('🕐 시간표 실시간 업데이트 중지');
    }
}

// 🌙 자동 퇴근 처리 체크 (24:00 이후 출근만 있고 퇴근이 없는 경우)
async function checkAutoCheckOut() {
    if (!currentEmployee) return;
    console.log('🌙 [자동퇴근] 비활성화됨: 24시간 연속 근무 허용. 자동 분할을 수행하지 않습니다.');
    return;
}

// 🌙 모든 직원 자동 퇴근 처리 체크 (관리자용)
async function checkAutoCheckOutForAllEmployees() {
    if (!employees || employees.length === 0) return;
    console.log('🌙 [자동퇴근-전체] 비활성화됨: 24시간 연속 근무 허용. 자동 분할을 수행하지 않습니다.');
    return;
}

// 즉시 데이터 업데이트 트리거 (다른 기기에서 출퇴근 체크 시 호출)
async function triggerImmediateUpdate() {
    if (currentUserRole === 'admin' && isOnlineMode) {
        console.log('🚀 즉시 데이터 업데이트 트리거!');
        try {
            const [latestRecords, latestEmployees] = await Promise.all([
                apiClient.getAttendanceRecords(),
                apiClient.getEmployees()
            ]);
            
            if (latestRecords) {
                attendanceRecords = latestRecords;
                await displayRecords();
            }
            if (latestEmployees) {
                employees = migrateEmployeeData(latestEmployees);
                displayEmployeeList();
                updateEmployeeFilter();
            }
            
            updateStats();
            updateOnlineStatus('online', '온라인 - 즉시 업데이트됨');
            console.log('✅ 즉시 데이터 업데이트 완료');
        } catch (error) {
            console.error('❌ 즉시 데이터 업데이트 실패:', error);
        }
    }
}

// 새로고침 진행 중 플래그 (무한 재귀 방지)
let isRefreshing = false;

// 모든 데이터 새로고침 및 UI 업데이트
async function refreshAllData() {
    if (isRefreshing) {
        console.log('⚠️ 이미 새로고침 진행 중, 중복 호출 방지');
        return;
    }
    
    isRefreshing = true;
    console.log('🔄 모든 데이터 새로고침 시작...');
    
    try {
        if (isOnlineMode) {
            // 서버에서 최신 데이터 가져오기
            const [latestRecords, latestEmployees] = await Promise.all([
                apiClient.getAttendanceRecords(),
                apiClient.getEmployees()
            ]);
            
            if (latestRecords) {
                console.log('📊 최신 출퇴근 기록 가져옴:', latestRecords.length, '건');
                attendanceRecords = latestRecords;
            }
            
            if (latestEmployees) {
                console.log('👥 최신 직원 정보 가져옴:', latestEmployees.length, '명');
                employees = migrateEmployeeData(latestEmployees);
            }
        }
        
        // 모든 UI 컴포넌트 업데이트
        console.log('🖥️ UI 컴포넌트 업데이트 중...');
        
        // 직원 페이지 업데이트
        if (currentEmployee) {
            displayMyRecords();
        }
        
        // 통계 업데이트
        updateStats();
        
        // 관리자 페이지 업데이트
        if (currentUserRole === 'admin') {
            displayEmployeeList();
            updateEmployeeFilter();
            await displayRecords();
        }
        
        // 마이페이지 업데이트
        if (currentUserRole === 'employee' && myPagePanel && !myPagePanel.classList.contains('hidden')) {
            updateMyPageData();
        }
        
        console.log('✅ 모든 데이터 새로고침 완료');
        
    } catch (error) {
        console.error('❌ 데이터 새로고침 실패:', error);
        
        // 오프라인 모드에서는 로컬 데이터로 UI 업데이트
        if (currentEmployee) {
            displayMyRecords();
        }
        updateStats();
    } finally {
        isRefreshing = false;
    }
}

// 로컬 데이터 동기화 체크 및 제안
function checkAndSuggestSync() {
    const localRecords = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
    const serverRecordCount = attendanceRecords.length;
    
    if (localRecords.length > serverRecordCount) {
        const unsyncedCount = localRecords.length - serverRecordCount;
        console.log(`📊 동기화되지 않은 로컬 데이터 발견: ${unsyncedCount}건`);
        
        // 사용자에게 동기화 제안
        const shouldSync = confirm(
            `📱 모바일에서 ${unsyncedCount}건의 출퇴근 기록이 발견되었습니다.\n\n` +
            `지금 서버로 동기화하시겠습니까?\n\n` +
            `(이 작업은 모든 기기에서 데이터를 동일하게 만듭니다)`
        );
        
        if (shouldSync) {
            forceUploadLocalData();
        } else {
            showStatus(`${unsyncedCount}건의 모바일 데이터가 있습니다. '🔄 데이터 동기화' 버튼을 눌러 동기화하세요.`, 'info');
        }
    } else {
        console.log('✅ 모든 데이터가 동기화되어 있습니다.');
    }
}

// localStorage 데이터를 서버로 강제 동기화
async function forceUploadLocalData() {
    console.log('🔄 localStorage 데이터 서버 업로드 시작...');
    
    try {
        // localStorage에서 데이터 가져오기
        const localRecords = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
        const localEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
        
        console.log(`📊 로컬 데이터: 출퇴근 ${localRecords.length}건, 직원 ${localEmployees.length}명`);
        
        if (localRecords.length === 0) {
            console.log('ℹ️ 업로드할 로컬 데이터가 없습니다.');
            return;
        }
        
        // 서버에서 기존 데이터 가져와서 중복 체크
        const existingRecords = await apiClient.getAttendanceRecords();
        const existingKeys = new Set();
        
        if (existingRecords && Array.isArray(existingRecords)) {
            existingRecords.forEach(record => {
                const key = `${record.employee_id}_${record.record_date}_${record.record_time}_${record.status}`;
                existingKeys.add(key);
            });
        }
        
        // 서버에 각 기록 업로드 (중복 체크 포함)
        let uploadCount = 0;
        let skipCount = 0;
        
        for (const record of localRecords) {
            // 중복 체크
            const recordKey = `${record.employeeId}_${record.date}_${record.time}_${record.status}`;
            
            if (existingKeys.has(recordKey)) {
                console.log(`⏭️ 중복 건너뛰기: ${record.employeeName} - ${record.date} ${record.time} (${record.status})`);
                skipCount++;
                continue;
            }
            
            try {
                const apiRecord = {
                    employee_id: record.employeeId,
                    employee_name: record.employeeName,
                    date: record.date,
                    time: record.time,
                    status: record.status,
                    location_type: record.location,
                    gps_coordinates: record.coordinates,
                    working_hours: record.workingHours || '0시 0분'
                };
                
                await apiClient.addAttendanceRecord(apiRecord);
                uploadCount++;
                existingKeys.add(recordKey); // 업로드 성공 시 키 추가
                console.log(`✅ 업로드 성공: ${record.employeeName} - ${record.date} ${record.time} (${record.status})`);
            } catch (error) {
                console.error(`❌ 업로드 실패: ${record.employeeName} - ${record.date}`, error);
            }
        }
        
        if (uploadCount > 0 || skipCount > 0) {
            console.log(`🎉 동기화 완료: 업로드 ${uploadCount}건, 중복 건너뛰기 ${skipCount}건`);
            
            // 서버 데이터 재로드
            const serverRecords = await apiClient.getAttendanceRecords();
            if (serverRecords) {
                attendanceRecords = serverRecords;
                localStorage.setItem('attendanceRecords', JSON.stringify(serverRecords));
            }
            
            // UI 업데이트
            if (currentUserRole === 'admin') {
                await displayRecords();
                updateStats();
            } else {
                displayMyRecords();
            }
            
            showStatus(`${uploadCount}건의 데이터가 동기화되었습니다!`, 'success');
        }
        
    } catch (error) {
        console.error('❌ 데이터 업로드 실패:', error);
        showStatus('데이터 동기화에 실패했습니다.', 'error');
    }
}

// 직원 추가
async function addEmployee() {
    const id = employeeIdInput.value.trim();
    const name = employeeNameInput.value.trim();
    const dept = employeeDeptInput.value.trim();
    
    if (!id || !name || !dept) {
        showStatus('모든 필드를 입력해주세요.', 'error');
        return;
    }
    
    if (employees.find(emp => emp.id === id)) {
        showStatus('이미 존재하는 직원 ID입니다.', 'error');
        return;
    }
    
    const employee = { id, name, dept };
    
    console.log('🔧 직원 추가 시도:', employee);
    console.log('🔧 현재 모드:', isOnlineMode ? '온라인' : '오프라인');
    
    try {
        if (isOnlineMode) {
            console.log('🌐 API를 통해 직원 추가 중...');
            await apiClient.addEmployee(employee);
            employees.push({ id, name, dept });
            console.log('✅ API 직원 추가 성공');
        } else {
            console.log('💾 localStorage에 직원 추가 중...');
            employees.push({ id, name, dept });
            localStorage.setItem('employees', JSON.stringify(employees));
            console.log('✅ localStorage 직원 추가 성공');
        }
        
        employeeIdInput.value = '';
        employeeNameInput.value = '';
        employeeDeptInput.value = '';
        
        updateEmployeeFilter();
        displayEmployeeList();
        updateStats();
        showStatus('직원이 추가되었습니다.', 'success');
        
        console.log('📊 현재 직원 수:', employees.length);
        
    } catch (error) {
        console.error('❌ 직원 추가 실패:', error);
        showStatus('직원 추가에 실패했습니다: ' + error.message, 'error');
    }
}

// 직원 삭제
async function deleteEmployee(id) {
    // 삭제할 직원 정보 찾기
    const employee = employees.find(emp => emp.id === id);
    if (!employee) {
        showStatus('직원을 찾을 수 없습니다.', 'error');
        return;
    }
    
    // 해당 직원의 출퇴근 기록 수 확인
    const employeeRecords = attendanceRecords.filter(record => record.employeeId === id);
    const recordCount = employeeRecords.length;
    
    // 확인 메시지
    const confirmMessage = `정말로 '${employee.name}' 직원을 삭제하시겠습니까?\n\n` +
        `⚠️ 이 작업은 다음을 모두 삭제합니다:\n` +
        `• 직원 정보: ${employee.name} (${employee.id})\n` +
        `• 출퇴근 기록: ${recordCount}건\n\n` +
        `❌ 이 작업은 되돌릴 수 없습니다!`;
    
    if (confirm(confirmMessage)) {
        try {
            console.log(`🗑️ 직원 삭제 시작: ${employee.name} (${id})`);
            
            if (isOnlineMode) {
                console.log('🌐 서버에서 직원 삭제 중...');
                const response = await apiClient.deleteEmployee(id);
                console.log('✅ 서버 삭제 성공:', response);
                
                // 서버 응답에서 삭제된 정보 표시
                if (response && response.data) {
                    const { deleted_employee, deleted_records, employee_name } = response.data;
                    showStatus(`${employee_name} 직원과 출퇴근 기록 ${deleted_records}건이 완전히 삭제되었습니다.`, 'success');
                } else if (response && response.message) {
                    showStatus(response.message, 'success');
                } else {
                    showStatus(`${employee.name} 직원이 서버에서 삭제되었습니다.`, 'success');
                }
            } else {
                console.log('💾 오프라인 모드에서 로컬 삭제 중...');
                showStatus(`${employee.name} 직원과 출퇴근 기록 ${recordCount}건이 로컬에서 삭제되었습니다.`, 'success');
            }
            
            // 로컬 데이터에서 직원 제거
            employees = employees.filter(emp => emp.id !== id);
            localStorage.setItem('employees', JSON.stringify(employees));
            
            // 해당 직원의 출퇴근 기록도 삭제
            attendanceRecords = attendanceRecords.filter(record => record.employeeId !== id);
            localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
            
            console.log(`✅ 로컬 데이터 정리 완료: 직원 1명, 기록 ${recordCount}건 삭제`);
            
            // UI 업데이트
            updateEmployeeFilter();
            displayEmployeeList();
            displayRecords();
            updateStats();
            
            // 관리자 화면 실시간 업데이트
            if (currentUserRole === 'admin') {
                console.log('🔄 관리자 화면 실시간 업데이트');
                await triggerImmediateUpdate();
            }
            
        } catch (error) {
            console.error('❌ 직원 삭제 실패:', error);
            showStatus(`직원 삭제에 실패했습니다: ${error.message}`, 'error');
        }
    }
}

// 직원 목록 표시
function displayEmployeeList() {
    employeeList.innerHTML = '';
    
    employees.forEach(employee => {
        const card = document.createElement('div');
        card.className = 'employee-card';
        card.innerHTML = `
            <div class="employee-header">
                <h4>${employee.name}</h4>
                <button onclick="deleteEmployee('${employee.id}')" class="delete-btn" title="직원과 모든 출퇴근 기록을 삭제합니다">✕</button>
            </div>
            <p>ID: ${employee.id}</p>
            <p>부서: ${employee.dept || employee.department || '부서 미지정'}</p>
        `;
        employeeList.appendChild(card);
    });
}

// 직원 확인
async function verifyEmployee() {
    const id = empIdInput.value.trim();
    const name = empNameInput.value.trim();
    
    if (!id || !name) {
        showStatus('직원 ID와 이름을 모두 입력해주세요.', 'error');
        return;
    }
    
    // 데이터가 로드되지 않았다면 다시 로드 시도
    if (employees.length === 0) {
        showStatus('직원 데이터를 불러오는 중...', 'info');
        try {
            if (isOnlineMode) {
                const employeesData = await apiClient.getEmployees();
                employees = migrateEmployeeData(employeesData || []);
            } else {
                const localEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
                employees = migrateEmployeeData(localEmployees);
            }
        } catch (error) {
            console.error('직원 데이터 로드 실패:', error);
            const localEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
            employees = migrateEmployeeData(localEmployees);
        }
    }
    
    const employee = employees.find(emp => emp.id === id && emp.name === name);
    if (!employee) {
        showStatus('존재하지 않는 직원 정보입니다. 관리자에게 문의하세요.', 'error');
        return;
    }
    
    currentEmployee = employee;
    attendanceSection.classList.remove('hidden');
    
    employeeInfo.innerHTML = `
        <h4>✅ 직원 확인 완료</h4>
        <p><strong>이름:</strong> ${employee.name}</p>
        <p><strong>ID:</strong> ${employee.id}</p>
        <p><strong>부서:</strong> ${employee.dept || employee.department || '부서 미지정'}</p>
        <div class="employee-actions">
            <button id="goToMyPage" class="mypage-btn">📊 마이페이지로 이동</button>
        </div>
    `;
    
    // 마이페이지 버튼 이벤트 추가
    const goToMyPageBtn = document.getElementById('goToMyPage');
    if (goToMyPageBtn) {
        goToMyPageBtn.addEventListener('click', async () => {
            await showMyPage();
            showStatus(`${employee.name}님, 마이페이지에 오신 것을 환영합니다!`, 'success');
        });
    }
    
    showStatus('직원 정보가 확인되었습니다.', 'success');
    displayMyRecords();
}

// 출퇴근 체크
async function checkAttendance(type) {
    if (!currentEmployee) {
        showStatus('먼저 직원 정보를 확인해주세요.', 'error');
        return;
    }
    
    if (!currentLocation) {
        showStatus('위치 정보를 가져오는 중입니다. 잠시 후 다시 시도해주세요.', 'error');
        return;
    }
    
    // 현재 출퇴근 상태 확인
    const today = getLocalDateStr();
    const todayRecords = attendanceRecords.filter(record => 
        record.employeeId === currentEmployee.id && 
        record.date === today &&
        (record.status === '출근' || record.status === '퇴근')
    );
    
    // 시간순으로 정렬
    todayRecords.sort((a, b) => a.time.localeCompare(b.time));
    
    // 현재 상태 판별 (마지막 기록 기준)
    const lastRecord = todayRecords[todayRecords.length - 1];
    const isCurrentlyWorking = lastRecord && lastRecord.status === '출근';
    
    // 출퇴근 상태 검증
    if (type === '출근' && isCurrentlyWorking) {
        showStatus('이미 출근한 상태입니다.', 'warning');
        return;
    }
    
    if (type === '퇴근' && !isCurrentlyWorking) {
        showStatus('출근을 먼저 해주세요.', 'warning');
        return;
    }
    
    const distance = calculateDistance(
        currentLocation.lat, currentLocation.lng,
        schoolLocation.lat, schoolLocation.lng
    );
    
    const isInside = distance <= schoolLocation.radius;
    // 퇴근은 위치와 무관하게 허용, 출근만 위치 제한
    const status = (type === '퇴근') ? '퇴근' : (isInside ? type : '결석');
    const location = isInside ? '교내' : '교외';
    
    const now = new Date();
    const currentDate = getLocalDateStr(now);
    const currentTime = now.toTimeString().split(' ')[0]; // HH:MM:SS 형식
    
    // 중복 체크: 같은 직원의 같은 날짜/시간/상태 기록이 이미 있는지 확인
    const isDuplicate = attendanceRecords.some(record => 
        record.employeeId === currentEmployee.id &&
        record.date === currentDate &&
        record.time === currentTime &&
        record.status === status
    );
    
    if (isDuplicate) {
        console.log('⚠️ 중복 기록 감지, 저장하지 않음:', {
            employeeId: currentEmployee.id,
            date: currentDate,
            time: currentTime,
            status: status
        });
        showStatus('이미 동일한 시간에 같은 상태로 기록되어 있습니다.', 'warning');
        return;
    }
    
    // 누적 근무시간 계산
    const workingHours = calculateWorkingHours(currentEmployee.id, type);
    
    const record = {
        employeeId: currentEmployee.id,
        employeeName: currentEmployee.name,
        date: currentDate,
        time: currentTime,
        status,
        location,
        coordinates: `${currentLocation.lat.toFixed(6)}, ${currentLocation.lng.toFixed(6)}`,
        workingHours
    };
    
    console.log('🔧 출퇴근 기록 저장 시도:', record);
    console.log('🔧 현재 모드:', isOnlineMode ? '온라인' : '오프라인');
    
    try {
        if (isOnlineMode) {
            const apiRecord = {
                employee_id: record.employeeId,
                employee_name: record.employeeName,
                date: record.date,
                time: record.time,
                status: record.status,
                location_type: record.location,
                gps_coordinates: record.coordinates,
                working_hours: record.workingHours,
                coordinates: currentLocation ? {
                    lat: currentLocation.lat,
                    lng: currentLocation.lng
                } : null,
                school_coordinates: {
                    lat: schoolLocation.lat,
                    lng: schoolLocation.lng
                }
            };
            
            console.log('🌐 API를 통해 출퇴근 기록 저장 중...', apiRecord);
            await apiClient.addAttendanceRecord(apiRecord);
            console.log('✅ API 출퇴근 기록 저장 성공');
            
            // API 성공 시에만 로컬 배열에 추가
            attendanceRecords.push(record);
            
        } else {
            console.log('💾 localStorage에 출퇴근 기록 저장 중...');
            attendanceRecords.push(record);
            localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
            console.log('✅ localStorage 출퇴근 기록 저장 성공');
        }
        
    } catch (error) {
        console.error('❌ 출퇴근 기록 저장 실패:', error);
        
        // API 실패 시 오프라인 모드로 전환하고 localStorage에 저장
        attendanceRecords.push(record);
        localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
        
        showStatus('서버 연결 실패로 오프라인 모드로 전환되었습니다. 기록은 로컬에 저장됩니다.', 'warning');
        console.log('⚠️ 오프라인 모드로 전환, 로컬 저장 완료');
    }
    
    if (isInside) {
        showStatus(`${currentEmployee.name}님 ${type} 처리되었습니다. (거리: ${Math.round(distance)}m)`, 'success');
    } else {
        showStatus(`교외 위치로 인해 결석 처리되었습니다. (거리: ${Math.round(distance)}m)`, 'error');
    }
    
    // 출퇴근 기록 후 즉시 최신 데이터 가져와서 UI 업데이트
    console.log('🔄 출퇴근 기록 후 UI 업데이트 시작...');
    
    // 직원 모드에서는 관리자 화면 업데이트를 하지 않음
    if (currentUserRole === 'employee') {
        console.log('👤 직원 모드: 개인 데이터만 업데이트');
        // 개인 기록만 업데이트
        displayMyRecords();
        // 마이페이지 오늘 현황 즉시 반영
        updateTodayStatus();
    } else if (currentUserRole === 'admin') {
        console.log('🚀 관리자 모드: 전체 데이터 업데이트');
        await refreshAllData();
        await triggerImmediateUpdate();
    }
}

// 누적 근무시간 계산
function calculateWorkingHours(employeeId, currentType) {
    const today = new Date().toISOString().split('T')[0];
    // 오늘자 해당 직원 기록 수집 후 시간순 정렬
    const todayRecords = attendanceRecords
        .filter(record => record.employeeId === employeeId && record.date === today)
        .sort((a, b) => a.time.localeCompare(b.time));
    
    let totalMinutes = 0;
    let openCheckIn = null;
    
    // 상태 머신으로 모든 출근-퇴근 구간 합산
    for (const record of todayRecords) {
        if (record.status === '출근') {
            openCheckIn = { date: record.date, time: convertTo24Hour(record.time) };
        } else if (record.status === '퇴근' && openCheckIn) {
            try {
                const checkInTime = new Date(`${openCheckIn.date}T${openCheckIn.time}`);
                const checkOutTime = new Date(`${record.date}T${convertTo24Hour(record.time)}`);
                if (!isNaN(checkInTime.getTime()) && !isNaN(checkOutTime.getTime())) {
                    const minutes = (checkOutTime - checkInTime) / (1000 * 60);
                    totalMinutes += Math.max(0, minutes);
                }
            } catch (error) {
                console.error('날짜 파싱 오류:', error);
            } finally {
                openCheckIn = null; // 쌍을 소모
            }
        }
    }
    
    // 현재 동작이 퇴근이면, 아직 닫히지 않은 마지막 출근부터 지금까지 합산
    if (currentType === '퇴근' && openCheckIn) {
        try {
            const checkInTime = new Date(`${openCheckIn.date}T${openCheckIn.time}`);
            const now = new Date();
            if (!isNaN(checkInTime.getTime())) {
                const minutes = (now - checkInTime) / (1000 * 60);
                totalMinutes += Math.max(0, minutes);
            }
        } catch (error) {
            console.error('현재 시간 계산 오류:', error);
        }
    }
    
    return formatWorkingTime(totalMinutes);
}

// 시간 형식 변환 함수 (12시간 -> 24시간)
function convertTo24Hour(timeStr) {
    // 이미 24시간 형식이면 그대로 반환
    if (timeStr.includes(':') && !timeStr.includes('오전') && !timeStr.includes('오후')) {
        return timeStr;
    }
    
    // 한국어 시간 형식 처리 (예: "오후 2:30:45")
    if (timeStr.includes('오전') || timeStr.includes('오후')) {
        const isPM = timeStr.includes('오후');
        const timeOnly = timeStr.replace(/오전|오후/g, '').trim();
        const [hours, minutes, seconds] = timeOnly.split(':');
        
        let hour24 = parseInt(hours);
        if (isPM && hour24 !== 12) {
            hour24 += 12;
        } else if (!isPM && hour24 === 12) {
            hour24 = 0;
        }
        
        return `${hour24.toString().padStart(2, '0')}:${minutes}:${seconds || '00'}`;
    }
    
    return timeStr;
}

// 근무시간을 시분 형식으로 변환
function formatWorkingTime(totalMinutes) {
    // NaN 체크 및 기본값 설정
    if (isNaN(totalMinutes) || totalMinutes < 0) {
        return '0시 0분';
    }
    
    const hours = Math.floor(totalMinutes / 60);
    const minutes = Math.floor(totalMinutes % 60);
    
    // NaN 체크
    if (isNaN(hours) || isNaN(minutes)) {
        return '0시 0분';
    }
    
    // 항상 "시 분" 형식으로 표시
    return `${hours}시 ${minutes}분`;
}

// 나의 출퇴근 기록 표시
function displayMyRecords() {
    if (!currentEmployee) {
        myRecords.innerHTML = '<p>직원 정보를 먼저 확인해주세요.</p>';
        return;
    }
    
    const records = attendanceRecords
        .filter(record => record.employeeId === currentEmployee.id)
        .sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time))
        .slice(0, 10);
    
    if (records.length === 0) {
        myRecords.innerHTML = '<p>출퇴근 기록이 없습니다.</p>';
        return;
    }
    
    let html = '<h4>최근 출퇴근 기록</h4><div class="record-list">';
    
    records.forEach(record => {
        const statusColor = getStatusColor(record.status);
        html += `
            <div class="record-item" style="border-left: 4px solid ${statusColor}; margin-bottom: 10px; padding: 10px; background: #f8f9fa; border-radius: 8px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong style="color: ${statusColor};">${record.status}</strong>
                        <span style="margin-left: 10px;">${record.date} ${record.time}</span>
                    </div>
                    <div style="text-align: right; font-size: 12px; color: #666;">
                        <div>${record.location}</div>
                        <div>근무시간: ${record.workingHours || '0시 0분'}</div>
                    </div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    myRecords.innerHTML = html;
}

// 사용자 위치 가져오기 (모바일 최적화)
function getUserLocation() {
    if (currentLocationDiv) {
        currentLocationDiv.innerHTML = '<p>위치 정보를 가져오는 중...</p>';
    }
    
    requestLocationPermission()
        .then(position => {
            currentLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };
            
            const distance = calculateDistance(
                currentLocation.lat, currentLocation.lng,
                schoolLocation.lat, schoolLocation.lng
            );
            
            const isInside = distance <= schoolLocation.radius;
            const status = isInside ? '교내' : '교외';
            const statusColor = isInside ? '#48bb78' : '#f56565';
            
            if (currentLocationDiv) {
                currentLocationDiv.innerHTML = `
                    <h4>📍 현재 위치 정보</h4>
                    <p>위도: ${currentLocation.lat.toFixed(6)}</p>
                    <p>경도: ${currentLocation.lng.toFixed(6)}</p>
                    <p>학교와의 거리: ${Math.round(distance)}m</p>
                    <p style="color: ${statusColor}; font-weight: bold;">상태: ${status} (${isInside ? '출퇴근 가능' : '출퇴근 불가'})</p>
                `;
            }
            
            showStatus('위치 정보를 성공적으로 가져왔습니다.', 'success');
        })
        .catch(error => {
            if (currentLocationDiv) {
                currentLocationDiv.innerHTML = `
                    <div style="color: #f56565; text-align: center; padding: 20px;">
                        <h4>위치 정보를 가져올 수 없습니다</h4>
                        <p>모바일에서는 브라우저 설정에서 위치 권한을 허용해주세요.</p>
                        <button onclick="getUserLocation()" style="margin-top: 10px; padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px;">다시 시도</button>
                    </div>
                `;
            }
        });
}

// 거리 계산 (Haversine formula)
function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// 학교 위치 로드
function loadSchoolLocation() {
    schoolLatInput.value = schoolLocation.lat;
    schoolLngInput.value = schoolLocation.lng;
    allowedRadiusInput.value = schoolLocation.radius;
    
    locationStatus.innerHTML = `
        <div style="background: rgba(72, 187, 120, 0.1); padding: 15px; border-radius: 10px; border-left: 4px solid #48bb78;">
            <h4>📍 현재 설정된 학교 위치</h4>
            <p>위도: ${schoolLocation.lat}, 경도: ${schoolLocation.lng}</p>
            <p>허용 반경: ${schoolLocation.radius}m</p>
        </div>
    `;
}

// 학교 위치 저장
async function saveSchoolLocation() {
    const lat = parseFloat(schoolLatInput.value);
    const lng = parseFloat(schoolLngInput.value);
    const radius = parseInt(allowedRadiusInput.value);
    
    if (!lat || !lng || !radius) {
        showStatus('모든 위치 정보를 입력해주세요.', 'error');
        return;
    }
    
    if (radius < 50 || radius > 2000) {
        showStatus('허용 반경은 50m~2000m 사이여야 합니다.', 'error');
        return;
    }
    
    const locationData = {
        latitude: lat,
        longitude: lng,
        allowed_radius: radius
    };
    
    try {
        if (isOnlineMode) {
            await apiClient.setSchoolLocation(locationData);
        } else {
            localStorage.setItem('schoolLocation', JSON.stringify({ lat, lng, radius }));
        }
        
        schoolLocation = { lat, lng, radius };
        loadSchoolLocation();
        showStatus('학교 위치가 저장되었습니다.', 'success');
        
    } catch (error) {
        showStatus('학교 위치 저장에 실패했습니다: ' + error.message, 'error');
    }
}

// 현재 위치 가져오기 (모바일 최적화)
function getCurrentLocation() {
    showStatus('현재 위치를 가져오는 중...', 'info');
    
    requestLocationPermission()
        .then(position => {
            schoolLatInput.value = position.coords.latitude.toFixed(6);
            schoolLngInput.value = position.coords.longitude.toFixed(6);
            showStatus('현재 위치를 가져왔습니다.', 'success');
        })
        .catch(error => {
            // 오류 메시지는 requestLocationPermission에서 처리됨
        });
}

// 직원 필터 업데이트 (선택된 값 보존)
function updateEmployeeFilter() {
    // 현재 선택된 값들을 저장
    const currentFilterValue = filterEmployee ? filterEmployee.value : '';
    const currentScheduleValue = scheduleEmployeeSelect ? scheduleEmployeeSelect.value : '';
    
    // 기록 필터용 드롭다운 업데이트
    if (filterEmployee) {
        filterEmployee.innerHTML = '<option value="">전체 직원</option>';
        employees.forEach(employee => {
            const option = document.createElement('option');
            option.value = employee.id;
            option.textContent = `${employee.name} (${employee.id})`;
            filterEmployee.appendChild(option);
        });
        
        // 이전 선택값 복원
        if (currentFilterValue) {
            filterEmployee.value = currentFilterValue;
        }
    }
    
    // 시간표용 드롭다운 업데이트 (선택값 보존)
    if (scheduleEmployeeSelect) {
        scheduleEmployeeSelect.innerHTML = '<option value="">직원을 선택하세요</option>';
        employees.forEach(employee => {
            const option = document.createElement('option');
            option.value = employee.id;
            const dept = employee.dept || employee.department || '부서 미지정';
            option.textContent = `${employee.name} (${employee.id}) - ${dept}`;
            scheduleEmployeeSelect.appendChild(option);
        });
        
        // 이전 선택값 복원 (가장 중요!)
        if (currentScheduleValue) {
            scheduleEmployeeSelect.value = currentScheduleValue;
            
            // 선택된 직원 이름 표시 (시각적 피드백)
            const selectedEmployee = employees.find(emp => emp.id === currentScheduleValue);
            if (selectedEmployee) {
                console.log(`✅ 시간표 직원 선택 유지: ${selectedEmployee.name} (${currentScheduleValue})`);
                
                // 선택된 상태를 시각적으로 강조
                scheduleEmployeeSelect.style.backgroundColor = '#e8f5e8';
                scheduleEmployeeSelect.style.borderColor = '#28a745';
                
                // 3초 후 원래 스타일로 복원
                setTimeout(() => {
                    scheduleEmployeeSelect.style.backgroundColor = '';
                    scheduleEmployeeSelect.style.borderColor = '';
                }, 3000);
            }
        } else {
            // 선택이 없을 때는 기본 스타일
            scheduleEmployeeSelect.style.backgroundColor = '';
            scheduleEmployeeSelect.style.borderColor = '';
        }
    }
}

// 출퇴근 기록 표시 (접기/펼치기 기능 포함)
let isRecordsExpanded = false; // 기록 펼침 상태
const RECORDS_DISPLAY_LIMIT = 5; // 기본 표시 개수

async function displayRecords() {
    // 온라인 모드일 때 서버에서 최신 데이터 가져오기
    if (isOnlineMode) {
        try {
            console.log('🔄 서버에서 최신 출퇴근 기록 가져오는 중...');
            const latestRecords = await apiClient.getAttendanceRecords();
            if (latestRecords && Array.isArray(latestRecords)) {
                // 서버 데이터를 로컬 형식으로 변환
                attendanceRecords = latestRecords.map(record => ({
                    employeeId: record.employee_id,
                    employeeName: record.employee_name,
                    date: record.record_date,
                    time: record.record_time,
                    status: record.status,
                    location: record.location_type,
                    coordinates: record.gps_coordinates,
                    workingHours: record.working_hours || '0시 0분'
                }));
                console.log('✅ 최신 출퇴근 기록 로드 완료:', attendanceRecords.length + '개');
            }
        } catch (error) {
            console.error('❌ 서버에서 출퇴근 기록 로드 실패:', error);
        }
    }
    
    const records = getFilteredRecords();
    
    if (records.length === 0) {
        recordsTable.innerHTML = '<p>기록이 없습니다.</p>';
        return;
    }
    
    // 표시할 기록 개수 결정
    const displayCount = isRecordsExpanded ? records.length : Math.min(RECORDS_DISPLAY_LIMIT, records.length);
    const displayRecords = records.slice(0, displayCount);
    
    let html = `
        <div class="records-container">
            <div class="records-header">
                <span class="records-count">총 ${records.length}개 기록 중 ${displayCount}개 표시</span>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>이름</th>
                        <th>직원ID</th>
                        <th>날짜</th>
                        <th>시간</th>
                        <th>상태</th>
                        <th>위치</th>
                        <th>누적근무시간</th>
                        <th>GPS좌표</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    displayRecords.forEach((record, index) => {
        const rowClass = index >= RECORDS_DISPLAY_LIMIT ? 'expandable-row' : '';
        html += `
            <tr class="${rowClass}">
                <td>${record.employeeName}</td>
                <td>${record.employeeId}</td>
                <td>${record.date}</td>
                <td>${record.time}</td>
                <td style="color: ${getStatusColor(record.status)}">${record.status}</td>
                <td>${record.location}</td>
                <td>${record.workingHours || '0시 0분'}</td>
                <td>${record.coordinates || 'N/A'}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    
    // 더 보기/접기 버튼 추가
    if (records.length > RECORDS_DISPLAY_LIMIT) {
        const remainingCount = records.length - RECORDS_DISPLAY_LIMIT;
        html += `
            <div class="records-toggle">
                <button id="toggleRecordsBtn" class="toggle-records-btn">
                    ${isRecordsExpanded ? 
                        `📁 접기 (${remainingCount}개 숨기기)` : 
                        `📂 더 보기 (+${remainingCount}개)`
                    }
                </button>
            </div>
        `;
    }
    
    html += '</div>';
    recordsTable.innerHTML = html;
    
    // 더 보기/접기 버튼 이벤트 리스너 추가
    const toggleBtn = document.getElementById('toggleRecordsBtn');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', toggleRecordsDisplay);
    }
}

// 기록 펼치기/접기 토글
function toggleRecordsDisplay() {
    isRecordsExpanded = !isRecordsExpanded;
    displayRecords();
}

// 필터링된 기록 가져오기
function getFilteredRecords() {
    let filtered = [...attendanceRecords];
    
    if (filterDate.value) {
        filtered = filtered.filter(record => record.date === filterDate.value);
    }
    
    if (filterEmployee.value) {
        filtered = filtered.filter(record => record.employeeId === filterEmployee.value);
    }
    
    if (filterStatus.value) {
        filtered = filtered.filter(record => record.status === filterStatus.value);
    }
    
    // 최신순 정렬 (현재가 위, 과거가 아래)
    return filtered.sort((a, b) => {
        const dateTimeA = new Date(a.date + 'T' + convertTo24Hour(a.time));
        const dateTimeB = new Date(b.date + 'T' + convertTo24Hour(b.time));
        return dateTimeB - dateTimeA; // 내림차순 (최신이 먼저)
    });
}

// 기록 필터링
function filterRecords() {
    displayRecords();
}

// CSV 내보내기
function exportToCSV() {
    const records = getFilteredRecords();
    
    if (records.length === 0) {
        showStatus('내보낼 데이터가 없습니다.', 'error');
        return;
    }
    
    const headers = ['이름', '직원ID', '날짜', '시간', '상태', '위치', '누적근무시간', 'GPS좌표'];
    const csvContent = [
        headers.join(','),
        ...records.map(record => [
            record.employeeName,
            record.employeeId,
            record.date,
            record.time,
            record.status,
            record.location,
            record.workingHours || '0시 0분',
            record.coordinates || ''
        ].join(','))
    ].join('\n');
    
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `출퇴근기록_${getLocalDateStr()}.csv`;
    link.click();
    
    showStatus('CSV 파일이 다운로드되었습니다.', 'success');
}

// 통계 업데이트
function updateStats() {
    try {
        // 현재 날짜 계산 (로컬 기준)
        const today = getLocalDateStr();
        
        // 데이터 상태 디버깅
        console.log(`🔍 [updateStats] 데이터 상태 체크:`);
        console.log(`- attendanceRecords 길이: ${attendanceRecords ? attendanceRecords.length : 'undefined'}`);
        console.log(`- employees 길이: ${employees ? employees.length : 'undefined'}`);
        console.log(`- 오늘 날짜: ${today}`);
        console.log(`- 현재 시간 객체:`, new Date());
        console.log(`- 시스템 현재 시간:`, new Date().toLocaleString('ko-KR'));
        
        // 🔒 데이터 마이그레이션 후 안전성 강화
        if (!attendanceRecords || !Array.isArray(attendanceRecords)) {
            console.warn('⚠️ [updateStats] attendanceRecords가 유효하지 않음 - 강제 데이터 재로드');
            
            // 즉시 API에서 데이터 다시 가져오기
            if (isOnlineMode && typeof apiClient !== 'undefined') {
                apiClient.getAttendanceRecords().then(records => {
                    if (records && Array.isArray(records)) {
                        console.log('✅ [updateStats] attendanceRecords 강제 재로드 성공:', records.length, '개');
                        attendanceRecords = records;
                        updateStats(); // 재귀 호출로 다시 시도
                    }
                }).catch(err => {
                    console.error('❌ [updateStats] attendanceRecords 재로드 실패:', err);
                });
            }
            return;
        }
        
        if (!employees || !Array.isArray(employees)) {
            console.warn('⚠️ [updateStats] employees가 유효하지 않음 - 강제 데이터 재로드');
            
            // 즉시 API에서 데이터 다시 가져오기
            if (isOnlineMode && typeof apiClient !== 'undefined') {
                apiClient.getEmployees().then(emps => {
                    if (emps && Array.isArray(emps)) {
                        console.log('✅ [updateStats] employees 강제 재로드 성공:', emps.length, '명');
                        employees = migrateEmployeeData(emps);
                        updateStats(); // 재귀 호출로 다시 시도
                    }
                }).catch(err => {
                    console.error('❌ [updateStats] employees 재로드 실패:', err);
                });
            }
            return;
        }
        
        // 실제 데이터베이스의 날짜들 확인
        if (attendanceRecords && attendanceRecords.length > 0) {
            const uniqueDates = [...new Set(attendanceRecords.map(record => record.date))].sort();
            console.log(`📅 데이터베이스의 날짜들:`, uniqueDates);
            console.log(`📊 각 날짜별 기록 수:`, uniqueDates.map(date => 
                `${date}: ${attendanceRecords.filter(r => r.date === date).length}개`
            ));
        }
        
        // 데이터가 없으면 경고하고 0으로 설정
        if (!attendanceRecords || !Array.isArray(attendanceRecords)) {
            console.warn('⚠️ attendanceRecords가 없거나 배열이 아닙니다. 0으로 설정합니다.');
            attendanceRecords = [];
        }
        
        if (!employees || !Array.isArray(employees)) {
            console.warn('⚠️ employees가 없거나 배열이 아닙니다. 0으로 설정합니다.');
            employees = [];
        }
        
        const todayRecords = attendanceRecords.filter(record => record.date === today);
        console.log(`📅 오늘 기록 수: ${todayRecords.length}`);
        
        // 🔍 상세 디버깅: 날짜 비교 문제 확인
        console.log(`🔍 [updateStats] 날짜 비교 디버깅:`);
        console.log(`- 찾는 날짜 (today): "${today}"`);
        console.log(`- attendanceRecords 총 개수: ${attendanceRecords.length}`);
        
        if (attendanceRecords.length > 0) {
            const uniqueDates = [...new Set(attendanceRecords.map(record => record.date))].sort();
            console.log(`- 데이터베이스의 모든 날짜:`, uniqueDates);
            
            // 각 날짜별 기록 수 확인
            uniqueDates.forEach(date => {
                const count = attendanceRecords.filter(r => r.date === date).length;
                const isToday = date === today;
                console.log(`  ${isToday ? '👉' : '  '} ${date}: ${count}개 ${isToday ? '(오늘)' : ''}`);
            });
            
            // 오늘 기록이 없다면 가장 최근 날짜 확인
            if (todayRecords.length === 0) {
                const latestDate = uniqueDates[uniqueDates.length - 1];
                console.log(`⚠️ 오늘 기록이 없음. 가장 최근 날짜: ${latestDate}`);
                
                // 최근 기록들 확인
                const latestRecords = attendanceRecords.filter(record => record.date === latestDate);
                console.log(`📋 최근 날짜(${latestDate})의 기록들:`, latestRecords);
            }
        }
        
        const todayAttendance = todayRecords.filter(record => record.status === '출근').length;
        const todayAbsent = todayRecords.filter(record => record.status === '결석').length;
        
        console.log(`📊 출근 기록: ${todayAttendance}개, 결석 기록: ${todayAbsent}개`);
        
        // 현재 재실 인원 계산: 출근했지만 아직 퇴근하지 않은 직원 수
        let currentlyPresent = 0;
        
        if (employees.length > 0) {
            currentlyPresent = employees.filter(employee => {
                const empRecords = todayRecords
                    .filter(record => record.employeeId === employee.id)
                    .sort((a, b) => {
                        // 시간순으로 정렬 (최신 기록이 마지막에 오도록)
                        const timeA = a.time || '00:00:00';
                        const timeB = b.time || '00:00:00';
                        return timeA.localeCompare(timeB);
                    });
                
                if (empRecords.length === 0) return false;
                
                const lastRecord = empRecords[empRecords.length - 1];
                const isPresent = lastRecord.status === '출근';
                
                if (isPresent) {
                    console.log(`👤 ${employee.name} (${employee.id}): 재실 중 (마지막 기록: ${lastRecord.time} ${lastRecord.status})`);
                }
                
                return isPresent;
            }).length;
        }
        
        console.log(`🏢 현재 재실 인원: ${currentlyPresent}명`);
        
        // 🙏 정합성 보정: 오늘 기록은 존재하나 통계가 모두 0이고, 열린 출근 세션이 있으면 일괄 퇴근 처리
        if (todayRecords.length > 0 && todayAttendance === 0 && todayAbsent === 0 && currentlyPresent === 0) {
            const openList = findOpenCheckInsToday();
            if (openList.length > 0) {
                console.warn(`⚠️ 정합성 불일치 감지: 오늘 기록 ${todayRecords.length}개 있으나 통계가 0. 열린 출근 ${openList.length}건 강제 퇴근 처리 시도`);
                forceCheckoutAllOpenToday('관리자 패널-직원 패널 불일치 자동 보정').then(count => {
                    if (count > 0) {
                        console.log(`✅ 강제 퇴근 ${count}건 완료. 통계 재계산.`);
                        updateStats();
                    }
                });
            }
        }

        // 🔧 강화된 DOM 업데이트 (요소가 존재할 때만 업데이트)
        console.log(`🔧 [updateStats] DOM 업데이트 시작...`);
        
        // 🚨 DOM 요소 강력 검색 (여러 방법으로 시도)
        let todayAttendanceEl = document.getElementById('todayAttendance');
        let todayAbsentEl = document.getElementById('todayAbsent');
        let currentlyPresentEl = document.getElementById('currentlyPresent');
        
        // 첫 번째 시도 실패 시 querySelector로 재시도
        if (!todayAttendanceEl) {
            todayAttendanceEl = document.querySelector('#todayAttendance');
            console.warn('⚠️ getElementById 실패, querySelector로 todayAttendance 재검색');
        }
        if (!todayAbsentEl) {
            todayAbsentEl = document.querySelector('#todayAbsent');
            console.warn('⚠️ getElementById 실패, querySelector로 todayAbsent 재검색');
        }
        if (!currentlyPresentEl) {
            currentlyPresentEl = document.querySelector('#currentlyPresent');
            console.warn('⚠️ getElementById 실패, querySelector로 currentlyPresent 재검색');
        }
        
        // 관리자 패널 내부에서 검색 시도
        const adminPanelEl = document.getElementById('adminPanel');
        if (adminPanelEl && (!todayAttendanceEl || !todayAbsentEl || !currentlyPresentEl)) {
            console.log('🔍 관리자 패널 내부에서 요소 재검색...');
            
            if (!todayAttendanceEl) {
                todayAttendanceEl = adminPanelEl.querySelector('#todayAttendance');
            }
            if (!todayAbsentEl) {
                todayAbsentEl = adminPanelEl.querySelector('#todayAbsent');
            }
            if (!currentlyPresentEl) {
                currentlyPresentEl = adminPanelEl.querySelector('#currentlyPresent');
            }
        }
        
        // DOM 요소 존재 확인 및 상세 정보
        console.log(`🔍 DOM 요소 확인:`, {
            todayAttendance: !!todayAttendanceEl,
            todayAbsent: !!todayAbsentEl,
            currentlyPresent: !!currentlyPresentEl,
            adminPanel: !!adminPanelEl,
            adminPanelDisplay: adminPanelEl ? adminPanelEl.style.display : 'null'
        });
        
        // 🚨 모든 요소를 찾지 못한 경우 전체 DOM 스캔
        if (!todayAttendanceEl || !todayAbsentEl || !currentlyPresentEl) {
            console.error('❌ 일부 DOM 요소를 찾을 수 없음! 전체 DOM 스캔 시작...');
            
            // 모든 status-number 클래스 요소 찾기
            const statusNumbers = document.querySelectorAll('.status-number');
            console.log(`📊 발견된 status-number 요소들: ${statusNumbers.length}개`);
            
            statusNumbers.forEach((el, index) => {
                console.log(`  ${index + 1}. ID: "${el.id}", 내용: "${el.textContent}", 부모: ${el.parentElement?.className}`);
                
                // ID가 없는 경우 부모의 다음 형제 요소로 추정
                if (!el.id) {
                    const label = el.nextElementSibling || el.parentElement?.querySelector('.status-label');
                    if (label) {
                        console.log(`    └ 라벨: "${label.textContent}"`);
                        
                        // 라벨 텍스트로 요소 매핑
                        if (label.textContent.includes('출근') && !todayAttendanceEl) {
                            todayAttendanceEl = el;
                            console.log('🔧 출근 요소를 라벨로 찾음');
                        } else if (label.textContent.includes('결석') && !todayAbsentEl) {
                            todayAbsentEl = el;
                            console.log('🔧 결석 요소를 라벨로 찾음');
                        } else if (label.textContent.includes('재실') && !currentlyPresentEl) {
                            currentlyPresentEl = el;
                            console.log('🔧 재실 요소를 라벨로 찾음');
                        }
                    }
                }
            });
        }
        
        if (todayAttendanceEl) {
            const oldValue = todayAttendanceEl.textContent;
            todayAttendanceEl.textContent = todayAttendance;
            console.log(`✅ 출근 수 업데이트: ${oldValue} → ${todayAttendance}`);
            
            // 시각적 피드백 추가
            if (oldValue !== todayAttendance.toString()) {
                todayAttendanceEl.style.backgroundColor = '#e8f5e8';
                setTimeout(() => {
                    todayAttendanceEl.style.backgroundColor = '';
                }, 1000);
            }
        } else {
            console.error('❌ todayAttendance 요소를 찾을 수 없습니다! 관리자 패널이 제대로 로드되지 않았을 수 있습니다.');
        }
        
        if (todayAbsentEl) {
            const oldValue = todayAbsentEl.textContent;
            todayAbsentEl.textContent = todayAbsent;
            console.log(`✅ 결석 수 업데이트: ${oldValue} → ${todayAbsent}`);
            
            // 시각적 피드백 추가
            if (oldValue !== todayAbsent.toString()) {
                todayAbsentEl.style.backgroundColor = '#ffe8e8';
                setTimeout(() => {
                    todayAbsentEl.style.backgroundColor = '';
                }, 1000);
            }
        } else {
            console.error('❌ todayAbsent 요소를 찾을 수 없습니다!');
        }
        
        if (currentlyPresentEl) {
            const oldValue = currentlyPresentEl.textContent;
            currentlyPresentEl.textContent = currentlyPresent;
            console.log(`✅ 재실 인원 업데이트: ${oldValue} → ${currentlyPresent}`);
            
            // 시각적 피드백 추가
            if (oldValue !== currentlyPresent.toString()) {
                currentlyPresentEl.style.backgroundColor = '#e8f0ff';
                setTimeout(() => {
                    currentlyPresentEl.style.backgroundColor = '';
                }, 1000);
            }
        } else {
            console.error('❌ currentlyPresent 요소를 찾을 수 없습니다!');
        }
        
        // 🚨 긴급 수정: 모든 값이 0이면 강제 데이터 새로고침
        if (allowForceStatsRefresh && todayAttendance === 0 && todayAbsent === 0 && currentlyPresent === 0 && attendanceRecords.length > 0) {
            console.warn('🚨 [updateStats] 모든 통계가 0인데 기록이 존재함! 강제 새로고침 시도...');
            
            // 최근 기록 확인
            const recentRecords = attendanceRecords.slice(-5);
            console.log('📋 최근 5개 기록:', recentRecords);
            
            // 오늘 날짜와 다른 날짜의 기록이 있는지 확인
            const todayRecordsCheck = attendanceRecords.filter(record => {
                console.log(`날짜 비교: "${record.date}" === "${today}" ? ${record.date === today}`);
                return record.date === today;
            });
            
            console.log(`🔍 오늘 기록 재확인: ${todayRecordsCheck.length}개`);
            
            if (todayRecordsCheck.length > 0) {
                console.log('✅ 오늘 기록이 존재하는데 통계가 0! 다시 계산...');
                
                // 강제로 다시 계산
                const forceAttendance = todayRecordsCheck.filter(record => record.status === '출근').length;
                const forceAbsent = todayRecordsCheck.filter(record => record.status === '결석').length;
                
                console.log(`🔧 강제 재계산 결과: 출근 ${forceAttendance}명, 결석 ${forceAbsent}명`);
                
                // 🔥 DOM 강제 업데이트 (모든 방법 시도)
                if (forceAttendance > 0) {
                    // 방법 1: 기존 요소 업데이트
                    if (todayAttendanceEl) {
                        todayAttendanceEl.textContent = forceAttendance;
                        todayAttendanceEl.style.backgroundColor = '#ffeb3b';
                        todayAttendanceEl.style.color = '#000';
                        todayAttendanceEl.style.fontWeight = 'bold';
                        console.log(`🔧 출근 수 강제 업데이트: ${forceAttendance}`);
                    }
                    
                    // 방법 2: querySelector로 다시 찾아서 업데이트
                    const altAttendanceEl = document.querySelector('#todayAttendance, .status-number:first-child');
                    if (altAttendanceEl && altAttendanceEl !== todayAttendanceEl) {
                        altAttendanceEl.textContent = forceAttendance;
                        altAttendanceEl.style.backgroundColor = '#ffeb3b';
                        console.log(`🔧 출근 수 대체 방법으로 업데이트: ${forceAttendance}`);
                    }
                    
                    // 방법 3: XPath로 찾아서 업데이트
                    try {
                        const xpath = '//*[@id="adminPanel"]//div[contains(@class,"status-number")][1]';
                        const result = document.evaluate(xpath, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null);
                        const xpathEl = result.singleNodeValue;
                        if (xpathEl) {
                            xpathEl.textContent = forceAttendance;
                            xpathEl.style.backgroundColor = '#ff6b6b';
                            console.log(`🔧 출근 수 XPath로 업데이트: ${forceAttendance}`);
                        }
                    } catch (xpathError) {
                        console.warn('⚠️ XPath 업데이트 실패:', xpathError.message);
                    }
                }
                
                if (forceAbsent > 0) {
                    if (todayAbsentEl) {
                        todayAbsentEl.textContent = forceAbsent;
                        todayAbsentEl.style.backgroundColor = '#ffeb3b';
                        todayAbsentEl.style.color = '#000';
                        todayAbsentEl.style.fontWeight = 'bold';
                        console.log(`🔧 결석 수 강제 업데이트: ${forceAbsent}`);
                    }
                }
                
                // 🔥 현재 재실 인원도 다시 계산
                let forcePresent = 0;
                if (employees && employees.length > 0) {
                    forcePresent = employees.filter(employee => {
                        const empRecords = todayRecordsCheck
                            .filter(record => record.employeeId === employee.id)
                            .sort((a, b) => (a.time || '00:00:00').localeCompare(b.time || '00:00:00'));
                        
                        if (empRecords.length === 0) return false;
                        const lastRecord = empRecords[empRecords.length - 1];
                        return lastRecord.status === '출근';
                    }).length;
                }
                
                if (forcePresent > 0 && currentlyPresentEl) {
                    currentlyPresentEl.textContent = forcePresent;
                    currentlyPresentEl.style.backgroundColor = '#ffeb3b';
                    currentlyPresentEl.style.color = '#000';
                    currentlyPresentEl.style.fontWeight = 'bold';
                    console.log(`🔧 재실 인원 강제 업데이트: ${forcePresent}`);
                }
            }
        }
        
        console.log(`📊 통계 업데이트 완료: 출근 ${todayAttendance}명, 결석 ${todayAbsent}명, 현재 재실 ${currentlyPresent}명`);
        
        // 관리자 패널이 표시되어 있는지 확인
        if (adminPanelEl && adminPanelEl.style.display === 'none') {
            console.log('⚠️ 관리자 패널이 숨겨져 있습니다. 패널을 다시 표시합니다.');
            adminPanelEl.style.display = 'block';
        }
        
    } catch (error) {
        console.error('❌ 통계 업데이트 중 오류 발생:', error);
        console.error('오류 스택:', error.stack);
        
        // 오류 발생 시에도 0으로라도 표시
        const todayAttendanceEl = document.getElementById('todayAttendance');
        const todayAbsentEl = document.getElementById('todayAbsent');
        const currentlyPresentEl = document.getElementById('currentlyPresent');
        
        if (todayAttendanceEl) todayAttendanceEl.textContent = '0';
        if (todayAbsentEl) todayAbsentEl.textContent = '0';
        if (currentlyPresentEl) currentlyPresentEl.textContent = '0';
        
        // 오류가 발생해도 관리자 패널이 사라지지 않도록 보장
        const adminPanel = document.getElementById('adminPanel');
        if (adminPanel && currentUserRole === 'admin') {
            adminPanel.style.display = 'block';
        }
    }
}

// 상태 색상
function getStatusColor(status) {
    switch(status) {
        case '출근': return '#48bb78';
        case '퇴근': return '#667eea';
        case '결석': return '#f56565';
        default: return '#718096';
    }
}

// 데이터베이스 테이블 생성
function createDatabaseTable() {
    showStatus('클라이언트 사이드 시스템입니다. 데이터는 localStorage에 저장됩니다.', 'info');
}

// 데이터 초기화
function resetAllData() {
    if (confirm('모든 데이터를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
        localStorage.removeItem('employees');
        localStorage.removeItem('attendanceRecords');
        employees = [];
        attendanceRecords = [];
        currentEmployee = null;
        
        updateEmployeeFilter();
        displayEmployeeList();
        displayRecords();
        updateStats();
        displayMyRecords();
        
        attendanceSection.classList.add('hidden');
        empIdInput.value = '';
        empNameInput.value = '';
        employeeInfo.innerHTML = '';
        
        showStatus('모든 데이터가 초기화되었습니다.', 'success');
    }
}

// 마이페이지 표시
async function showMyPage() {
    employeePanel.style.display = 'none';
    myPagePanel.style.display = 'block';
    
    // 마이페이지 이벤트 리스너 추가
    const backToAttendanceBtn = document.getElementById('backToAttendance');
    const quickCheckInBtn = document.getElementById('quickCheckIn');
    const quickCheckOutBtn = document.getElementById('quickCheckOut');
    
    if (backToAttendanceBtn) {
        // 기존 이벤트 리스너 제거 후 새로 추가
        backToAttendanceBtn.replaceWith(backToAttendanceBtn.cloneNode(true));
        const newBackBtn = document.getElementById('backToAttendance');
        newBackBtn.addEventListener('click', backToAttendance);
    }
    
    if (quickCheckInBtn) {
        quickCheckInBtn.replaceWith(quickCheckInBtn.cloneNode(true));
        const newQuickInBtn = document.getElementById('quickCheckIn');
        newQuickInBtn.addEventListener('click', () => quickAttendanceCheck('출근'));
    }
    
    if (quickCheckOutBtn) {
        quickCheckOutBtn.replaceWith(quickCheckOutBtn.cloneNode(true));
        const newQuickOutBtn = document.getElementById('quickCheckOut');
        newQuickOutBtn.addEventListener('click', () => quickAttendanceCheck('퇴근'));
    }
    
    // 마이페이지 데이터 업데이트
    await updateMyPageData();
    getUserLocationForMyPage();
    
    // 마이페이지 실시간 업데이트 시작 (폰-PC 동기화용)
    startMyPageAutoRefresh();
    
    // 🕐 시간표 실시간 업데이트 시작 (30분마다 현재 시간대 강조)
    startScheduleAutoRefresh();
}

// 출퇴근 체크로 돌아가기
function backToAttendance() {
    myPagePanel.style.display = 'none';
    employeePanel.style.display = 'block';
    
    // 🕐 시간표 실시간 업데이트 중지 (마이페이지를 벗어나므로)
    stopScheduleAutoRefresh();
    
    // 출퇴근 섹션 표시
    attendanceSection.classList.remove('hidden');
    
    // 이전 상태 그대로 복원 (마이페이지 버튼 포함)
    employeeInfo.innerHTML = `
        <h4>✅ 직원 확인 완료</h4>
        <p><strong>이름:</strong> ${currentEmployee.name}</p>
        <p><strong>ID:</strong> ${currentEmployee.id}</p>
        <p><strong>부서:</strong> ${currentEmployee.dept}</p>
        <div class="employee-actions">
            <button id="goToMyPage" class="mypage-btn">📊 마이페이지로 이동</button>
        </div>
    `;
    
    // 마이페이지 버튼 이벤트 다시 추가
    const goToMyPageBtn = document.getElementById('goToMyPage');
    if (goToMyPageBtn) {
        goToMyPageBtn.addEventListener('click', async () => {
            await showMyPage();
            showStatus(`${currentEmployee.name}님, 마이페이지에 오신 것을 환영합니다!`, 'success');
        });
    }
    
    displayMyRecords();
}

// 마이페이지 데이터 업데이트
async function updateMyPageData() {
    if (!currentEmployee) return;
    
    console.log('🔄 마이페이지 데이터 업데이트 시작...');
    
    // 출퇴근 기록이 없다면 API에서 가져오기 (직원 로그인에서 이미 로드했을 수도 있음)
    if (attendanceRecords.length === 0) {
        try {
            if (isOnlineMode) {
                console.log('📡 마이페이지: API에서 최신 출퇴근 기록 가져오는 중...');
                const latestRecords = await apiClient.getAttendanceRecords();
                if (latestRecords && latestRecords.length > 0) {
                    // API 데이터를 로컬 형식으로 변환
                    attendanceRecords = latestRecords.map(record => ({
                        employeeId: record.employee_id,
                        employeeName: record.employee_name,
                        date: record.record_date,
                        time: record.record_time,
                        status: record.status,
                        location: record.location_type || record.location,
                        coordinates: record.gps_coordinates,
                        timestamp: record.created_at || new Date().toISOString()
                    }));
                    console.log(`✅ ${attendanceRecords.length}개의 출퇴근 기록 로드됨 (마이페이지에서)`);
                } else {
                    console.log('⚠️ API에서 출퇴근 기록을 가져올 수 없음, 로컬 데이터 사용');
                }
            }
        } catch (error) {
            console.warn('⚠️ 마이페이지 API 출퇴근 기록 로드 실패, 로컬 데이터 사용:', error);
        }
    } else {
        console.log(`📊 기존 출퇴근 기록 사용: ${attendanceRecords.length}개`);
    }
    
    // 프로필 정보 표시
    const avatar = currentEmployee.name.charAt(0).toUpperCase();
    profileInfo.innerHTML = `
        <div class="profile-avatar">${avatar}</div>
        <div class="profile-details">
            <h4>${currentEmployee.name}</h4>
            <p><strong>직원 ID:</strong> ${currentEmployee.id}</p>
            <p><strong>부서:</strong> ${currentEmployee.dept}</p>
            <p><strong>가입일:</strong> ${new Date().toLocaleDateString('ko-KR')}</p>
        </div>
    `;
    
    // 오늘의 출퇴근 현황
    updateTodayStatus();
    
    // 주간 통계
    updateWeeklyStats();
    
    // 시간표 업데이트
    await updateAttendanceSchedule();
    
    // 최근 기록
    updateRecentRecords();
    
    // 마이페이지 전용 스케줄 및 달력 (중복 방지를 위해 여기서 호출)
    generateMyPageSchedule();
    generateMyPageWorkHoursCalendar(currentEmployee);
    
    console.log('✅ 마이페이지 데이터 업데이트 완료');
}

// 오늘의 출퇴근 현황 업데이트
function updateTodayStatus() {
    if (!currentEmployee) return;
    
    const today = new Date().toISOString().split('T')[0];
    console.log(`📅 오늘 날짜: ${today}, 현재 직원: ${currentEmployee.id} (${currentEmployee.name})`);
    console.log(`📊 전체 출퇴근 기록 수: ${attendanceRecords.length}`);
    
    const todayRecords = attendanceRecords.filter(record => 
        record.employeeId === currentEmployee.id && record.date === today
    );
    
    console.log(`🎯 오늘 ${currentEmployee.name}의 출퇴근 기록: ${todayRecords.length}개`);
    if (todayRecords.length > 0) {
        console.log('📋 오늘의 기록들:', todayRecords);
    }
    
    // 첫/마지막 + 재출근 표시 (옵션 A)
    const checkInRecords = todayRecords.filter(record => record.status === '출근');
    const checkOutRecords = todayRecords.filter(record => record.status === '퇴근');
    // 시간순 정렬 보장
    checkInRecords.sort((a, b) => a.time.localeCompare(b.time));
    checkOutRecords.sort((a, b) => a.time.localeCompare(b.time));

    // 첫 출근 시간
    firstCheckIn.textContent = checkInRecords.length > 0 ? checkInRecords[0].time : '-';
    // 재출근 시간: 출근이 2회 이상일 때만 최신 출근 시간 표시, 아니면 '-'
    if (reCheckIn) {
        reCheckIn.textContent = checkInRecords.length >= 2 ? checkInRecords[checkInRecords.length - 1].time : '-';
    }

    // 오늘의 마지막 기록으로 현재 근무 여부 판단
    const sortedForLast = [...todayRecords].sort((a, b) => a.time.localeCompare(b.time));
    const lastRecordForToday = sortedForLast[sortedForLast.length - 1];

    // 마지막 퇴근 시간: 현재 근무 중이면 '0', 아니면 마지막 퇴근 시간 또는 '-'
    if (lastRecordForToday && lastRecordForToday.status === '출근') {
        lastCheckOut.textContent = '0';
    } else {
        lastCheckOut.textContent = checkOutRecords.length > 0 ? checkOutRecords[checkOutRecords.length - 1].time : '-';
    }
    
    // 총 근무시간 (오늘)
    const workingHours = formatWorkingTime(calculateDailyWorkHours(currentEmployee.id, getLocalDateStr()) * 60);
    totalWorkTime.textContent = workingHours;
    
    // 현재 상태 (시간순 정렬 후 마지막 기록으로 판별)
    if (todayRecords.length > 0) {
        // 시간순으로 정렬하여 실제 마지막 기록 찾기
        const sortedRecords = todayRecords.sort((a, b) => a.time.localeCompare(b.time));
        const lastRecord = sortedRecords[sortedRecords.length - 1];
        
        console.log(`📊 현재 상태 판별 (${currentEmployee.name}):`, {
            오늘기록수: todayRecords.length,
            마지막기록: lastRecord,
            시간: lastRecord.time,
            상태: lastRecord.status
        });
        
        if (lastRecord.status === '출근') {
            currentStatus.textContent = '근무 중';
            currentStatus.style.color = '#059669';
        } else if (lastRecord.status === '퇴근') {
            currentStatus.textContent = '퇴근 완료';
            currentStatus.style.color = '#dc2626';
        } else {
            currentStatus.textContent = '결석';
            currentStatus.style.color = '#d97706';
        }
        // 출근 기록이 존재하면 타임라인 렌더
        renderTodayTimeline(todayRecords);
    } else {
        currentStatus.textContent = '미출근';
        currentStatus.style.color = '#64748b';
        // 미출근이면 타임라인 숨김
        const c = document.getElementById('todayTimelineContainer');
        if (c) c.style.display = 'none';
    }
}

// 오늘 근무 타임라인 렌더링 (출근 이후에만 표시)
function renderTodayTimeline(todayRecords) {
    if (!currentEmployee) return;
    // 출근 기록이 없으면 렌더하지 않음
    const hasCheckIn = todayRecords && todayRecords.some(r => r.status === '출근');
    const container = ensureTodayTimelineContainer();
    if (!hasCheckIn || !container) {
        if (container) container.style.display = 'none';
        return;
    }
    container.style.display = '';
    const bar = container.querySelector('#todayWorkTimeline');
    if (!bar) return;

    // 기준 시간 (UI와 동일하게 08:00 ~ 24:00)
    const startHour = 8;
    const endHour = 24;
    const totalMinutes = (endHour - startHour) * 60; // 960분

    // 오늘 날짜 기록으로 근무 구간 계산
    const periods = calculateWorkingPeriods([...todayRecords].sort((a, b) => a.time.localeCompare(b.time)));

    // 바 초기화
    bar.innerHTML = '';
    bar.style.position = 'relative';
    bar.style.height = '14px';
    bar.style.background = '#e5e7eb';
    bar.style.borderRadius = '8px';
    bar.style.overflow = 'hidden';

    // 근무 블록 추가
    periods.forEach(p => {
        // HH:MM:SS -> 분 계산
        const [sh, sm] = p.start.split(':').map(Number);
        const [eh, em] = p.end.split(':').map(Number);
        const startM = (sh * 60 + sm) - (startHour * 60);
        const endM = (eh * 60 + em) - (startHour * 60);
        const from = Math.max(0, startM);
        const to = Math.min(totalMinutes, endM);
        if (to <= 0 || from >= totalMinutes || to <= from) return;

        const leftPct = (from / totalMinutes) * 100;
        const widthPct = ((to - from) / totalMinutes) * 100;
        const seg = document.createElement('div');
        seg.style.position = 'absolute';
        seg.style.left = leftPct + '%';
        seg.style.width = widthPct + '%';
        seg.style.top = '0';
        seg.style.bottom = '0';
        seg.style.background = '#10b981';
        bar.appendChild(seg);
    });

    // 눈금 라벨 컨테이너
    let ticks = container.querySelector('.timeline-ticks');
    if (!ticks) {
        ticks = document.createElement('div');
        ticks.className = 'timeline-ticks';
        ticks.style.display = 'flex';
        ticks.style.justifyContent = 'space-between';
        ticks.style.fontSize = '11px';
        ticks.style.color = '#64748b';
        ticks.style.marginTop = '4px';
        container.appendChild(ticks);
    }
    ticks.innerHTML = '';
    const hours = [8, 10, 12, 14, 16, 18, 20, 22, 24];
    hours.forEach(h => {
        const t = document.createElement('div');
        t.textContent = (h === 24 ? '24:00' : `${String(h).padStart(2, '0')}:00`);
        ticks.appendChild(t);
    });
}

// 오늘 타임라인 컨테이너 확보/생성
function ensureTodayTimelineContainer() {
    let container = document.getElementById('todayTimelineContainer');
    if (container) return container;
    // "오늘의 출퇴근 현황" 섹션을 찾아 그 하단에 추가
    const sections = document.querySelectorAll('#myPagePanel .mypage-section');
    let todaySection = null;
    sections.forEach(sec => {
        const h3 = sec.querySelector('h3');
        if (h3 && h3.textContent.includes('오늘의 출퇴근 현황')) todaySection = sec;
    });
    if (!todaySection) return null;
    container = document.createElement('div');
    container.id = 'todayTimelineContainer';
    container.style.marginTop = '12px';
    const title = document.createElement('div');
    title.textContent = '오늘 근무 타임라인';
    title.style.fontWeight = '600';
    title.style.color = '#334155';
    title.style.fontSize = '14px';
    title.style.marginBottom = '6px';
    const bar = document.createElement('div');
    bar.id = 'todayWorkTimeline';
    container.appendChild(title);
    container.appendChild(bar);
    todaySection.appendChild(container);
    return container;
}

// 주간 통계 업데이트 (마이페이지용)
function updateWeeklyStats() {
    if (!currentEmployee) return;
    
    // 이번 주 날짜 계산 (관리자용과 동일한 로직)
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay()); // 이번 주 일요일
    
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
        const day = new Date(weekStart);
        day.setDate(weekStart.getDate() + i);
        weekDays.push(day.toISOString().split('T')[0]);
    }
    
    // 해당 직원의 이번 주 기록 가져오기 (관리자용과 동일한 로직)
    const weekRecords = attendanceRecords.filter(record => {
        return record.employeeId === currentEmployee.id && 
               weekDays.includes(record.date);
    });
    
    // 통계 계산 (관리자용과 동일한 함수 사용)
    const stats = calculateEmployeeStats(weekRecords, weekDays);
    
    console.log(`📊 마이페이지 주간 통계 (${currentEmployee.name}):`, {
        출근일수: stats.attendanceDays,
        결석일수: stats.absentDays,
        총근무시간: stats.totalHours,
        평균근무시간: stats.avgHours,
        오늘총근무시간: stats.todayWorkTime
    });
    
    // UI 업데이트
    weeklyAttendance.textContent = stats.attendanceDays;
    weeklyAbsent.textContent = stats.absentDays;
    weeklyWorkHours.textContent = stats.totalWorkTimeFormatted;
}

// 최근 기록 업데이트
function updateRecentRecords() {
    if (!currentEmployee) return;
    
    const records = attendanceRecords
        .filter(record => record.employeeId === currentEmployee.id)
        .sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time))
        .slice(0, 5);
    
    if (records.length === 0) {
        recentRecords.innerHTML = '<p style="text-align: center; color: #64748b;">출퇴근 기록이 없습니다.</p>';
        return;
    }
    
    let html = '';
    records.forEach(record => {
        const statusColor = getStatusColor(record.status);
        html += `
            <div class="record-item" style="border-left: 4px solid ${statusColor}; margin-bottom: 12px; padding: 16px; background: #f8f9fa; border-radius: 8px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong style="color: ${statusColor};">${record.status}</strong>
                        <span style="margin-left: 12px; color: #64748b;">${record.date} ${record.time}</span>
                    </div>
                    <div style="text-align: right; font-size: 12px; color: #64748b;">
                        <div>${record.location}</div>
                        <div>근무시간: ${record.workingHours || '0시 0분'}</div>
                    </div>
                </div>
            </div>
        `;
    });
    
    recentRecords.innerHTML = html;
}

// 출퇴근 시간표 업데이트 (마이페이지용)
async function updateAttendanceSchedule() {
    if (!currentEmployee || !scheduleGrid) return;
    
    // 이번 주 날짜 계산 (관리자용과 동일한 로직)
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay()); // 이번 주 일요일
    
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
        const day = new Date(weekStart);
        day.setDate(weekStart.getDate() + i);
        weekDays.push(day.toISOString().split('T')[0]);
    }
    
    // 해당 직원의 이번 주 기록 가져오기 (관리자용과 동일한 로직)
    const weekRecords = attendanceRecords.filter(record => {
        return record.employeeId === currentEmployee.id && 
               weekDays.includes(record.date);
    });
    
    // 각 날짜별 근무 시간대 계산 (관리자용과 동일한 함수 사용)
    const workingPeriods = {};
    weekDays.forEach(date => {
        workingPeriods[date] = calculateWorkingPeriods(weekRecords.filter(r => r.date === date));
    });
    
    // 시간표 그리드 생성 (관리자용과 동일한 함수 사용)
    const scheduleHTML = generateAdminScheduleGrid(weekDays, workingPeriods);
    
    scheduleGrid.innerHTML = scheduleHTML;
    
    // 시간표 업데이트 완료 (다른 데이터는 updateMyPageData에서 처리)
    
    // 관리자 화면이 열려있다면 즉시 업데이트 트리거
    if (currentUserRole === 'admin') {
        console.log('🚀 [마이페이지] 출퇴근 기록 후 관리자 화면 즉시 업데이트');
        await triggerImmediateUpdate();
    }
}

// 하루의 근무 시간대 계산
function calculateWorkingPeriods(dayRecords) {
    const periods = [];
    
    // 출근/퇴근 쌍으로 근무 시간대 계산
    for (let i = 0; i < dayRecords.length; i++) {
        const record = dayRecords[i];
        
        if (record.status === '출근') {
            const checkInTime = convertTo24Hour(record.time);
            let checkOutTime = null;
            
            // 다음 퇴근 기록 찾기
            for (let j = i + 1; j < dayRecords.length; j++) {
                if (dayRecords[j].status === '퇴근') {
                    checkOutTime = convertTo24Hour(dayRecords[j].time);
                    break;
                }
            }
            
            // 퇴근 기록이 없으면 현재 시간까지 (오늘인 경우만, 로컬 기준)
            if (!checkOutTime && record.date === getLocalDateStr()) {
                const now = new Date();
                checkOutTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
            }
            
            if (checkOutTime) {
                periods.push({
                    start: checkInTime,
                    end: checkOutTime
                });
            }
        }
    }
    
    return periods;
}

// 특정 시간 슬롯이 근무 시간에 포함되는지 확인
function isTimeSlotWorking(timeSlot, workingPeriods) {
    // 24:00을 00:00:00으로 변환하여 처리
    let slotTime;
    if (timeSlot === '24:00') {
        slotTime = '00:00:00';
    } else {
        slotTime = timeSlot + ':00'; // HH:MM:SS 형식으로 변환
    }
    
    return workingPeriods.some(period => {
        // 24:00 (자정) 처리: 23:30 이후 근무가 자정까지 이어지는 경우
        if (timeSlot === '24:00') {
            return period.end >= '23:30:00' || period.end === '00:00:00';
        }
        return slotTime >= period.start && slotTime <= period.end;
    });
}

// 마이페이지용 위치 정보 가져오기 (모바일 최적화)
function getUserLocationForMyPage() {
    if (quickLocation) {
        quickLocation.innerHTML = '<p>위치 정보를 가져오는 중...</p>';
    }
    
    requestLocationPermission()
        .then(position => {
            currentLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };
            
            const distance = calculateDistance(
                currentLocation.lat, currentLocation.lng,
                schoolLocation.lat, schoolLocation.lng
            );
            
            const isInside = distance <= schoolLocation.radius;
            const status = isInside ? '교내' : '교외';
            const statusColor = isInside ? '#48bb78' : '#f56565';
            
            if (quickLocation) {
                quickLocation.innerHTML = `
                    <h4 style="margin: 0 0 8px 0;">📍 현재 위치</h4>
                    <p style="margin: 4px 0; font-size: 14px; color: #64748b;">학교와의 거리: ${Math.round(distance)}m</p>
                    <p style="color: ${statusColor}; font-weight: bold; margin: 4px 0;">상태: ${status} (${isInside ? '출퇴근 가능' : '출퇴근 불가'})</p>
                `;
            }
        })
        .catch(error => {
            if (quickLocation) {
                quickLocation.innerHTML = `
                    <div style="color: #f56565; text-align: center; padding: 15px;">
                        <h4>위치 정보를 가져올 수 없습니다</h4>
                        <p style="font-size: 12px; margin: 8px 0;">모바일에서는 브라우저 설정에서 위치 권한을 허용해주세요.</p>
                        <button onclick="getUserLocationForMyPage()" style="margin-top: 8px; padding: 6px 12px; background: #007bff; color: white; border: none; border-radius: 4px; font-size: 12px;">다시 시도</button>
                    </div>
                `;
            }
        });
}

// 빠른 출퇴근 체크
async function quickAttendanceCheck(type) {
    if (!currentEmployee) {
        showStatus('직원 정보가 없습니다.', 'error');
        return;
    }
    
    if (!currentLocation) {
        showStatus('위치 정보를 가져오는 중입니다. 잠시 후 다시 시도해주세요.', 'error');
        return;
    }
    
    // 현재 출퇴근 상태 확인 (로컬 기준)
    const today = getLocalDateStr();
    const todayRecords = attendanceRecords.filter(record => 
        record.employeeId === currentEmployee.id && 
        record.date === today &&
        (record.status === '출근' || record.status === '퇴근')
    );
    
    // 시간순으로 정렬
    todayRecords.sort((a, b) => a.time.localeCompare(b.time));
    
    // 현재 상태 판별 (마지막 기록 기준)
    const lastRecord = todayRecords[todayRecords.length - 1];
    const isCurrentlyWorking = lastRecord && lastRecord.status === '출근';
    
    // 출퇴근 상태 검증
    if (type === '출근' && isCurrentlyWorking) {
        showStatus('이미 출근한 상태입니다.', 'warning');
        return;
    }
    
    if (type === '퇴근' && !isCurrentlyWorking) {
        showStatus('출근을 먼저 해주세요.', 'warning');
        return;
    }
    
    const distance = calculateDistance(
        currentLocation.lat, currentLocation.lng,
        schoolLocation.lat, schoolLocation.lng
    );
    
    const isInside = distance <= schoolLocation.radius;
    // 퇴근은 위치와 무관하게 허용, 출근만 위치 제한
    const status = (type === '퇴근') ? '퇴근' : (isInside ? type : '결석');
    const location = isInside ? '교내' : '교외';
    
    // 누적 근무시간 계산
    const workingHours = calculateWorkingHours(currentEmployee.id, type);
    
    const now = new Date();
    const record = {
        employeeId: currentEmployee.id,
        employeeName: currentEmployee.name,
        date: getLocalDateStr(now),
        time: now.toTimeString().split(' ')[0],
        status,
        location,
        coordinates: `${currentLocation.lat.toFixed(6)}, ${currentLocation.lng.toFixed(6)}`,
        workingHours
    };
    
    console.log('🔧 [마이페이지] 출퇴근 기록 저장 시도:', record);
    console.log('🔧 [마이페이지] 현재 모드:', isOnlineMode ? '온라인' : '오프라인');
    
    try {
        if (isOnlineMode) {
            const apiRecord = {
                employee_id: record.employeeId,
                employee_name: record.employeeName,
                date: record.date,
                time: record.time,
                status: record.status,
                location_type: record.location,
                gps_coordinates: record.coordinates,
                working_hours: record.workingHours,
                coordinates: currentLocation ? {
                    lat: currentLocation.lat,
                    lng: currentLocation.lng
                } : null,
                school_coordinates: {
                    lat: schoolLocation.lat,
                    lng: schoolLocation.lng
                }
            };
            
            console.log('🌐 [마이페이지] API를 통해 출퇴근 기록 저장 중...', apiRecord);
            await apiClient.addAttendanceRecord(apiRecord);
            console.log('✅ [마이페이지] API 출퇴근 기록 저장 성공');
            
            // API 성공 시에만 로컬 배열에 추가
            attendanceRecords.push(record);
            
        } else {
            console.log('💾 [마이페이지] localStorage에 출퇴근 기록 저장 중...');
            attendanceRecords.push(record);
            localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
            console.log('✅ [마이페이지] localStorage 출퇴근 기록 저장 성공');
        }
        
    } catch (error) {
        console.error('❌ [마이페이지] 출퇴근 기록 저장 실패:', error);
        
        // API 실패 시 오프라인 모드로 전환하고 localStorage에 저장
        attendanceRecords.push(record);
        localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
        
        showStatus('서버 연결 실패로 오프라인 모드로 전환되었습니다. 기록은 로컬에 저장됩니다.', 'warning');
        console.log('⚠️ [마이페이지] 오프라인 모드로 전환, 로컬 저장 완료');
    }
    
    if (isInside) {
        showStatus(`${currentEmployee.name}님 ${type} 처리되었습니다. (거리: ${Math.round(distance)}m)`, 'success');
    } else {
        showStatus(`교외 위치로 인해 결석 처리되었습니다. (거리: ${Math.round(distance)}m)`, 'error');
    }
    
    // 출퇴근 기록 후 즉시 최신 데이터 가져와서 UI 업데이트
    console.log('🔄 [마이페이지] 출퇴근 기록 후 UI 업데이트 시작...');
    
    // 마이페이지에서는 개인 데이터만 업데이트 (관리자 화면으로 넘어가지 않음)
    if (currentUserRole === 'employee') {
        console.log('👤 [마이페이지] 직원 모드: 개인 데이터만 업데이트');
        // 마이페이지 데이터 업데이트
        updateMyPageData();
    } else if (currentUserRole === 'admin') {
        console.log('🚀 [마이페이지] 관리자 모드: 전체 데이터 업데이트');
        await refreshAllData();
        await triggerImmediateUpdate();
    }
}

// 관리자용 시간표 로드
function loadAdminSchedule() {
    console.log('loadAdminSchedule 함수 호출됨');
    console.log('scheduleEmployeeSelect:', scheduleEmployeeSelect);
    console.log('scheduleWeekSelect:', scheduleWeekSelect);
    
    const selectedEmployeeId = scheduleEmployeeSelect.value;
    const selectedWeek = scheduleWeekSelect.value;
    
    console.log('선택된 직원 ID:', selectedEmployeeId);
    console.log('선택된 주차:', selectedWeek);
    
    if (!selectedEmployeeId) {
        showStatus('직원을 선택해주세요.', 'error');
        return;
    }
    
    const employee = employees.find(emp => emp.id === selectedEmployeeId);
    console.log('찾은 직원:', employee);
    
    if (!employee) {
        showStatus('선택된 직원 정보를 찾을 수 없습니다.', 'error');
        return;
    }
    
    // 주차 계산 (마이페이지와 동일한 로직)
    const today = new Date();
    let weekStart = new Date(today);
    
    if (selectedWeek === 'last') {
        weekStart.setDate(today.getDate() - 7); // 지난 주
    }
    
    weekStart.setDate(weekStart.getDate() - weekStart.getDay()); // 해당 주 일요일
    
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
        const day = new Date(weekStart);
        day.setDate(weekStart.getDate() + i);
        weekDays.push(day.toISOString().split('T')[0]);
    }
    
    // 해당 직원의 해당 주 기록 가져오기 (마이페이지와 동일한 로직)
    const weekRecords = attendanceRecords.filter(record => {
        return record.employeeId === selectedEmployeeId && 
               weekDays.includes(record.date);
    });
    
    // 시간표 렌더링
    renderAdminSchedule(employee, weekDays, weekRecords, selectedWeek);
    
    showStatus(`${employee.name}님의 시간표를 불러왔습니다.`, 'success');
}

// 관리자용 시간표 렌더링
function renderAdminSchedule(employee, weekDays, weekRecords, weekType) {
    console.log('renderAdminSchedule 함수 호출됨');
    console.log('adminScheduleContainer:', adminScheduleContainer);
    
    const weekTypeText = weekType === 'current' ? '이번 주' : '지난 주';
    const weekStartDate = new Date(weekDays[0]);
    const weekEndDate = new Date(weekDays[6]);
    
    // 통계 계산 (마이페이지와 동일한 함수 사용)
    const stats = calculateEmployeeStats(weekRecords, weekDays);
    console.log(`📊 관리자 시간표 통계 (${employee.name}):`, {
        출근일수: stats.attendanceDays,
        결석일수: stats.absentDays,
        총근무시간: stats.totalHours,
        평균근무시간: stats.avgHours,
        오늘총근무시간: stats.todayWorkTime,
        주간기록수: weekRecords.length
    });
    
    // 각 날짜별 근무 시간대 계산 (마이페이지와 동일한 함수 사용)
    const workingPeriods = {};
    weekDays.forEach(date => {
        const dayRecords = weekRecords.filter(r => r.date === date);
        workingPeriods[date] = calculateWorkingPeriods(dayRecords);
    });
    console.log('근무 시간대:', workingPeriods);
    
    // 시간표 그리드 생성 (마이페이지와 동일한 함수 사용)
    const scheduleHTML = generateAdminScheduleGrid(weekDays, workingPeriods);
    console.log('생성된 HTML 길이:', scheduleHTML.length);
    
    if (!adminScheduleContainer) {
        console.error('adminScheduleContainer가 null입니다!');
        showStatus('시간표 컨테이너를 찾을 수 없습니다.', 'error');
        return;
    }
    
    // 마이페이지와 동일한 구조로 시간표만 표시
    adminScheduleContainer.innerHTML = `
        <div class="admin-schedule-header">
            <div class="schedule-employee-info">
                <div class="employee-avatar">${employee.name.charAt(0).toUpperCase()}</div>
                <div class="employee-details">
                    <h4>${employee.name}</h4>
                    <p>ID: ${employee.id} | 부서: ${employee.dept || employee.department || '부서 미지정'}</p>
                </div>
            </div>
            <div class="schedule-period">
                <strong>${weekTypeText}</strong><br>
                ${weekStartDate.toLocaleDateString('ko-KR')} ~ ${weekEndDate.toLocaleDateString('ko-KR')}
            </div>
        </div>
        
        <div class="admin-schedule-stats">
            <div class="admin-stat-card">
                <div class="admin-stat-number">${stats.attendanceDays}</div>
                <div class="admin-stat-label">출근 일수</div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-number">${stats.absentDays}</div>
                <div class="admin-stat-label">결석 일수</div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-number">${stats.totalWorkTimeFormatted}</div>
                <div class="admin-stat-label">총 근무시간</div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-number">${stats.avgWorkTimeFormatted}</div>
                <div class="admin-stat-label">평균 근무시간</div>
            </div>
        </div>
        
        <!-- 오늘의 상세 정보 (마이페이지와 동일) -->
        <div class="admin-today-details">
            <h4>📅 오늘의 상세 정보</h4>
            <div class="today-details-grid">
                <div class="detail-item">
                    <div class="detail-icon">🕐</div>
                    <div class="detail-info">
                        <div class="detail-label">첫 출근 시간</div>
                        <div class="detail-value" id="adminFirstCheckIn">${stats.todayFirstCheckIn || '-'}</div>
                    </div>
                </div>
                <div class="detail-item">
                    <div class="detail-icon">🕕</div>
                    <div class="detail-info">
                        <div class="detail-label">마지막 퇴근 시간</div>
                        <div class="detail-value" id="adminLastCheckOut">${stats.todayLastCheckOut || '-'}</div>
                    </div>
                </div>
                <div class="detail-item">
                    <div class="detail-icon">⏰</div>
                    <div class="detail-info">
                        <div class="detail-label">오늘 총 근무시간</div>
                        <div class="detail-value" id="adminTotalWorkTime">${stats.todayWorkTime || '0시 0분'}</div>
                    </div>
                </div>
                <div class="detail-item">
                    <div class="detail-icon">📍</div>
                    <div class="detail-info">
                        <div class="detail-label">현재 근무 상태</div>
                        <div class="detail-value" id="adminCurrentStatus" style="color: ${stats.currentStatusColor}">${stats.currentStatus || '-'}</div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="schedule-calendar-layout">
            <div class="schedule-section">
                <div class="attendance-schedule">
                    <div class="schedule-legend">
                        <div class="legend-item">
                            <div class="legend-color working"></div>
                            <span>근무 중</span>
                        </div>
                        <div class="legend-item">
                            <div class="legend-color break"></div>
                            <span>휴식/외출</span>
                        </div>
                        <div class="legend-item">
                            <div class="legend-color absent"></div>
                            <span>미출근</span>
                        </div>
                    </div>
                    <div class="schedule-container">
                        <div class="schedule-header">
                            <div class="time-column">시간</div>
                            <div class="day-column">일</div>
                            <div class="day-column">월</div>
                            <div class="day-column">화</div>
                            <div class="day-column">수</div>
                            <div class="day-column">목</div>
                            <div class="day-column">금</div>
                            <div class="day-column">토</div>
                        </div>
                        <div class="schedule-grid" id="adminScheduleGrid">
                            ${scheduleHTML}
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="calendar-section">
                <div class="work-hours-calendar">
                    <div class="calendar-header">
                        <div class="calendar-title">📅 일일 근무시간</div>
                        <div class="calendar-nav">
                            <button class="calendar-nav-btn" onclick="changeCalendarMonth(-1)">◀</button>
                            <button class="calendar-nav-btn" onclick="changeCalendarMonth(1)">▶</button>
                        </div>
                    </div>
                    <div class="calendar-grid" id="workHoursCalendar">
                        <!-- 달력이 여기에 생성됩니다 -->
                    </div>
                </div>
            </div>
        </div>
    `;
    
    console.log('HTML 설정 완료, 컨테이너 내용:', adminScheduleContainer.innerHTML.length);
    
    // DOM 업데이트 후 달력 생성 (비동기 처리)
    setTimeout(() => {
        console.log('🗓️ DOM 업데이트 후 달력 생성 시작');
        generateWorkHoursCalendar(employee);
    }, 100);
}

// 직원 통계 계산 (오늘 상세 정보 포함)
function calculateEmployeeStats(weekRecords, weekDays) {
    const attendanceDays = new Set(
        weekRecords
            .filter(record => record.status === '출근')
            .map(record => record.date)
    ).size;
    
    const absentDays = new Set(
        weekRecords
            .filter(record => record.status === '결석')
            .map(record => record.date)
    ).size;
    
    // 총 근무시간 계산
    // - 시간 단위(소수점) 표시는 기존 로직 유지(calculateDailyWorkHours)
    // - "시 분" 표기는 분 단위로 정확히 합산하여 계산(calculateDailyWorkMinutes)
    let totalHours = 0;
    let totalMinutesExact = 0;
    const uniqueDates = [...new Set(weekRecords.map(record => record.date))];
    
    // 첫 번째 기록에서 직원 ID 추출
    const employeeId = weekRecords.length > 0 ? weekRecords[0].employeeId : null;
    
    if (employeeId) {
        uniqueDates.forEach(date => {
            const dailyHours = calculateDailyWorkHours(employeeId, date);
            totalHours += dailyHours;
            const dailyMinutes = calculateDailyWorkMinutes(employeeId, date);
            totalMinutesExact += dailyMinutes;
        });
    }
    
    // 소수점 첫째자리까지 표시 (시간 단위)
    totalHours = Math.round(totalHours * 10) / 10;
    const avgHours = attendanceDays > 0 ? Math.round((totalHours / attendanceDays) * 10) / 10 : 0;

    // 시·분 형식 문자열도 함께 계산 (분 단위 정확값 기준)
    const totalWorkTimeFormatted = formatWorkingTime(totalMinutesExact);
    const avgWorkTimeFormatted = formatWorkingTime(attendanceDays > 0 ? Math.round(totalMinutesExact / attendanceDays) : 0);
    // 출석률 계산 제거됨
    
    // 오늘의 상세 정보 계산 (마이페이지와 동일한 로직, 로컬 기준)
    const today = getLocalDateStr();
    const todayRecords = weekRecords.filter(record => record.date === today);
    
    let todayFirstCheckIn = '-';
    let todayLastCheckOut = '-';
    let todayWorkTime = '0시 0분';
    let currentStatus = '미출근';
    let currentStatusColor = '#64748b';
    
    if (todayRecords.length > 0) {
        // 첫 출근 시간
        const firstCheckIn = todayRecords.find(record => record.status === '출근');
        if (firstCheckIn) {
            todayFirstCheckIn = firstCheckIn.time;
        }
        
        // 마지막 퇴근 시간
        const checkOutRecords = todayRecords.filter(record => record.status === '퇴근');
        if (checkOutRecords.length > 0) {
            todayLastCheckOut = checkOutRecords[checkOutRecords.length - 1].time;
        }
        
        // 오늘 총 근무시간 계산 (분 단위로 정확히 계산)
        if (employeeId) {
            const todayMinutes = calculateDailyWorkMinutes(employeeId, today);
            todayWorkTime = formatWorkingTime(todayMinutes);
        }
        
        // 현재 상태 판별 (시간순 정렬 후 마지막 기록으로 판별)
        if (todayRecords.length > 0) {
            // 시간순으로 정렬하여 실제 마지막 기록 찾기
            const sortedTodayRecords = todayRecords.sort((a, b) => a.time.localeCompare(b.time));
            const lastRecord = sortedTodayRecords[sortedTodayRecords.length - 1];
            
            console.log(`📊 관리자 현재 상태 판별:`, {
                직원ID: employeeId,
                오늘기록수: todayRecords.length,
                마지막기록: lastRecord,
                시간: lastRecord.time,
                상태: lastRecord.status
            });
            
            if (lastRecord.status === '출근') {
                currentStatus = '근무 중';
                currentStatusColor = '#10b981';
            } else if (lastRecord.status === '퇴근') {
                currentStatus = '퇴근 완료';
                currentStatusColor = '#3b82f6';
            } else if (lastRecord.status === '결석') {
                currentStatus = '결석';
                currentStatusColor = '#d97706';
            }
        }
    }
    
    return {
        attendanceDays,
        absentDays,
        totalHours,
        avgHours,
        totalWorkTimeFormatted,
        avgWorkTimeFormatted,
        // 오늘의 상세 정보
        todayFirstCheckIn,
        todayLastCheckOut,
        todayWorkTime,
        currentStatus,
        currentStatusColor
    };
}

// 관리자용 시간표 그리드 생성
function generateAdminScheduleGrid(weekDays, workingPeriods) {
    const startHour = 0;
    const endHour = 23; // 23:30까지 표시 (24:00 = 00:00)
    const timeSlots = [];
    
    for (let hour = startHour; hour <= endHour; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
            const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
            timeSlots.push(timeString);
        }
    }
    
    // 24:00 (자정) 추가
    timeSlots.push('24:00');
    
    let html = '';
    
    timeSlots.forEach(timeSlot => {
        html += '<div class="time-row">';
        html += `<div class="time-cell">${timeSlot}</div>`;
        
        weekDays.forEach(date => {
            const isWorking = isTimeSlotWorking(timeSlot, workingPeriods[date]);
            let cellClass = isWorking ? 'working' : 'absent';
            
            // 🕐 현재 시간대 강조 표시 (오늘 날짜이고 현재 시간대이면서, 해당 날짜에 근무 기록이 있을 때만)
            const today = getLocalDateStr();
            const now = new Date();
            const currentHour = now.getHours();
            const currentMinute = now.getMinutes();
            const currentTimeSlot = `${currentHour.toString().padStart(2, '0')}:${Math.floor(currentMinute / 30) * 30 === 0 ? '00' : '30'}`;
            
            if (date === today && timeSlot === currentTimeSlot) {
                const periodsForDay = Array.isArray(workingPeriods[date]) ? workingPeriods[date] : [];
                if (periodsForDay.length > 0) {
                    cellClass += ' current-time';
                }
            }
            
            html += `<div class="schedule-cell ${cellClass}" data-date="${date}" data-time="${timeSlot}"></div>`;
        });
        
        html += '</div>';
    });
    
    return html;
}

// 달력 관련 전역 변수
let currentCalendarDate = new Date();
let currentCalendarEmployee = null;

// 일일 근무시간 달력 생성
function generateWorkHoursCalendar(employee) {
    console.log('🗓️ generateWorkHoursCalendar 함수 호출됨:', employee);
    currentCalendarEmployee = employee;
    const calendarContainer = document.getElementById('workHoursCalendar');
    
    if (!calendarContainer) {
        console.error('❌ workHoursCalendar 요소를 찾을 수 없습니다!');
        console.log('🔍 현재 DOM에서 workHoursCalendar 검색 결과:', document.querySelector('#workHoursCalendar'));
        return;
    }
    
    console.log('✅ workHoursCalendar 요소 찾음:', calendarContainer);
    
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    
    // 달력 제목 업데이트
    const titleElement = document.querySelector('.calendar-title');
    if (titleElement) {
        titleElement.textContent = `📅 ${year}년 ${month + 1}월 일일 근무시간`;
    }
    
    // 달력 그리드 생성
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay()); // 일요일부터 시작
    
    let html = '';
    
    // 요일 헤더 (주별 합계 컬럼 추가)
    const dayHeaders = ['일', '월', '화', '수', '목', '금', '토', '주별 합계'];
    dayHeaders.forEach(day => {
        html += `<div class="calendar-day-header">${day}</div>`;
    });
    
    // 달력 날짜들
    const currentDate = new Date(startDate);
    
    // 로컬 시간대로 오늘 날짜 계산
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    for (let week = 0; week < 6; week++) {
        let weeklyTotalMinutes = 0; // 주별 총 근무시간(분)
        
        for (let day = 0; day < 7; day++) {
            // 로컬 시간대로 날짜 문자열 생성
            const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
            const isCurrentMonth = currentDate.getMonth() === month;
            const isToday = dateStr === todayStr;
            
            // 해당 날짜의 근무시간 계산 (분 단위 정확 계산)
            const workMinutes = calculateDailyWorkMinutes(employee.id, dateStr);
            weeklyTotalMinutes += workMinutes; // 주별 합계에 추가
            
            let dayClass = 'calendar-day';
            if (!isCurrentMonth) dayClass += ' other-month';
            if (isToday) dayClass += ' today';
            
            let workHoursClass = 'calendar-work-hours no-work';
            let workHoursText = '0시 0분';
            
            if (workMinutes > 0) {
                // 시 분 형식으로 표시 (분 단위 정확)
                workHoursText = formatWorkingTime(workMinutes);
                
                if (workMinutes >= 8 * 60) {
                    workHoursClass = 'calendar-work-hours full-work';
                } else if (workMinutes >= 4 * 60) {
                    workHoursClass = 'calendar-work-hours partial-work';
                } else {
                    workHoursClass = 'calendar-work-hours minimal-work';
                }
            }
            
            html += `
                <div class="${dayClass}" data-date="${dateStr}">
                    <div class="calendar-day-number">${currentDate.getDate()}</div>
                    <div class="${workHoursClass}">${workHoursText}</div>
                </div>
            `;
            
            currentDate.setDate(currentDate.getDate() + 1);
        }
        
        // 주별 합계 컬럼 추가
        let weeklyClass = 'calendar-weekly-total';
        if (weeklyTotalMinutes >= 30 * 60) {
            weeklyClass += ' full-week';
        } else if (weeklyTotalMinutes >= 10 * 60) {
            weeklyClass += ' partial-week';
        } else {
            weeklyClass += ' low-week';
        }
        
        html += `
            <div class="${weeklyClass}">
                <div class="weekly-total-label">주합계</div>
                <div class="weekly-total-hours">${formatWorkingTime(weeklyTotalMinutes)}</div>
            </div>
        `;
    }
    
    calendarContainer.innerHTML = html;
    console.log('✅ 달력 HTML 설정 완료, 생성된 HTML 길이:', html.length);
    console.log('📅 달력 내용 미리보기:', html.substring(0, 200) + '...');
}

// 특정 날짜의 일일 근무시간 계산
function calculateDailyWorkHours(employeeId, dateStr) {
    const dayRecords = attendanceRecords.filter(record => 
        record.employeeId === employeeId && record.date === dateStr
    );
    
    console.log(`⏰ calculateDailyWorkHours(${employeeId}, ${dateStr}):`, {
        전체기록수: attendanceRecords.length,
        해당일기록수: dayRecords.length,
        해당일기록: dayRecords
    });
    
    if (dayRecords.length === 0) return 0;
    
    // 출근/퇴근 기록을 시간순으로 정렬
    const sortedRecords = dayRecords.sort((a, b) => a.time.localeCompare(b.time));
    console.log('📋 시간순 정렬된 기록:', sortedRecords);
    
    let totalMinutes = 0;
    let checkInTime = null;
    
    sortedRecords.forEach(record => {
        if (record.status === '출근') {
            checkInTime = record.time;
            console.log(`🕐 출근 시간 설정: ${checkInTime}`);
        } else if (record.status === '퇴근' && checkInTime) {
            const checkIn = new Date(`2000-01-01 ${checkInTime}`);
            const checkOut = new Date(`2000-01-01 ${record.time}`);
            const diffMinutes = (checkOut - checkIn) / (1000 * 60);
            totalMinutes += diffMinutes;
            
            console.log(`🕕 근무시간 계산: ${checkInTime} ~ ${record.time} = ${diffMinutes}분`);
            
            checkInTime = null;
        }
    });
    
    // 30분 단위로 반올림 (0.5시간 단위)
    const totalHours = Math.round(totalMinutes / 30) * 0.5;
    console.log(`🎯 최종 결과: ${totalMinutes}분 = ${totalHours}시간 (30분 단위)`);
    
    return totalHours; // 30분 단위로 반올림
}

// 특정 날짜의 일일 근무시간 계산 (정확한 분 단위, 반올림 없음)
function calculateDailyWorkMinutes(employeeId, dateStr) {
    const dayRecords = attendanceRecords.filter(record => 
        record.employeeId === employeeId && record.date === dateStr
    );
    if (dayRecords.length === 0) return 0;
    const sortedRecords = dayRecords.sort((a, b) => a.time.localeCompare(b.time));
    let totalMinutes = 0;
    let checkInTime = null;
    sortedRecords.forEach(record => {
        if (record.status === '출근') {
            checkInTime = record.time;
        } else if (record.status === '퇴근' && checkInTime) {
            const checkIn = new Date(`2000-01-01 ${checkInTime}`);
            const checkOut = new Date(`2000-01-01 ${record.time}`);
            const diffMinutes = (checkOut - checkIn) / (1000 * 60);
            totalMinutes += diffMinutes;
            checkInTime = null;
        }
    });
    return Math.max(0, Math.round(totalMinutes));
}

// 달력 월 변경 (관리자용)
function changeCalendarMonth(direction) {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + direction);
    if (currentCalendarEmployee) {
        generateWorkHoursCalendar(currentCalendarEmployee);
    }
}

// 마이페이지 시간표 생성 (관리자용과 동일한 로직 사용)
function generateMyPageSchedule() {
    const scheduleGrid = document.getElementById('scheduleGrid');
    if (!scheduleGrid || !currentEmployee) return;
    
    // 이번 주 날짜 계산 (관리자용과 동일한 로직)
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay()); // 이번 주 일요일
    
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
        const day = new Date(weekStart);
        day.setDate(weekStart.getDate() + i);
        weekDays.push(day.toISOString().split('T')[0]);
    }
    
    // 해당 직원의 이번 주 기록 가져오기 (관리자용과 동일한 로직)
    const weekRecords = attendanceRecords.filter(record => {
        return record.employeeId === currentEmployee.id && 
               weekDays.includes(record.date);
    });
    
    // 각 날짜별 근무 시간대 계산 (관리자용과 동일한 함수 사용)
    const workingPeriods = {};
    weekDays.forEach(date => {
        const dayRecords = weekRecords.filter(r => r.date === date);
        workingPeriods[date] = calculateWorkingPeriods(dayRecords);
    });
    
    // 시간표 그리드 생성 (관리자용과 동일한 함수 사용)
    const scheduleHTML = generateAdminScheduleGrid(weekDays, workingPeriods);
    
    scheduleGrid.innerHTML = scheduleHTML;
}

// 마이페이지 달력 관련 전역 변수
let myPageCalendarDate = new Date();

// 마이페이지 일일 근무시간 달력 생성 (관리자와 동일한 디자인)
function generateMyPageWorkHoursCalendar(employee) {
    const calendarContainer = document.getElementById('myPageWorkHoursCalendar');
    if (!calendarContainer) return;
    
    // employee가 전달되지 않으면 currentEmployee 사용
    const targetEmployee = employee || currentEmployee;
    if (!targetEmployee) return;
    
    console.log('📅 마이페이지 달력 생성 (주별 합계 포함):', targetEmployee.name);
    
    const year = myPageCalendarDate.getFullYear();
    const month = myPageCalendarDate.getMonth();
    
    // 달력 제목 업데이트
    const titleElement = document.querySelector('.calendar-section .calendar-title');
    if (titleElement) {
        titleElement.textContent = `📅 ${year}년 ${month + 1}월 일일 근무시간`;
    }
    
    // 달력 그리드 생성
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay()); // 일요일부터 시작
    
    let html = '';
    
    // 요일 헤더 (주별 합계 컬럼 추가 - 관리자와 동일)
    const dayHeaders = ['일', '월', '화', '수', '목', '금', '토', '주별 합계'];
    dayHeaders.forEach(day => {
        html += `<div class="calendar-day-header">${day}</div>`;
    });
    
    // 달력 날짜들
    const currentDate = new Date(startDate);
    
    // 로컬 시간대로 오늘 날짜 계산 (마이페이지용)
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    for (let week = 0; week < 6; week++) {
        let weeklyTotalMinutes = 0; // 주별 총 근무시간(분)
        
        for (let day = 0; day < 7; day++) {
            // 로컬 시간대로 날짜 문자열 생성 (마이페이지용)
            const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
            const isCurrentMonth = currentDate.getMonth() === month;
            const isToday = dateStr === todayStr;
            
            // 해당 날짜의 근무시간 계산 (분 단위 정확 계산)
            const workMinutes = calculateDailyWorkMinutes(targetEmployee.id, dateStr);
            weeklyTotalMinutes += workMinutes; // 주별 합계에 추가
            
            let dayClass = 'calendar-day';
            if (!isCurrentMonth) dayClass += ' other-month';
            if (isToday) dayClass += ' today';
            
            let workHoursClass = 'calendar-work-hours no-work';
            let workHoursText = '0시 0분';
            
            if (workMinutes > 0) {
                // 시 분 형식으로 표시 (마이페이지, 분 단위 정확)
                workHoursText = formatWorkingTime(workMinutes);
                
                if (workMinutes >= 8 * 60) {
                    workHoursClass = 'calendar-work-hours full-work';
                } else if (workMinutes >= 4 * 60) {
                    workHoursClass = 'calendar-work-hours partial-work';
                } else {
                    workHoursClass = 'calendar-work-hours minimal-work';
                }
            }
            
            html += `
                <div class="${dayClass}" data-date="${dateStr}">
                    <div class="calendar-day-number">${currentDate.getDate()}</div>
                    <div class="${workHoursClass}">${workHoursText}</div>
                </div>
            `;
            
            currentDate.setDate(currentDate.getDate() + 1);
        }
        
        // 주별 합계 컬럼 추가 (분 단위 기준)
        let weeklyTotalClass = 'calendar-weekly-total';
        if (weeklyTotalMinutes >= 40 * 60) {
            weeklyTotalClass += ' full-week';
        } else if (weeklyTotalMinutes >= 20 * 60) {
            weeklyTotalClass += ' partial-week';
        } else {
            weeklyTotalClass += ' low-week';
        }
        
        html += `
            <div class="${weeklyTotalClass}">
                <div class="weekly-total-label">합계</div>
                <div class="weekly-total-hours">${formatWorkingTime(weeklyTotalMinutes)}</div>
            </div>
        `;
    }
    
    calendarContainer.innerHTML = html;
}

// 마이페이지 달력 월 변경
function changeMyPageCalendarMonth(direction) {
    myPageCalendarDate.setMonth(myPageCalendarDate.getMonth() + direction);
    if (currentEmployee) {
        generateMyPageWorkHoursCalendar(currentEmployee);
    }
}

// 상태 메시지 표시
function showStatus(message, type = 'info') {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type} show`;
    
    setTimeout(() => {
        statusMessage.classList.remove('show');
    }, 3000);
}

// 자동 퇴근 처리 관련 함수들
let autoCheckoutInterval = null;
let lastCheckedDate = null;

// 미완료 출근 기록 감지 (퇴근 기록이 없는 출근)
function findIncompleteCheckIns(targetDate = null) {
    const checkDate = targetDate || getLocalDateStr();
    const incompleteRecords = [];
    
    // 모든 직원의 해당 날짜 기록 확인
    const allEmployees = [...new Set(attendanceRecords.map(record => record.employeeId))];
    
    allEmployees.forEach(employeeId => {
        const dayRecords = attendanceRecords.filter(record => 
            record.employeeId === employeeId && record.date === checkDate
        );
        
        if (dayRecords.length === 0) return;
        
        // 시간순 정렬
        const sortedRecords = dayRecords.sort((a, b) => a.time.localeCompare(b.time));
        
        // 마지막 기록이 출근인 경우 (퇴근 기록이 없음)
        const lastRecord = sortedRecords[sortedRecords.length - 1];
        if (lastRecord.status === '출근') {
            incompleteRecords.push({
                employeeId: employeeId,
                employeeName: lastRecord.employeeName,
                checkInTime: lastRecord.time,
                date: checkDate,
                location: lastRecord.location
            });
        }
    });
    
    console.log(`🔍 미완료 출근 기록 감지 (${checkDate}):`, incompleteRecords);
    return incompleteRecords;
}

// 자동 퇴근 처리 실행
function processAutoCheckout(incompleteRecord) {
    const autoCheckoutTime = '23:59:59';
    
    // 자동 퇴근 기록 생성
    const autoCheckoutRecord = {
        employeeId: incompleteRecord.employeeId,
        employeeName: incompleteRecord.employeeName,
        status: '퇴근',
        date: incompleteRecord.date,
        time: autoCheckoutTime,
        location: incompleteRecord.location + ' (자동퇴근)',
        workingHours: '자동계산'
    };
    
    // 기록 추가
    attendanceRecords.push(autoCheckoutRecord);
    
    // 로컬스토리지 저장
    saveToLocalStorage();
    
    // API 동기화 (있는 경우)
    if (typeof syncToAPI === 'function') {
        syncToAPI();
    }
    
    console.log(`🤖 자동 퇴근 처리 완료:`, {
        직원: incompleteRecord.employeeName,
        출근시간: incompleteRecord.checkInTime,
        자동퇴근시간: autoCheckoutTime,
        날짜: incompleteRecord.date
    });
    
    return autoCheckoutRecord;
}

// 자정 체크 및 자동 퇴근 실행
function checkMidnightAutoCheckout() {
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().split(' ')[0];
    
    // 자정(00:00:xx) 체크 (1분 이내)
    if (currentTime.startsWith('00:00') && lastCheckedDate !== currentDate) {
        console.log('🕛 자정 감지! 자동 퇴근 처리 시작...');
        
        // 어제 날짜 계산
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        // 어제의 미완료 출근 기록 찾기
        const incompleteRecords = findIncompleteCheckIns(yesterdayStr);
        
        if (incompleteRecords.length > 0) {
            console.log(`🚨 ${incompleteRecords.length}명의 미완료 출근 기록 발견!`);
            
            // 각 미완료 기록에 대해 자동 퇴근 처리
            incompleteRecords.forEach(record => {
                const autoRecord = processAutoCheckout(record);
                console.log(`✅ ${record.employeeName} 자동 퇴근 완료`);
            });
            
            // 화면 업데이트
            if (currentEmployee) {
                updateMyPageData();
            }
            if (currentView === 'admin') {
                updateAdminDashboard();
            }
            
            // 알림 표시
            if (typeof showStatus === 'function') {
                showStatus(`${incompleteRecords.length}명의 자동 퇴근 처리 완료`, 'success');
            }
        } else {
            console.log('✅ 미완료 출근 기록 없음');
        }
        
        lastCheckedDate = currentDate;
    }
}

// 자동 퇴근 모니터링 시작
function startAutoCheckoutMonitoring() {
    if (autoCheckoutInterval) {
        clearInterval(autoCheckoutInterval);
    }
    // 자동 퇴근 비활성화: 모니터링을 시작하지 않음
    autoCheckoutInterval = null;
    console.log('🛑 자동 퇴근 모니터링이 비활성화되었습니다.');
}

// 자동 퇴근 모니터링 중지
function stopAutoCheckoutMonitoring() {
    if (autoCheckoutInterval) {
        clearInterval(autoCheckoutInterval);
        autoCheckoutInterval = null;
        console.log('🛑 자동 퇴근 모니터링 중지');
    }
}

// 테스트용: 수동으로 자동 퇴근 처리 실행
function testAutoCheckout(targetDate = null) {
    const testDate = targetDate || getLocalDateStr();
    console.log(`🧪 자동 퇴근 테스트 실행 (${testDate})`);
    
    const incompleteRecords = findIncompleteCheckIns(testDate);
    
    if (incompleteRecords.length > 0) {
        console.log(`🚨 테스트: ${incompleteRecords.length}명의 미완료 출근 기록 발견!`);
        
        incompleteRecords.forEach(record => {
            const autoRecord = processAutoCheckout(record);
            console.log(`✅ 테스트: ${record.employeeName} 자동 퇴근 완료`);
        });
        
        // 화면 업데이트
        if (currentEmployee) {
            updateMyPageData();
        }
        if (currentView === 'admin') {
            updateAdminDashboard();
        }
        
        showStatus(`테스트: ${incompleteRecords.length}명의 자동 퇴근 처리 완료`, 'success');
        return incompleteRecords.length;
    } else {
        console.log('✅ 테스트: 미완료 출근 기록 없음');
        showStatus('테스트: 미완료 출근 기록이 없습니다', 'info');
        return 0;
    }
}

// 개발자 도구용: 자동 퇴근 상태 확인
function checkAutoCheckoutStatus() {
    console.log('🔍 자동 퇴근 시스템 상태:');
    console.log('- 모니터링 활성화:', autoCheckoutInterval !== null);
    console.log('- 마지막 체크 날짜:', lastCheckedDate);
    console.log('- 현재 시간:', new Date().toLocaleString());
    
    // 오늘과 어제의 미완료 기록 확인 (로컬 기준)
    const today = getLocalDateStr();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = getLocalDateStr(yesterday);
    
    const todayIncomplete = findIncompleteCheckIns(today);
    const yesterdayIncomplete = findIncompleteCheckIns(yesterdayStr);
    
    console.log(`- 오늘 미완료 기록: ${todayIncomplete.length}개`);
    console.log(`- 어제 미완료 기록: ${yesterdayIncomplete.length}개`);
    
    return {
        monitoring: autoCheckoutInterval !== null,
        lastChecked: lastCheckedDate,
        todayIncomplete: todayIncomplete.length,
        yesterdayIncomplete: yesterdayIncomplete.length
    };
}

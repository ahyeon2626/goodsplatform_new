// API 클라이언트 - 서버와 통신하는 함수들
class ApiClient {
    constructor() {
        this.baseUrl = window.location.origin + window.location.pathname.replace('index.html', '') + 'backend/api.php';
        this.fallbackToLocalStorage = true; // 서버 연결 실패 시 localStorage 사용
    }

    // API 요청 함수
    async request(path, options = {}) {
        const url = `backend/api.php?path=${path}&_t=${Date.now()}`;
        
        const config = {
            method: options.method || 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0',
                ...options.headers
            }
        };
        
        if (options.body) {
            config.body = options.body;
        }
        
        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                let errorMessage = `HTTP error! status: ${response.status}`;
                
                // 상태 코드별 상세 메시지
                switch (response.status) {
                    case 403:
                        errorMessage = '서버에서 요청을 거부했습니다. 권한을 확인해주세요.';
                        break;
                    case 404:
                        errorMessage = 'API 엔드포인트를 찾을 수 없습니다.';
                        break;
                    case 500:
                        errorMessage = '서버 내부 오류가 발생했습니다.';
                        break;
                }
                
                throw new Error(errorMessage);
            }
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'API 요청 실패');
            }
            
            return data;
        } catch (error) {
            console.error('API 요청 실패:', error);
            
            // localStorage 폴백 처리 (조용히 처리)
            if (this.handleLocalStorageFallback) {
                return this.handleLocalStorageFallback(path, options);
            }
            
            throw error;
        }
    }

    // localStorage 폴백 처리
    handleLocalStorageFallback(path, options) {
        const method = options.method || 'GET';
        
        // sync 경로 처리 추가
        if (path === 'sync' || path.startsWith('sync')) {
            return this.handleSyncLocal(method, options.body);
        }
        
        switch (path) {
            case 'employees':
                return this.handleEmployeesLocal(method, options.body);
            case 'attendance':
                return this.handleAttendanceLocal(method, options.body);
            case 'school-location':
                return this.handleSchoolLocationLocal(method, options.body);
            case 'admin':
                return this.handleAdminLocal(method, options.body);
            default:
                console.warn('지원하지 않는 API 경로:', path);
                return null;
        }
    }

    // 직원 관리 API
    async getEmployees() {
        const response = await this.request('employees');
        return response.data || response; // data 필드가 있으면 사용, 없으면 전체 응답
    }

    async addEmployee(employee) {
        return await this.request('employees', {
            method: 'POST',
            body: JSON.stringify(employee)
        });
    }

    async deleteEmployee(employeeId) {
        try {
            // 먼저 DELETE 메서드 시도
            return await this.request('employees', {
                method: 'DELETE',
                body: JSON.stringify({ id: employeeId })
            });
        } catch (error) {
            // DELETE가 실패하면 POST로 재시도
            console.log('DELETE 실패, POST로 재시도:', error.message);
            return await this.request('employees', {
                method: 'POST',
                body: JSON.stringify({ 
                    action: 'delete',
                    id: employeeId 
                })
            });
        }
    }

    // 출퇴근 기록 API
    async getAttendanceRecords(filters = {}) {
        const params = new URLSearchParams();
        if (filters.date) params.append('date', filters.date);
        if (filters.employee_id) params.append('employee_id', filters.employee_id);
        if (filters.status) params.append('status', filters.status);
        
        const path = params.toString() ? `attendance&${params.toString()}` : 'attendance';
        const response = await this.request(path);
        return response.data || response; // data 필드가 있으면 사용, 없으면 전체 응답
    }

    async addAttendanceRecord(record) {
        return await this.request('attendance', { 
            method: 'POST',
            body: JSON.stringify(record)
        });
    }

    // 학교 위치 API
    async getSchoolLocation() {
        const response = await this.request('school-location');
        return response.data || response; // data 필드가 있으면 사용, 없으면 전체 응답
    }

    async setSchoolLocation(location) {
        return await this.request('school-location', {
            method: 'POST',
            body: JSON.stringify(location)
        });
    }

    // 관리자 인증 API
    async checkAdminExists() {
        return await this.request('admin');
    }

    async setupAdmin(adminData) {
        return await this.request('admin', {
            method: 'POST',
            body: JSON.stringify({ action: 'setup', ...adminData })
        });
    }

    async loginAdmin(credentials) {
        return await this.request('admin', {
            method: 'POST',
            body: JSON.stringify({ action: 'login', ...credentials })
        });
    }

    // 데이터 동기화 API
    async syncLocalData() {
        try {
            const localData = {
                employees: JSON.parse(localStorage.getItem('employees') || '[]'),
                attendanceRecords: JSON.parse(localStorage.getItem('attendanceRecords') || '[]'),
                schoolLocation: JSON.parse(localStorage.getItem('schoolLocation') || '{"lat": 36.35466966999793, "lng": 127.42084980011032, "radius": 500}')
            };

            // 로컬 데이터가 있는 경우에만 동기화 시도
            if (localData.employees.length > 0 || localData.attendanceRecords.length > 0) {
                console.log('🔄 로컬 데이터 동기화 시작...');
                
                await this.request('sync', {
                    method: 'POST',
                    body: JSON.stringify(localData)
                });
                
                // 동기화 성공 시 localStorage 백업
                localStorage.setItem('lastSync', new Date().toISOString());
                console.log('✅ 데이터 동기화 완료');
                
                return true;
            } else {
                console.log('📝 동기화할 로컬 데이터가 없습니다.');
                return true;
            }
            
        } catch (error) {
            console.warn('⚠️ 데이터 동기화 실패 (계속 진행):', error.message);
            // 동기화 실패는 치명적이지 않으므로 계속 진행
            return false;
        }
    }

    // localStorage 폴백 함수들
    handleEmployeesLocal(method, body) {
        const employees = JSON.parse(localStorage.getItem('employees') || '[]');
        
        switch (method) {
            case 'GET':
                return employees;
            case 'POST':
                const newEmployee = JSON.parse(body);
                const existingIndex = employees.findIndex(emp => emp.id === newEmployee.id);
                if (existingIndex >= 0) {
                    employees[existingIndex] = { ...employees[existingIndex], ...newEmployee };
                } else {
                    employees.push(newEmployee);
                }
                localStorage.setItem('employees', JSON.stringify(employees));
                return null;
            case 'DELETE':
                const { id } = JSON.parse(body);
                const filteredEmployees = employees.filter(emp => emp.id !== id);
                localStorage.setItem('employees', JSON.stringify(filteredEmployees));
                return null;
        }
    }

    handleAttendanceLocal(method, body) {
        const records = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
        
        switch (method) {
            case 'GET':
                return records;
            case 'POST':
                const newRecord = JSON.parse(body);
                console.log('📝 [API Client] localStorage 폴백으로 출퇴근 기록 저장:', newRecord);
                
                // API 형식을 localStorage 형식으로 변환
                const localRecord = {
                    employeeId: newRecord.employee_id,
                    employeeName: newRecord.employee_name,
                    date: newRecord.date,
                    time: newRecord.time,
                    status: newRecord.status,
                    location: newRecord.location_type,
                    coordinates: newRecord.gps_coordinates,
                    workingHours: newRecord.working_hours || '0시 0분'
                };
                
                records.push(localRecord);
                localStorage.setItem('attendanceRecords', JSON.stringify(records));
                console.log('✅ [API Client] localStorage 폴백 저장 완료:', localRecord);
                return null;
        }
    }

    handleSchoolLocationLocal(method, body) {
        const defaultLocation = { lat: 36.35466966999793, lng: 127.42084980011032, radius: 500 };
        
        switch (method) {
            case 'GET':
                const location = JSON.parse(localStorage.getItem('schoolLocation') || JSON.stringify(defaultLocation));
                // API 형식으로 변환
                return {
                    latitude: location.lat,
                    longitude: location.lng,
                    allowed_radius: location.radius
                };
            case 'POST':
                const newLocation = JSON.parse(body);
                // localStorage 형식으로 변환
                const localLocation = {
                    lat: newLocation.latitude,
                    lng: newLocation.longitude,
                    radius: newLocation.allowed_radius
                };
                localStorage.setItem('schoolLocation', JSON.stringify(localLocation));
                return null;
        }
    }

    handleAdminLocal(method, body) {
        switch (method) {
            case 'GET':
                const adminExists = localStorage.getItem('adminData') !== null;
                return { admin_exists: adminExists };
            case 'POST':
                const data = JSON.parse(body);
                if (data.action === 'setup') {
                    const adminData = {
                        id: data.admin_id,
                        password: data.password,
                        created_at: new Date().toISOString()
                    };
                    localStorage.setItem('adminData', JSON.stringify(adminData));
                    return { authenticated: true };
                } else if (data.action === 'login') {
                    const adminData = JSON.parse(localStorage.getItem('adminData') || '{}');
                    const isValid = adminData.id === data.admin_id && adminData.password === data.password;
                    return { authenticated: isValid };
                }
        }
    }

    // Sync 폴백 처리
    handleSyncLocal(method, body) {
        if (method === 'POST') {
            // 로컬 동기화는 조용히 성공 처리
            return { success: true, message: '로컬 모드에서 실행 중입니다.' };
        }
        return null;
    }
}

// 전역 API 클라이언트 인스턴스
const apiClient = new ApiClient();

// 페이지 로드 시 데이터 동기화 시도
document.addEventListener('DOMContentLoaded', async function() {
    // 동기화는 백그라운드에서 실행하고 실패해도 계속 진행
    apiClient.syncLocalData().catch(error => {
        console.warn('동기화 실패, 로컬 모드로 실행됩니다:', error.message);
    });
});

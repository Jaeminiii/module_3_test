import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터 - JWT 토큰 추가
api.interceptors.request.use(
  (config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 응답 인터셉터 - 에러 처리
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // 인증 에러 - 로그인 페이지로 리다이렉트
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            window.location.href = '/login';
          }
          break;
        case 403:
          console.error('접근 권한이 없습니다.');
          break;
        case 404:
          console.error('요청한 리소스를 찾을 수 없습니다.');
          break;
        case 500:
          console.error('서버 에러가 발생했습니다.');
          break;
        default:
          console.error('알 수 없는 에러가 발생했습니다.');
      }
    } else if (error.request) {
      console.error('네트워크 에러가 발생했습니다.');
    }
    return Promise.reject(error);
  }
);

// ============ 로그 API ============

// 로그 목록 조회
export const getLogs = async (params = {}) => {
  const response = await api.get('/logs', { params });
  return response.data;
};

// 로그 상세 조회
export const getLog = async (id) => {
  const response = await api.get(`/logs/${id}`);
  return response.data;
};

// 로그 생성
export const createLog = async (data) => {
  const response = await api.post('/logs', data);
  return response.data;
};

// ============ 사용자 API ============

// 사용자 목록 조회
export const getUsers = async (params = {}) => {
  const response = await api.get('/users', { params });
  return response.data;
};

// 사용자 상세 조회
export const getUser = async (id) => {
  const response = await api.get(`/users/${id}`);
  return response.data;
};

// 사용자 생성
export const createUser = async (data) => {
  const response = await api.post('/users', data);
  return response.data;
};

// ============ 로그 통계 API ============

// 대시보드 요약 통계
export const getLogsSummary = async (hours = 24) => {
  const response = await api.get('/logs/stats/summary', { params: { hours } });
  return response.data;
};

// 액션별 통계
export const getStatsByAction = async (hours = 24) => {
  const response = await api.get('/logs/stats/by-action', { params: { hours } });
  return response.data;
};

// 심각도별 통계
export const getStatsBySeverity = async (hours = 24) => {
  const response = await api.get('/logs/stats/by-severity', { params: { hours } });
  return response.data;
};

// 프로토콜별 통계
export const getStatsByProtocol = async (hours = 24) => {
  const response = await api.get('/logs/stats/by-protocol', { params: { hours } });
  return response.data;
};

// IP별 통계
export const getStatsByIP = async (hours = 24, limit = 10, ipType = 'source') => {
  const response = await api.get('/logs/stats/by-ip', { params: { hours, limit, ip_type: ipType } });
  return response.data;
};

// 시간대별 통계
export const getStatsTimeline = async (hours = 24, interval = 'hour') => {
  const response = await api.get('/logs/stats/timeline', { params: { hours, interval } });
  return response.data;
};

// ============ 알림 설정 API ============

// 알림 설정 목록 조회
export const getAlerts = async (params = {}) => {
  const response = await api.get('/settings/alerts', { params });
  return response.data;
};

// 알림 설정 상세 조회
export const getAlert = async (id) => {
  const response = await api.get(`/settings/alerts/${id}`);
  return response.data;
};

// 알림 설정 생성
export const createAlert = async (data) => {
  const response = await api.post('/settings/alerts', data);
  return response.data;
};

export default api;

'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalLogs: 0,
    blockedCount: 0,
    allowedCount: 0,
    criticalAlerts: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // API 연결 후 실제 데이터로 교체
      // const response = await api.get('/v1/logs/stats');
      // setStats(response.data);

      // 임시 데모 데이터
      setTimeout(() => {
        setStats({
          totalLogs: 15234,
          blockedCount: 3421,
          allowedCount: 11813,
          criticalAlerts: 12,
        });
        setLoading(false);
      }, 500);
    } catch (error) {
      console.error('통계 로딩 실패:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500">로딩 중...</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">대시보드</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="text-gray-500 text-sm mb-2">전체 로그</div>
          <div className="text-3xl font-bold text-primary-600">{stats.totalLogs.toLocaleString()}</div>
        </div>

        <div className="card">
          <div className="text-gray-500 text-sm mb-2">차단된 요청</div>
          <div className="text-3xl font-bold text-red-600">{stats.blockedCount.toLocaleString()}</div>
        </div>

        <div className="card">
          <div className="text-gray-500 text-sm mb-2">허용된 요청</div>
          <div className="text-3xl font-bold text-green-600">{stats.allowedCount.toLocaleString()}</div>
        </div>

        <div className="card">
          <div className="text-gray-500 text-sm mb-2">긴급 알림</div>
          <div className="text-3xl font-bold text-orange-600">{stats.criticalAlerts}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">최근 활동</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-gray-600">비정상 접근 탐지</span>
              <span className="text-sm text-gray-400">2분 전</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-gray-600">포트 스캔 시도 차단</span>
              <span className="text-sm text-gray-400">15분 전</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-gray-600">DDoS 공격 탐지</span>
              <span className="text-sm text-gray-400">1시간 전</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">시스템 상태</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-gray-600">CPU 사용률</span>
                <span className="text-sm font-medium">45%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-primary-600 h-2 rounded-full" style={{ width: '45%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-gray-600">메모리 사용률</span>
                <span className="text-sm font-medium">62%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-primary-600 h-2 rounded-full" style={{ width: '62%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-gray-600">디스크 사용률</span>
                <span className="text-sm font-medium">78%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-orange-500 h-2 rounded-full" style={{ width: '78%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

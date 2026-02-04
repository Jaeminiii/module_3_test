'use client';

import { useState, useEffect } from 'react';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddRule, setShowAddRule] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // API 연결 후 실제 데이터로 교체
      // const [alertsRes, rulesRes] = await Promise.all([
      //   api.get('/v1/alerts'),
      //   api.get('/v1/alert-rules'),
      // ]);
      // setAlerts(alertsRes.data);
      // setRules(rulesRes.data);

      // 임시 데모 데이터
      setTimeout(() => {
        setAlerts([
          {
            id: 1,
            timestamp: '2024-02-04 15:30:22',
            severity: 'critical',
            message: 'DDoS 공격 탐지 - 10초간 5000개 이상의 요청',
            source: '203.142.88.22',
            resolved: false,
          },
          {
            id: 2,
            timestamp: '2024-02-04 15:25:10',
            severity: 'warning',
            message: '비정상적인 포트 스캔 시도',
            source: '172.16.0.88',
            resolved: true,
          },
          {
            id: 3,
            timestamp: '2024-02-04 15:20:45',
            severity: 'info',
            message: '관리자 로그인 성공',
            source: '192.168.1.100',
            resolved: true,
          },
        ]);

        setRules([
          {
            id: 1,
            name: 'DDoS 공격 탐지',
            condition: '10초간 5000개 이상의 요청',
            action: '즉시 차단 및 알림',
            enabled: true,
          },
          {
            id: 2,
            name: '포트 스캔 탐지',
            condition: '1분간 10개 이상의 포트 접근',
            action: '알림 발송',
            enabled: true,
          },
          {
            id: 3,
            name: 'SSH 무차별 대입 공격',
            condition: '5분간 5회 이상 로그인 실패',
            action: 'IP 차단 및 알림',
            enabled: false,
          },
        ]);

        setLoading(false);
      }, 500);
    } catch (error) {
      console.error('알림 데이터 로딩 실패:', error);
      setLoading(false);
    }
  };

  const toggleRule = (id) => {
    setRules(
      rules.map((rule) =>
        rule.id === id ? { ...rule, enabled: !rule.enabled } : rule
      )
    );
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800';
      case 'warning':
        return 'bg-orange-100 text-orange-800';
      case 'info':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">알림 설정</h1>
        <button
          onClick={() => setShowAddRule(true)}
          className="btn-primary"
        >
          + 새 규칙 추가
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="card">
          <div className="text-gray-500 text-sm mb-2">전체 알림</div>
          <div className="text-3xl font-bold text-gray-900">{alerts.length}</div>
        </div>
        <div className="card">
          <div className="text-gray-500 text-sm mb-2">미해결 알림</div>
          <div className="text-3xl font-bold text-red-600">
            {alerts.filter((a) => !a.resolved).length}
          </div>
        </div>
        <div className="card">
          <div className="text-gray-500 text-sm mb-2">활성 규칙</div>
          <div className="text-3xl font-bold text-green-600">
            {rules.filter((r) => r.enabled).length}
          </div>
        </div>
      </div>

      <div className="card mb-6">
        <h2 className="text-xl font-semibold mb-4">최근 알림</h2>
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-lg border ${
                alert.resolved ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${getSeverityColor(
                        alert.severity
                      )}`}
                    >
                      {alert.severity.toUpperCase()}
                    </span>
                    <span className="text-sm text-gray-500">{alert.timestamp}</span>
                    {alert.resolved && (
                      <span className="text-xs text-green-600 font-medium">해결됨</span>
                    )}
                  </div>
                  <p className="text-gray-900 font-medium mb-1">{alert.message}</p>
                  <p className="text-sm text-gray-600">출발지: {alert.source}</p>
                </div>
                {!alert.resolved && (
                  <button className="btn-secondary text-sm">해결</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">알림 규칙</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  규칙 이름
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  조건
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  액션
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  상태
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  작업
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rules.map((rule) => (
                <tr key={rule.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {rule.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{rule.condition}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{rule.action}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => toggleRule(rule.id)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        rule.enabled ? 'bg-primary-600' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          rule.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button className="text-primary-600 hover:text-primary-800 mr-3">
                      수정
                    </button>
                    <button className="text-red-600 hover:text-red-800">삭제</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

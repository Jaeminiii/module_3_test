'use client';

import { useState, useEffect } from 'react';

export default function AnalyticsPage() {
  const [stats, setStats] = useState({
    topBlockedIPs: [],
    protocolDistribution: [],
    hourlyTraffic: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      // API 연결 후 실제 데이터로 교체
      // const response = await api.get('/v1/analytics');
      // setStats(response.data);

      // 임시 데모 데이터
      setTimeout(() => {
        setStats({
          topBlockedIPs: [
            { ip: '203.142.88.22', count: 145 },
            { ip: '172.16.0.88', count: 98 },
            { ip: '192.168.1.250', count: 67 },
            { ip: '10.0.0.99', count: 45 },
            { ip: '172.20.0.100', count: 32 },
          ],
          protocolDistribution: [
            { protocol: 'HTTP', count: 5234 },
            { protocol: 'HTTPS', count: 8901 },
            { protocol: 'SSH', count: 567 },
            { protocol: 'FTP', count: 234 },
            { protocol: 'TCP', count: 1298 },
          ],
          hourlyTraffic: Array.from({ length: 24 }, (_, i) => ({
            hour: `${i}:00`,
            allowed: Math.floor(Math.random() * 1000) + 200,
            blocked: Math.floor(Math.random() * 300) + 50,
          })),
        });
        setLoading(false);
      }, 500);
    } catch (error) {
      console.error('분석 데이터 로딩 실패:', error);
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
      <h1 className="text-3xl font-bold mb-6">로그 분석</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">가장 많이 차단된 IP</h2>
          <div className="space-y-3">
            {stats.topBlockedIPs.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-gray-600 font-mono">{item.ip}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-red-600 h-2 rounded-full"
                      style={{ width: `${(item.count / stats.topBlockedIPs[0].count) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-700 w-12 text-right">
                    {item.count}회
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">프로토콜별 분포</h2>
          <div className="space-y-3">
            {stats.protocolDistribution.map((item, index) => {
              const total = stats.protocolDistribution.reduce((sum, p) => sum + p.count, 0);
              const percentage = ((item.count / total) * 100).toFixed(1);
              return (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-gray-600 font-medium w-20">{item.protocol}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-40 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-700 w-20 text-right">
                      {item.count.toLocaleString()} ({percentage}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">시간대별 트래픽</h2>
        <div className="text-sm text-gray-500 mb-4">
          최근 24시간 동안의 허용/차단 트래픽 추이
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-full h-64 flex items-end space-x-1">
            {stats.hourlyTraffic.map((item, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div className="w-full flex flex-col items-center space-y-1">
                  <div
                    className="w-full bg-green-500 rounded-t"
                    style={{ height: `${(item.allowed / 1200) * 200}px` }}
                    title={`허용: ${item.allowed}`}
                  ></div>
                  <div
                    className="w-full bg-red-500"
                    style={{ height: `${(item.blocked / 1200) * 200}px` }}
                    title={`차단: ${item.blocked}`}
                  ></div>
                </div>
                {index % 3 === 0 && (
                  <div className="text-xs text-gray-500 mt-2">{item.hour}</div>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 flex justify-center space-x-6">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-sm text-gray-600">허용</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm text-gray-600">차단</span>
          </div>
        </div>
      </div>
    </div>
  );
}

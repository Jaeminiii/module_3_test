'use client';

import { useState, useEffect } from 'react';
import { getLogsSummary, getStatsTimeline, getStatsByIP, getLogs } from '@/lib/api';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [topIPs, setTopIPs] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState(72); // 기본 72시간

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // 병렬로 데이터 가져오기
      const [summaryData, timelineData, ipData, logsData] = await Promise.all([
        getLogsSummary(timeRange),
        getStatsTimeline(timeRange, 'hour'),
        getStatsByIP(timeRange, 5, 'source'),
        getLogs({ limit: 5 }),
      ]);

      setSummary(summaryData);
      setTimeline(timelineData.data);
      setTopIPs(ipData.data);
      setRecentLogs(logsData);
      setLoading(false);
    } catch (err) {
      console.error('대시보드 데이터 로딩 실패:', err);
      setError('데이터를 불러오는데 실패했습니다.');
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '-';
    const date = new Date(timestamp);
    return date.toLocaleString('ko-KR');
  };

  const getActionBadge = (action) => {
    const badges = {
      ALLOW: 'bg-green-100 text-green-800',
      DENY: 'bg-red-100 text-red-800',
      DROP: 'bg-red-100 text-red-800',
      REJECT: 'bg-orange-100 text-orange-800',
    };
    return badges[action] || 'bg-gray-100 text-gray-800';
  };

  const getSeverityBadge = (severity) => {
    const badges = {
      INFO: 'bg-blue-100 text-blue-800',
      WARNING: 'bg-yellow-100 text-yellow-800',
      CRITICAL: 'bg-red-100 text-red-800',
    };
    return badges[severity] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex items-center space-x-2">
          <svg className="animate-spin h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-gray-500">대시보드 로딩 중...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-red-500 mb-4">{error}</div>
          <button onClick={fetchDashboardData} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">대시보드</h1>
        <div className="flex items-center space-x-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value={24}>최근 24시간</option>
            <option value={48}>최근 48시간</option>
            <option value={72}>최근 72시간</option>
            <option value={168}>최근 7일</option>
          </select>
          <button
            onClick={fetchDashboardData}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>새로고침</span>
          </button>
        </div>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-gray-500 text-sm mb-1">전체 로그</div>
              <div className="text-3xl font-bold text-blue-600">{summary?.total_logs?.toLocaleString() || 0}</div>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-gray-500 text-sm mb-1">차단된 요청</div>
              <div className="text-3xl font-bold text-red-600">{summary?.blocked_total?.toLocaleString() || 0}</div>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-gray-500 text-sm mb-1">허용된 요청</div>
              <div className="text-3xl font-bold text-green-600">{summary?.allowed_total?.toLocaleString() || 0}</div>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-gray-500 text-sm mb-1">긴급 알림</div>
              <div className="text-3xl font-bold text-orange-600">{summary?.by_severity?.CRITICAL || 0}</div>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* 액션/심각도 분포 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">액션별 분포</h2>
          <div className="space-y-3">
            {summary?.by_action && Object.entries(summary.by_action).map(([action, count]) => (
              <div key={action} className="flex items-center">
                <span className={`w-20 px-2 py-1 text-xs font-semibold rounded ${getActionBadge(action)}`}>
                  {action}
                </span>
                <div className="flex-1 mx-3 bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${action === 'ALLOW' ? 'bg-green-500' : 'bg-red-500'}`}
                    style={{ width: `${summary.total_logs > 0 ? (count / summary.total_logs) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="w-12 text-right text-sm text-gray-600">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">심각도별 분포</h2>
          <div className="space-y-3">
            {summary?.by_severity && Object.entries(summary.by_severity).map(([severity, count]) => (
              <div key={severity} className="flex items-center">
                <span className={`w-20 px-2 py-1 text-xs font-semibold rounded ${getSeverityBadge(severity)}`}>
                  {severity}
                </span>
                <div className="flex-1 mx-3 bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      severity === 'CRITICAL' ? 'bg-red-500' : severity === 'WARNING' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${summary.total_logs > 0 ? (count / summary.total_logs) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="w-12 text-right text-sm text-gray-600">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top IP & 최근 로그 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Top 5 출발지 IP</h2>
          <div className="space-y-3">
            {topIPs.map((item, index) => (
              <div key={item.ip} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center space-x-3">
                  <span className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-xs font-medium text-gray-600">
                    {index + 1}
                  </span>
                  <span className="font-mono text-sm">{item.ip}</span>
                </div>
                <span className="text-sm font-medium text-gray-600">{item.count}건</span>
              </div>
            ))}
            {topIPs.length === 0 && (
              <div className="text-center text-gray-500 py-4">데이터가 없습니다.</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">최근 로그</h2>
          <div className="space-y-3">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center space-x-3">
                  <span className={`px-2 py-1 text-xs font-semibold rounded ${getActionBadge(log.action)}`}>
                    {log.action}
                  </span>
                  <span className="font-mono text-sm">{log.source_ip}</span>
                </div>
                <span className="text-xs text-gray-500">{formatTimestamp(log.timestamp)}</span>
              </div>
            ))}
            {recentLogs.length === 0 && (
              <div className="text-center text-gray-500 py-4">데이터가 없습니다.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

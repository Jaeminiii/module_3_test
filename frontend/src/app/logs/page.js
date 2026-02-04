'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function LogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    level: 'all',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      // API 연결 후 실제 데이터로 교체
      // const response = await api.get('/v1/logs', { params: filters });
      // setLogs(response.data);

      // 임시 데모 데이터
      setTimeout(() => {
        setLogs([
          {
            id: 1,
            timestamp: '2024-02-04 15:30:22',
            source_ip: '192.168.1.100',
            dest_ip: '10.0.0.50',
            port: 443,
            action: 'ALLOW',
            protocol: 'TCP',
            message: '정상 트래픽',
          },
          {
            id: 2,
            timestamp: '2024-02-04 15:29:45',
            source_ip: '172.16.0.88',
            dest_ip: '10.0.0.50',
            port: 22,
            action: 'BLOCK',
            protocol: 'TCP',
            message: 'SSH 접근 시도 차단',
          },
          {
            id: 3,
            timestamp: '2024-02-04 15:28:10',
            source_ip: '192.168.1.150',
            dest_ip: '10.0.0.100',
            port: 80,
            action: 'ALLOW',
            protocol: 'HTTP',
            message: '웹 접근 허용',
          },
          {
            id: 4,
            timestamp: '2024-02-04 15:27:33',
            source_ip: '203.142.88.22',
            dest_ip: '10.0.0.50',
            port: 3389,
            action: 'BLOCK',
            protocol: 'TCP',
            message: 'RDP 공격 시도 차단',
          },
          {
            id: 5,
            timestamp: '2024-02-04 15:26:18',
            source_ip: '192.168.1.200',
            dest_ip: '10.0.0.200',
            port: 443,
            action: 'ALLOW',
            protocol: 'HTTPS',
            message: '정상 트래픽',
          },
        ]);
        setLoading(false);
      }, 500);
    } catch (error) {
      console.error('로그 로딩 실패:', error);
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
  };

  const handleSearch = () => {
    fetchLogs();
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
      <h1 className="text-3xl font-bold mb-6">로그 조회</h1>

      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            name="search"
            placeholder="IP 주소 또는 메시지 검색"
            className="input"
            value={filters.search}
            onChange={handleFilterChange}
          />

          <select
            name="level"
            className="input"
            value={filters.level}
            onChange={handleFilterChange}
          >
            <option value="all">모든 액션</option>
            <option value="allow">허용</option>
            <option value="block">차단</option>
          </select>

          <input
            type="date"
            name="startDate"
            className="input"
            value={filters.startDate}
            onChange={handleFilterChange}
          />

          <button onClick={handleSearch} className="btn-primary">
            검색
          </button>
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  시간
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  출발지 IP
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  목적지 IP
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  포트
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  프로토콜
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  액션
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  메시지
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {log.timestamp}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {log.source_ip}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {log.dest_ip}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {log.port}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {log.protocol}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        log.action === 'ALLOW'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{log.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-700">
            총 <span className="font-medium">{logs.length}</span>개의 로그
          </div>
          <div className="flex space-x-2">
            <button className="btn-secondary">이전</button>
            <button className="btn-secondary">다음</button>
          </div>
        </div>
      </div>
    </div>
  );
}

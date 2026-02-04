'use client';

import { useState, useEffect } from 'react';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddUser, setShowAddUser] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      // API 연결 후 실제 데이터로 교체
      // const response = await api.get('/v1/users');
      // setUsers(response.data);

      // 임시 데모 데이터
      setTimeout(() => {
        setUsers([
          {
            id: 1,
            name: '관리자',
            email: 'admin@example.com',
            role: 'admin',
            status: 'active',
            lastLogin: '2024-02-04 15:30:22',
          },
          {
            id: 2,
            name: '김철수',
            email: 'kim@example.com',
            role: 'operator',
            status: 'active',
            lastLogin: '2024-02-04 14:20:10',
          },
          {
            id: 3,
            name: '이영희',
            email: 'lee@example.com',
            role: 'viewer',
            status: 'active',
            lastLogin: '2024-02-04 13:15:45',
          },
          {
            id: 4,
            name: '박민수',
            email: 'park@example.com',
            role: 'operator',
            status: 'inactive',
            lastLogin: '2024-02-01 09:30:00',
          },
        ]);
        setLoading(false);
      }, 500);
    } catch (error) {
      console.error('사용자 데이터 로딩 실패:', error);
      setLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    const roleConfig = {
      admin: { label: '관리자', color: 'bg-purple-100 text-purple-800' },
      operator: { label: '운영자', color: 'bg-blue-100 text-blue-800' },
      viewer: { label: '조회자', color: 'bg-gray-100 text-gray-800' },
    };
    const config = roleConfig[role] || roleConfig.viewer;
    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    return status === 'active' ? (
      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
        활성
      </span>
    ) : (
      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
        비활성
      </span>
    );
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
        <h1 className="text-3xl font-bold">사용자 관리</h1>
        <button
          onClick={() => setShowAddUser(true)}
          className="btn-primary"
        >
          + 사용자 추가
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="card">
          <div className="text-gray-500 text-sm mb-2">전체 사용자</div>
          <div className="text-3xl font-bold text-gray-900">{users.length}</div>
        </div>
        <div className="card">
          <div className="text-gray-500 text-sm mb-2">활성 사용자</div>
          <div className="text-3xl font-bold text-green-600">
            {users.filter((u) => u.status === 'active').length}
          </div>
        </div>
        <div className="card">
          <div className="text-gray-500 text-sm mb-2">관리자</div>
          <div className="text-3xl font-bold text-purple-600">
            {users.filter((u) => u.role === 'admin').length}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  이름
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  이메일
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  역할
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  상태
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  마지막 로그인
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  작업
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-medium">
                        {user.name.charAt(0)}
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{user.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{getRoleBadge(user.role)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(user.status)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.lastLogin}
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

      <div className="card mt-6">
        <h2 className="text-xl font-semibold mb-4">권한 설명</h2>
        <div className="space-y-3">
          <div className="flex items-start space-x-3">
            <div className="mt-1">{getRoleBadge('admin')}</div>
            <div>
              <p className="text-sm font-medium text-gray-900">관리자</p>
              <p className="text-sm text-gray-600">
                모든 기능에 대한 전체 접근 권한. 사용자 관리, 시스템 설정 변경 가능.
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="mt-1">{getRoleBadge('operator')}</div>
            <div>
              <p className="text-sm font-medium text-gray-900">운영자</p>
              <p className="text-sm text-gray-600">
                로그 조회, 알림 설정, 규칙 관리 가능. 사용자 관리 불가.
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="mt-1">{getRoleBadge('viewer')}</div>
            <div>
              <p className="text-sm font-medium text-gray-900">조회자</p>
              <p className="text-sm text-gray-600">
                읽기 전용 권한. 대시보드 및 로그 조회만 가능.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

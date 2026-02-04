import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LogsPage from '@/app/logs/page';
import api from '@/lib/api';

// Mock the API module
jest.mock('@/lib/api');

describe('LogsPage', () => {
  const mockLogs = [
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
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render page title', async () => {
    render(<LogsPage />);
    await waitFor(() => {
      expect(screen.getByText('로그 조회')).toBeInTheDocument();
    });
  });

  it('should show loading state initially', () => {
    render(<LogsPage />);
    expect(screen.getByText('로딩 중...')).toBeInTheDocument();
  });

  it('should render filter inputs', async () => {
    render(<LogsPage />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText('IP 주소 또는 메시지 검색')).toBeInTheDocument();
    });

    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '검색' })).toBeInTheDocument();
  });

  it('should render logs after loading', async () => {
    render(<LogsPage />);

    await waitFor(() => {
      expect(screen.getByText('192.168.1.100')).toBeInTheDocument();
      expect(screen.getByText('172.16.0.88')).toBeInTheDocument();
    });
  });

  it('should display log table headers', async () => {
    render(<LogsPage />);

    await waitFor(() => {
      expect(screen.getByText('시간')).toBeInTheDocument();
    });

    expect(screen.getByText('출발지 IP')).toBeInTheDocument();
    expect(screen.getByText('목적지 IP')).toBeInTheDocument();
    expect(screen.getByText('포트')).toBeInTheDocument();
    expect(screen.getByText('프로토콜')).toBeInTheDocument();
    expect(screen.getByText('액션')).toBeInTheDocument();
    expect(screen.getByText('메시지')).toBeInTheDocument();
  });

  it('should display correct log data in table', async () => {
    render(<LogsPage />);

    await waitFor(() => {
      expect(screen.getByText('192.168.1.100')).toBeInTheDocument();
    });

    expect(screen.getAllByText('10.0.0.50').length).toBeGreaterThan(0);
    expect(screen.getAllByText('443').length).toBeGreaterThan(0);
    expect(screen.getAllByText('TCP').length).toBeGreaterThan(0);
    expect(screen.getAllByText('정상 트래픽').length).toBeGreaterThan(0);
  });

  it('should display ALLOW action with green styling', async () => {
    render(<LogsPage />);

    await waitFor(() => {
      const allowBadges = screen.getAllByText('ALLOW');
      expect(allowBadges[0]).toHaveClass('bg-green-100');
      expect(allowBadges[0]).toHaveClass('text-green-800');
    });
  });

  it('should display BLOCK action with red styling', async () => {
    render(<LogsPage />);

    await waitFor(() => {
      expect(screen.getAllByText('BLOCK').length).toBeGreaterThan(0);
    });

    const blockBadges = screen.getAllByText('BLOCK');
    expect(blockBadges[0]).toHaveClass('bg-red-100');
    expect(blockBadges[0]).toHaveClass('text-red-800');
  });

  it('should update search filter on input change', async () => {
    const user = userEvent.setup();
    render(<LogsPage />);

    await waitFor(() => {
      expect(screen.queryByText('로딩 중...')).not.toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('IP 주소 또는 메시지 검색');
    await user.type(searchInput, '192.168');

    expect(searchInput).toHaveValue('192.168');
  });

  it('should update level filter on select change', async () => {
    const user = userEvent.setup();
    render(<LogsPage />);

    await waitFor(() => {
      expect(screen.queryByText('로딩 중...')).not.toBeInTheDocument();
    });

    const levelSelect = screen.getByRole('combobox');
    await user.selectOptions(levelSelect, 'allow');

    expect(levelSelect).toHaveValue('allow');
  });

  it('should display total log count', async () => {
    render(<LogsPage />);

    await waitFor(() => {
      expect(screen.getByText(/총/)).toBeInTheDocument();
      expect(screen.getByText(/개의 로그/)).toBeInTheDocument();
    });
  });

  it('should render pagination buttons', async () => {
    render(<LogsPage />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: '이전' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '다음' })).toBeInTheDocument();
    });
  });

  it('should show hover effect on table rows', async () => {
    const { container } = render(<LogsPage />);

    await waitFor(() => {
      const rows = container.querySelectorAll('tbody tr');
      expect(rows.length).toBeGreaterThan(0);
      expect(rows[0]).toHaveClass('hover:bg-gray-50');
    });
  });

  it('should handle filter form submission', async () => {
    render(<LogsPage />);

    await waitFor(() => {
      expect(screen.queryByText('로딩 중...')).not.toBeInTheDocument();
    });

    const searchButton = screen.getByRole('button', { name: '검색' });
    fireEvent.click(searchButton);

    // fetchLogs should be called again
    await waitFor(() => {
      expect(screen.getByText('192.168.1.100')).toBeInTheDocument();
    });
  });

  it('should render filter options correctly', async () => {
    render(<LogsPage />);

    await waitFor(() => {
      expect(screen.queryByText('로딩 중...')).not.toBeInTheDocument();
    });

    const levelSelect = screen.getByRole('combobox');
    expect(levelSelect).toHaveTextContent('모든 액션');

    const options = levelSelect.querySelectorAll('option');
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveTextContent('모든 액션');
    expect(options[1]).toHaveTextContent('허용');
    expect(options[2]).toHaveTextContent('차단');
  });
});

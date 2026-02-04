import { render, screen } from '@testing-library/react';
import Sidebar from '@/components/layout/Sidebar';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  usePathname: jest.fn(() => '/'),
}));

describe('Sidebar Component', () => {
  beforeEach(() => {
    // Reset mock before each test
    const { usePathname } = require('next/navigation');
    usePathname.mockReturnValue('/');
  });

  it('should render all navigation items', () => {
    render(<Sidebar />);

    expect(screen.getByText('대시보드')).toBeInTheDocument();
    expect(screen.getByText('로그 조회')).toBeInTheDocument();
    expect(screen.getByText('로그 분석')).toBeInTheDocument();
    expect(screen.getByText('알림 설정')).toBeInTheDocument();
    expect(screen.getByText('사용자 관리')).toBeInTheDocument();
  });

  it('should render all navigation links with correct hrefs', () => {
    render(<Sidebar />);

    expect(screen.getByRole('link', { name: /대시보드/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /로그 조회/i })).toHaveAttribute('href', '/logs');
    expect(screen.getByRole('link', { name: /로그 분석/i })).toHaveAttribute('href', '/analytics');
    expect(screen.getByRole('link', { name: /알림 설정/i })).toHaveAttribute('href', '/alerts');
    expect(screen.getByRole('link', { name: /사용자 관리/i })).toHaveAttribute('href', '/users');
  });

  it('should have correct sidebar styling', () => {
    const { container } = render(<Sidebar />);

    const sidebar = container.querySelector('aside');
    expect(sidebar).toHaveClass('w-64');
    expect(sidebar).toHaveClass('bg-gray-900');
    expect(sidebar).toHaveClass('text-white');
  });

  it('should render application title', () => {
    render(<Sidebar />);

    const title = screen.getByText('Firewall Monitor');
    expect(title).toBeInTheDocument();
    expect(title).toHaveClass('text-xl');
    expect(title).toHaveClass('font-bold');
  });

  it('should render version information', () => {
    render(<Sidebar />);

    expect(screen.getByText('버전 0.1.0')).toBeInTheDocument();
    expect(screen.getByText('© 2024 Firewall Monitor')).toBeInTheDocument();
  });

  it('should highlight active navigation item', () => {
    const { usePathname } = require('next/navigation');
    usePathname.mockReturnValue('/logs');

    render(<Sidebar />);

    const logsLink = screen.getByRole('link', { name: /로그 조회/i });
    expect(logsLink).toHaveClass('bg-primary-600');
    expect(logsLink).toHaveClass('text-white');
  });

  it('should show inactive styling for non-active items', () => {
    const { usePathname } = require('next/navigation');
    usePathname.mockReturnValue('/');

    render(<Sidebar />);

    const logsLink = screen.getByRole('link', { name: /로그 조회/i });
    expect(logsLink).toHaveClass('text-gray-300');
    expect(logsLink).not.toHaveClass('bg-primary-600');
  });

  it('should render icons for all menu items', () => {
    const { container } = render(<Sidebar />);

    const svgIcons = container.querySelectorAll('svg');
    expect(svgIcons.length).toBe(5); // 5 menu items
  });
});

import { render, screen } from '@testing-library/react';
import Header from '@/components/layout/Header';

describe('Header Component', () => {
  it('should render header title', () => {
    render(<Header />);

    const title = screen.getByText('방화벽 로그 모니터링');
    expect(title).toBeInTheDocument();
  });

  it('should display user name', () => {
    render(<Header />);

    const userName = screen.getByText('관리자');
    expect(userName).toBeInTheDocument();
  });

  it('should render user avatar with first letter', () => {
    render(<Header />);

    const avatar = screen.getByText('관');
    expect(avatar).toBeInTheDocument();
    expect(avatar).toHaveClass('bg-primary-600');
  });

  it('should render notification bell button', () => {
    render(<Header />);

    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBe(2); // User profile button and notification button

    // Check for SVG bell icon
    const { container } = render(<Header />);
    const bellIcon = container.querySelector('svg');
    expect(bellIcon).toBeInTheDocument();
  });

  it('should have correct header styling', () => {
    const { container } = render(<Header />);

    const header = container.querySelector('header');
    expect(header).toHaveClass('bg-white');
    expect(header).toHaveClass('border-b');
  });

  it('should render user profile button', () => {
    render(<Header />);

    const profileButtons = screen.getAllByRole('button');
    expect(profileButtons.length).toBeGreaterThan(0);
  });
});

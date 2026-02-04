import './globals.css';
import AuthLayout from '@/components/layout/AuthLayout';

export const metadata = {
  title: '방화벽 로그 모니터링',
  description: '방화벽 로그 모니터링 웹 어드민 페이지',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <AuthLayout>
          {children}
        </AuthLayout>
      </body>
    </html>
  );
}

import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Persona Press Tester',
  description: 'Test press releases against synthetic personas',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50">{children}</body>
    </html>
  );
}

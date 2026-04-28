import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'What A Menu - เว็บสุ่มเมนูอาหารเย็นกวนประสาท',
  description: 'เว็บสุ่มเมนูอาหารเย็นที่จะทำให้คุณหงุดหงิดและขำไปพร้อมๆ กัน',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body className="antialiased">{children}</body>
    </html>
  );
}

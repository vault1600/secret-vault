export const metadata = {
  title: 'الخزنة السرية',
  description: 'خمن الرمز السري وافتح الخزنة',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ margin: 0, backgroundColor: '#0b0d10', color: '#f5f5f5', fontFamily: 'sans-serif' }}>
        {children}
      </body>
    </html>
  );
}

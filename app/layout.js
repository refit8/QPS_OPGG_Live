// Next.js requires a root layout. The portal itself lives in public/ and does not use React.
export const metadata = { title: 'Olympic and Paralympic Games Accommodation Portal' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

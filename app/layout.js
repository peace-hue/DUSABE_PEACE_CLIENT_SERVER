
import "./globals.css";

export const metadata = {
  title: "Dusabe Peace",
  description: "My Next.js website",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

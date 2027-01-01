import type { Metadata } from "next";
import { Onest } from "next/font/google";
import { ThemeProvider } from "./context/ThemeContext";
import Navbar from "./components/Navbar/Navbar";
import { THEME_SCRIPT } from "./libs/themeScript";
import "./globals.css";
import Footer from "./components/Footer";
import AuthContext from "./context/AuthContext";
import ToastProvider from "./context/ToastProvider";
import ReactQueryProvider from "./context/ReactQueryProvider";

const onest = Onest({ subsets: ["latin"], variable: "--font-onest" });

export const metadata: Metadata = {
  title: "Oh-Shift",
  description: "Plan your team's shifts on one board, from sunrise to close.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={onest.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <ThemeProvider>
          <AuthContext>
            <ReactQueryProvider>
              <ToastProvider />
              <div className="flex min-h-dvh flex-col">
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
              </div>
            </ReactQueryProvider>
          </AuthContext>
        </ThemeProvider>
      </body>
    </html>
  );
}

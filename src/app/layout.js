// src/app/layout.js
import './globals.css';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import { AuthProvider } from '@/context/AuthContext';
import { Merriweather, Montserrat } from "next/font/google"
import { Toaster } from 'sonner';

export const metadata = {
  title: {
    default: 'Aureum Sky',
    template: '%s | Aureum Sky',
  },
  description: 'Aureum Sky — Suites privadas en altitud. Vuelos de ultra lujo con chef Michelin, traslados en helicóptero y silencio absoluto.',
};

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["300", "400", "500","600", "700"], // ajusta según lo que uses
  variable: "--font-merriweather",
})

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "600", "700"], // ajusta según lo que uses
  variable: "--font-montserrat",
})

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={`bg-brand-bg font-sans ${merriweather.variable} ${montserrat.variable}`}>
        {/* Envolvemos toda la app en el AuthProvider */}
        <AuthProvider>
          <Navbar />
          <main className="max-w-6xl mx-auto mt-[10vh]">
            {children}
          </main>
          <SiteFooter />
          <Toaster
            position="top-center"
            richColors
            toastOptions={{
              classNames: {
                toast: 'font-sans rounded-none border border-brand-border shadow-elevated',
                title: 'text-body font-medium',
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
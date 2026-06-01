// src/app/layout.js
import './globals.css';
import Navbar from '@/components/Navbar';
import { AuthProvider } from '@/context/AuthContext';
import { Merriweather, Montserrat } from "next/font/google"

export const metadata = {
  title: 'AeroApp - Vuelos',
  description: 'Proyecto académico de aerolínea',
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
      <body className="bg-[#fafaf9] ${merriweather.variable} ${montserrat.variable}">
        {/* Envolvemos toda la app en el AuthProvider */}
        <AuthProvider>
          <Navbar />
          <main className="max-w-6xl mx-auto mt-[10vh]">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
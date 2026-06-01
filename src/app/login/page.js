"use client";

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Login() {
  const router = useRouter();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isRegistering) {
        const { error } = await supabase.auth.signUp({ 
          email, 
          password,
          options: {
            data: { nombres, apellidos }
          }
        });

        if (error) throw error;
        alert("¡Registro exitoso! Revisa tu correo o inicia sesión directamente.");
        setIsRegistering(false); 
        
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push('/');
      }
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[80vh] flex flex-col md:flex-row bg-[#FAFAFA]">
      
      {/* 1. LADO IZQUIERDO: IMAGEN EDITORIAL */}
      <div className="hidden md:flex md:w-1/2 relative bg-white overflow-hidden">
        {/* Aquí usaremos una imagen de una ventana de avión, o una suite de lujo */}
        <div className="absolute inset-0 bg-[url('/login-premium.jpg')] bg-cover bg-center opacity-70 hover:scale-105 transition-transform duration-[10s] ease-out"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-blue-50/80 via-yellow-50/20 to-transparent"></div>
        
        {/* Texto sobre la imagen */}
        <div className="absolute bottom-16 left-16 right-16 z-10">
          <div className="text-[10px] tracking-[0.35em] uppercase text-yellow-500 mb-4 font-bold">
            Acceso Privado
          </div>
          <h2 className="font-serif text-[42px] font-light text-black leading-tight mb-4">
            Su santuario <em className="italic text-yellow-500/90">le espera.</em>
          </h2>
          <p className="text-gray-300 text-sm font-light tracking-wide max-w-sm">
            Gestione sus itinerarios globales, reserve servicios de guante blanco y acceda a privilegios reservados solo para miembros.
          </p>
        </div>
      </div>

      {/* 2. LADO DERECHO: FORMULARIO MINIMALISTA */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 sm:p-16 lg:p-24 relative">
        
        {/* Botón sutil para volver al inicio */}
        <Link href="/" className="absolute top-10 right-10 text-[10px] tracking-[0.2em] uppercase text-gray-400 hover:text-yellow-600 transition-colors font-bold">
          ✕ Cerrar
        </Link>

        <div className="w-full max-w-md">
          
          <header className="mb-12">
            <h1 className="font-serif text-[36px] font-light text-black leading-none mb-3">
              {isRegistering ? 'Únete a la élite' : 'Bienvenido'}
            </h1>
            <p className="text-gray-500 text-[14px]">
              {isRegistering 
                ? 'Cree su perfil para acceder a nuestra colección de suites.' 
                : 'Ingrese sus credenciales para continuar.'}
            </p>
          </header>
          
          <form onSubmit={handleAuth} className="space-y-8">
            
            {isRegistering && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="relative group">
                  <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Nombres</label>
                  <input type="text" required value={nombres} onChange={(e) => setNombres(e.target.value)} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[15px] outline-none focus:border-yellow-600 transition-colors" />
                </div>
                <div className="relative group">
                  <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Apellidos</label>
                  <input type="text" required value={apellidos} onChange={(e) => setApellidos(e.target.value)} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[15px] outline-none focus:border-yellow-600 transition-colors" />
                </div>
              </div>
            )}

            <div className="relative group">
              <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Correo Electrónico</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[15px] outline-none focus:border-yellow-600 transition-colors" />
            </div>
            
            <div className="relative group">
              <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 flex justify-between group-focus-within:text-yellow-600 transition-colors">
                Contraseña
                {!isRegistering && <span className="text-gray-400 hover:text-yellow-600 cursor-pointer font-normal lowercase tracking-normal">¿Olvidó su contraseña?</span>}
              </label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[15px] outline-none focus:border-yellow-600 transition-colors" />
            </div>

            <div className="pt-4">
              <button type="submit" disabled={loading} className="w-full bg-blue-950 text-white font-sans text-[11px] tracking-[0.25em] uppercase font-bold py-5 rounded-none hover:bg-blue-900 transition-colors flex justify-center items-center gap-3">
                {loading ? 'Procesando...' : isRegistering ? 'Crear Perfil Premium' : 'Ingresar a mi cuenta'}
                {!loading && <span className="text-lg leading-none">→</span>}
              </button>
            </div>
          </form>

          <div className="mt-12 text-center border-t border-gray-200 pt-8">
            <p className="text-[12px] text-gray-500 mb-2">
              {isRegistering ? '¿Ya forma parte de nuestra comunidad?' : '¿Aún no tiene un perfil?'}
            </p>
            <button onClick={() => setIsRegistering(!isRegistering)} className="text-[10px] tracking-[0.15em] uppercase text-black font-bold hover:text-yellow-600 transition-colors border-b border-black hover:border-yellow-600 pb-1">
              {isRegistering ? 'Iniciar sesión' : 'Solicitar acceso'}
            </button>
          </div>

        </div>
      </div>
    </main>
  );
}
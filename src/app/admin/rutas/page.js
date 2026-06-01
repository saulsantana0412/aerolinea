"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function AdminVuelos() {
  const { rol, loading: authLoading } = useAuth();
  const router = useRouter();

  const [vuelos, setVuelos] = useState([]);
  const [aeropuertos, setAeropuertos] = useState([]);
  const [aeronaves, setAeronaves] = useState([]);

  const [vueloEditando, setVueloEditando] = useState(null);

  const [formData, setFormData] = useState({
    origen_id: '', 
    destino_id: '', 
    aeronave_id: '',
    fecha_salida: '', 
    duracion_minutos: '', 
    tarifa_base: ''
  });

  const fetchData = async () => {
    const { data: vuelosData } = await supabase.from('v_buscador_vuelos').select('*').order('fecha_salida', { ascending: true });
    if (vuelosData) setVuelos(vuelosData);

    const { data: aeropuertosData } = await supabase.from('aeropuertos').select('id, codigo_iata, nombre');
    if (aeropuertosData) setAeropuertos(aeropuertosData);

    const { data: aeronavesData } = await supabase.from('aeronaves').select(`id, matricula, modelos_aeronave(modelo)`);
    if (aeronavesData) setAeronaves(aeronavesData);
  };

  useEffect(() => {
    if (!authLoading) {
      if (rol !== 1) router.push('/');
      else fetchData();
    }
  }, [rol, authLoading, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      origen_id: formData.origen_id,
      destino_id: formData.destino_id,
      aeronave_id: formData.aeronave_id,
      fecha_salida: new Date(formData.fecha_salida).toISOString(),
      duracion_minutos: Number(formData.duracion_minutos),
      tarifa_base: Number(formData.tarifa_base),
    };

    if (vueloEditando) {
      await supabase.from('vuelos').update(payload).eq('id', vueloEditando);
    } else {
      await supabase.from('vuelos').insert([payload]);
    }
    cancelarEdicion();
    fetchData();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Seguro que quieres borrar este itinerario de la flota?")) return;
    await supabase.from('vuelos').delete().eq('id', id);
    fetchData();
  };

  const handleEdit = async (vueloId) => {
    const { data: vueloReal } = await supabase.from('vuelos').select('*').eq('id', vueloId).single();
    if (vueloReal) {
      const formatFecha = (isoString) => new Date(isoString).toISOString().slice(0, 16);
      setFormData({
        origen_id: vueloReal.origen_id, 
        destino_id: vueloReal.destino_id,
        aeronave_id: vueloReal.aeronave_id, 
        fecha_salida: formatFecha(vueloReal.fecha_salida),
        duracion_minutos: vueloReal.duracion_minutos, 
        tarifa_base: vueloReal.tarifa_base
      });
      setVueloEditando(vueloId);
      // Hacer scroll suave hacia arriba para editar
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const cancelarEdicion = () => {
    setFormData({ origen_id: '', destino_id: '', aeronave_id: '', fecha_salida: '', duracion_minutos: '', tarifa_base: '' });
    setVueloEditando(null);
  };

  // Funciones de formateo elegante para el listado
  const formatearHora = (isoString) => new Date(isoString).toLocaleTimeString('es-ES', { hour: '2-digit', minute:'2-digit' });
  const formatearFecha = (isoString) => new Date(isoString).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <p className="text-[10px] tracking-[0.3em] uppercase text-gray-400 font-bold animate-pulse">Verificando credenciales de acceso...</p>
      </div>
    );
  }
  
  if (rol !== 1) return null;

  return (
    <main className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-6 md:px-12 lg:px-24">
      <div className="max-w-6xl mx-auto">
        
        {/* HEADER DEL PANEL */}
        <header className="mb-12">
          <div className="text-[10px] tracking-[0.35em] uppercase text-yellow-600 mb-3 font-semibold">Panel de Control</div>
          <h1 className="font-serif text-[clamp(32px,5vw,48px)] font-light text-black leading-none tracking-tight">
            Gestión de <em className="italic text-yellow-600">Flota</em>
          </h1>
        </header>

        {/* ÁREA DE FORMULARIO */}
        <div className="bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100 mb-16 relative overflow-hidden">
          {/* Acento visual superior */}
          <div className={`absolute top-0 left-0 w-full h-1 ${vueloEditando ? 'bg-yellow-500' : 'bg-blue-950'}`}></div>
          
          <h2 className="font-serif text-2xl text-black mb-8 border-b border-gray-100 pb-4">
            {vueloEditando ? 'Editar itinerario existente' : 'Programar nuevo itinerario'}
          </h2>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            
            <div className="relative group">
              <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Origen</label>
              <select required value={formData.origen_id} onChange={(e) => setFormData({ ...formData, origen_id: e.target.value })} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[14px] outline-none focus:border-yellow-600 transition-colors cursor-pointer">
                <option value="">Seleccione aeropuerto...</option>
                {aeropuertos.map(a => <option key={a.id} value={a.id}>{a.codigo_iata} - {a.nombre}</option>)}
              </select>
            </div>
            
            <div className="relative group">
              <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Destino</label>
              <select required value={formData.destino_id} onChange={(e) => setFormData({ ...formData, destino_id: e.target.value })} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[14px] outline-none focus:border-yellow-600 transition-colors cursor-pointer">
                <option value="">Seleccione aeropuerto...</option>
                {aeropuertos.map(a => <option key={a.id} value={a.id}>{a.codigo_iata} - {a.nombre}</option>)}
              </select>
            </div>
            
            <div className="relative group">
              <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Aeronave Asignada</label>
              <select required value={formData.aeronave_id} onChange={(e) => setFormData({ ...formData, aeronave_id: e.target.value })} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[14px] outline-none focus:border-yellow-600 transition-colors cursor-pointer">
                <option value="">Seleccione equipo...</option>
                {aeronaves.map(a => <option key={a.id} value={a.id}>{a.matricula} ({a.modelos_aeronave.modelo})</option>)}
              </select>
            </div>
            
            <div className="relative group">
              <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Fecha y Hora de Salida</label>
              <input type="datetime-local" required value={formData.fecha_salida} onChange={(e) => setFormData({ ...formData, fecha_salida: e.target.value })} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[14px] outline-none focus:border-yellow-600 transition-colors cursor-pointer" />
            </div>
            
            <div className="relative group">
              <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Duración Estimada (Minutos)</label>
              <input type="number" required value={formData.duracion_minutos} onChange={(e) => setFormData({ ...formData, duracion_minutos: e.target.value })} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[14px] outline-none focus:border-yellow-600 transition-colors" placeholder="Ej. 120" />
            </div>
            
            <div className="relative group">
              <label className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 font-bold mb-2 group-focus-within:text-yellow-600 transition-colors">Tarifa Base (USD)</label>
              <input type="number" required value={formData.tarifa_base} onChange={(e) => setFormData({ ...formData, tarifa_base: e.target.value })} className="w-full bg-transparent border-b border-gray-300 pb-2 text-black text-[14px] outline-none focus:border-yellow-600 transition-colors" placeholder="0.00" />
            </div>

            <div className="md:col-span-2 lg:col-span-3 flex justify-end items-center gap-6 mt-4 pt-4 border-t border-gray-50">
              {vueloEditando && (
                <button type="button" onClick={cancelarEdicion} className="text-[10px] tracking-[0.2em] uppercase font-bold text-gray-400 hover:text-black transition-colors">
                  Cancelar Edición
                </button>
              )}
              <button type="submit" className={`text-[11px] tracking-[0.2em] uppercase font-bold text-white px-8 py-4 rounded-none transition-colors ${vueloEditando ? 'bg-yellow-600 hover:bg-yellow-500' : 'bg-blue-950 hover:bg-blue-900'}`}>
                {vueloEditando ? 'Actualizar Itinerario' : 'Registrar Itinerario'}
              </button>
            </div>
          </form>
        </div>

        {/* LISTADO DE VUELOS PROGRAMADOS */}
        <div className="space-y-6">
          <h3 className="font-serif text-2xl text-black mb-6">Itinerarios Activos</h3>
          
          <div className="flex flex-col gap-4">
            {vuelos.map((vuelo) => (
              <div key={vuelo.vuelo_id} className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col lg:flex-row items-center gap-6">
                
                {/* ID del Vuelo */}
                <div className="w-full lg:w-32 flex flex-col text-center lg:text-left border-b lg:border-b-0 lg:border-r border-gray-100 pb-4 lg:pb-0 pr-0 lg:pr-6">
                  <span className="text-[9px] tracking-[0.2em] uppercase text-gray-400 mb-1 font-bold">Localizador</span>
                  <span className="font-serif text-xl text-black">{vuelo.numero_vuelo}</span>
                </div>

                {/* Ruta y Horario */}
                <div className="w-full lg:flex-1 flex items-center justify-between gap-4">
                  <div className="text-center lg:text-right flex-1">
                    <span className="block text-2xl font-light text-black mb-1">{formatearHora(vuelo.fecha_salida)}</span>
                    <span className="block text-sm font-bold text-gray-800">{vuelo.origen_iata}</span>
                    <span className="block text-xs text-gray-400">{formatearFecha(vuelo.fecha_salida)}</span>
                  </div>

                  <div className="flex flex-col items-center px-2 flex-1">
                    <span className="text-[9px] tracking-widest text-yellow-600 uppercase mb-2 text-center w-full whitespace-nowrap font-bold">
                      {vuelo.estado}
                    </span>
                    <div className="w-full h-px bg-gray-200 relative flex items-center justify-center">
                      <span className="absolute bg-white px-2 text-gray-400 text-sm">✈️</span>
                    </div>
                  </div>

                  <div className="text-center lg:text-left flex-1">
                    <span className="block text-2xl font-light text-black mb-1">{formatearHora(vuelo.fecha_llegada)}</span>
                    <span className="block text-sm font-bold text-gray-800">{vuelo.destino_iata}</span>
                    <span className="block text-xs text-gray-400">{formatearFecha(vuelo.fecha_llegada)}</span>
                  </div>
                </div>

                {/* Precio y Controles */}
                <div className="w-full lg:w-48 flex flex-row lg:flex-col items-center justify-between lg:justify-center lg:items-end border-t lg:border-t-0 lg:border-l border-gray-100 pt-4 lg:pt-0 pl-0 lg:pl-6 gap-4">
                  <div className="text-left lg:text-right">
                    <span className="block text-[9px] tracking-[0.2em] uppercase text-gray-400 mb-1">Tarifa</span>
                    <span className="text-xl font-light text-black">${Number(vuelo.tarifa_base).toLocaleString()}</span>
                  </div>
                  
                  <div className="flex gap-4">
                    <button onClick={() => handleEdit(vuelo.vuelo_id)} className="text-[10px] tracking-[0.1em] uppercase font-bold text-blue-600 hover:text-blue-800 transition-colors">
                      Editar
                    </button>
                    <button onClick={() => handleDelete(vuelo.vuelo_id)} className="text-[10px] tracking-[0.1em] uppercase font-bold text-red-500 hover:text-red-700 transition-colors">
                      Eliminar
                    </button>
                  </div>
                </div>

              </div>
            ))}
            
            {vuelos.length === 0 && (
              <div className="text-center py-12 text-gray-400 text-sm font-medium tracking-wide">
                No hay itinerarios programados en la base de datos.
              </div>
            )}
          </div>
        </div>

      </div>
    </main>
  );
}
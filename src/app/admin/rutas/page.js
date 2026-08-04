"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import FormField from '@/components/ui/FormField';
import LoadingState from '@/components/ui/LoadingState';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import PlaneIcon from '@/components/icons/PlaneIcon';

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

  // Contador de recargas: los handlers de CRUD lo incrementan para que el
  // efecto vuelva a consultar (así el efecto no llama setState directamente
  // a través de funciones externas, que dispara renders en cascada).
  const [version, setVersion] = useState(0);
  const recargar = () => setVersion((v) => v + 1);

  useEffect(() => {
    if (authLoading) return;
    if (rol !== 1) {
      router.push('/');
      return;
    }

    const fetchData = async () => {
      const { data: vuelosData } = await supabase.from('v_buscador_vuelos').select('*').order('fecha_salida', { ascending: true });
      if (vuelosData) setVuelos(vuelosData);

      const { data: aeropuertosData } = await supabase.from('aeropuertos').select('id, codigo_iata, nombre');
      if (aeropuertosData) setAeropuertos(aeropuertosData);

      const { data: aeronavesData } = await supabase.from('aeronaves').select(`id, matricula, modelos_aeronave(modelo)`);
      if (aeronavesData) setAeronaves(aeronavesData);
    };
    fetchData();
  }, [rol, authLoading, router, version]);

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
    recargar();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Seguro que quieres borrar este itinerario de la flota?")) return;
    await supabase.from('vuelos').delete().eq('id', id);
    recargar();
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
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const cancelarEdicion = () => {
    setFormData({ origen_id: '', destino_id: '', aeronave_id: '', fecha_salida: '', duracion_minutos: '', tarifa_base: '' });
    setVueloEditando(null);
  };

  const formatearHora = (isoString) => new Date(isoString).toLocaleTimeString('es-ES', { hour: '2-digit', minute:'2-digit' });
  const formatearFecha = (isoString) => new Date(isoString).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });

  if (authLoading) {
    return <LoadingState message="Verificando credenciales de acceso..." />;
  }
  
  if (rol !== 1) return null;

  return (
    <main className="min-h-screen bg-brand-bg pt-24 pb-16 px-md md:px-xl">
      <div className="max-w-6xl mx-auto">

        <PageHeader
          badge="Panel de Control"
          title="Gestión de Flota"
          titleEmphasis="Flota"
          actionText="Ver Dashboard"
          actionHref="/admin/dashboard"
        />

        {/* ÁREA DE FORMULARIO */}
        <Card padding="none" className="p-8 md:p-12 mb-16 relative overflow-hidden">
          <div className={`absolute top-0 left-0 w-full h-1 ${vueloEditando ? 'bg-brand-gold' : 'bg-brand-dark'}`}></div>

          <h2 className="font-serif text-h2 text-brand-dark mb-8 border-b border-brand-border pb-4">
            {vueloEditando ? 'Editar itinerario existente' : 'Programar nuevo itinerario'}
          </h2>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">

            <FormField
              label="Origen"
              name="origen"
              required
              value={formData.origen_id}
              onChange={(e) => setFormData({ ...formData, origen_id: e.target.value })}
              placeholder="Seleccione aeropuerto..."
              options={aeropuertos.map(a => ({ value: a.id, label: `${a.codigo_iata} - ${a.nombre}` }))}
            />

            <FormField
              label="Destino"
              name="destino"
              required
              value={formData.destino_id}
              onChange={(e) => setFormData({ ...formData, destino_id: e.target.value })}
              placeholder="Seleccione aeropuerto..."
              options={aeropuertos.map(a => ({ value: a.id, label: `${a.codigo_iata} - ${a.nombre}` }))}
            />

            <FormField
              label="Aeronave Asignada"
              name="aeronave"
              required
              value={formData.aeronave_id}
              onChange={(e) => setFormData({ ...formData, aeronave_id: e.target.value })}
              placeholder="Seleccione equipo..."
              options={aeronaves.map(a => ({ value: a.id, label: `${a.matricula} (${a.modelos_aeronave.modelo})` }))}
            />

            <FormField
              label="Fecha y Hora de Salida"
              name="fecha_salida"
              type="datetime-local"
              required
              value={formData.fecha_salida}
              onChange={(e) => setFormData({ ...formData, fecha_salida: e.target.value })}
            />
            
            <FormField
              label="Duración Estimada (Minutos)"
              name="duracion"
              type="number"
              required
              value={formData.duracion_minutos}
              onChange={(e) => setFormData({ ...formData, duracion_minutos: e.target.value })}
              placeholder="Ej. 120"
            />
            
            <FormField
              label="Tarifa Base (USD)"
              name="tarifa"
              type="number"
              required
              value={formData.tarifa_base}
              onChange={(e) => setFormData({ ...formData, tarifa_base: e.target.value })}
              placeholder="0.00"
            />

            <div className="md:col-span-2 lg:col-span-3 flex justify-end items-center gap-6 mt-4 pt-4 border-t border-brand-border">
              {vueloEditando && (
                <Button type="button" variant="ghost" onClick={cancelarEdicion}>
                  Cancelar Edición
                </Button>
              )}
              <Button type="submit" variant="primary">
                {vueloEditando ? 'Actualizar Itinerario' : 'Registrar Itinerario'}
              </Button>
            </div>
          </form>
        </Card>

        {/* LISTADO DE VUELOS PROGRAMADOS */}
        <div className="space-y-6">
          <h3 className="font-serif text-h2 text-brand-dark mb-6">Itinerarios Activos</h3>

          <div className="flex flex-col gap-4">
            {vuelos.map((vuelo) => (
              <Card key={vuelo.vuelo_id} padding="none" hoverable className="p-6 flex flex-col lg:flex-row items-center gap-6">

                {/* ID del Vuelo */}
                <div className="w-full lg:w-32 flex flex-col text-center lg:text-left border-b lg:border-b-0 lg:border-r border-brand-border pb-4 lg:pb-0 pr-0 lg:pr-6">
                  <span className="text-ui uppercase text-brand-dark/65 mb-1 font-bold">Localizador</span>
                  <span className="font-serif text-xl text-brand-dark">{vuelo.numero_vuelo}</span>
                </div>

                {/* Ruta y Horario */}
                <div className="w-full lg:flex-1 flex items-center justify-between gap-4">
                  <div className="text-center lg:text-right flex-1">
                    <span className="block text-2xl font-light text-brand-dark mb-1">{formatearHora(vuelo.fecha_salida)}</span>
                    <span className="block text-sm font-bold text-brand-dark">{vuelo.origen_iata}</span>
                    <span className="block text-xs text-brand-dark/65">{formatearFecha(vuelo.fecha_salida)}</span>
                  </div>

                  <div className="flex flex-col items-center px-2 flex-1">
                    <span className="text-ui text-brand-goldDark uppercase mb-2 text-center w-full whitespace-nowrap font-bold">
                      {vuelo.estado}
                    </span>
                    <div className="w-full h-px bg-brand-border relative flex items-center justify-center">
                      <span className="absolute bg-white px-2 text-brand-dark/65">
                        <PlaneIcon className="w-4 h-4" color="currentColor" />
                      </span>
                    </div>
                  </div>

                  <div className="text-center lg:text-left flex-1">
                    <span className="block text-2xl font-light text-brand-dark mb-1">{formatearHora(vuelo.fecha_llegada)}</span>
                    <span className="block text-sm font-bold text-brand-dark">{vuelo.destino_iata}</span>
                    <span className="block text-xs text-brand-dark/65">{formatearFecha(vuelo.fecha_llegada)}</span>
                  </div>
                </div>

                {/* Precio y Controles */}
                <div className="w-full lg:w-48 flex flex-row lg:flex-col items-center justify-between lg:justify-center lg:items-end border-t lg:border-t-0 lg:border-l border-brand-border pt-4 lg:pt-0 pl-0 lg:pl-6 gap-4">
                  <div className="text-left lg:text-right">
                    <span className="block text-ui uppercase text-brand-dark/65 mb-1">Tarifa</span>
                    <span className="text-xl font-light text-brand-dark">${Number(vuelo.tarifa_base).toLocaleString()}</span>
                  </div>

                  <div className="flex gap-4">
                    <Button size="sm" variant="secondary" onClick={() => handleEdit(vuelo.vuelo_id)}>
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleDelete(vuelo.vuelo_id)}
                      className="text-brand-error border-brand-error/40 hover:bg-brand-error/10"
                    >
                      Eliminar
                    </Button>
                  </div>
                </div>

              </Card>
            ))}

            {vuelos.length === 0 && (
              <div className="text-center py-12 text-brand-dark/65 text-small font-medium tracking-wide">
                No hay itinerarios programados en la base de datos.
              </div>
            )}
          </div>
        </div>

      </div>
    </main>
  );
}
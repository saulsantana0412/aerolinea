"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import LoadingState from '@/components/ui/LoadingState';
import Card from '@/components/ui/Card';
import { Wallet, CalendarClock, PlaneTakeoff, Gauge } from 'lucide-react';
import { formatMoney } from '@/lib/format';

// Tarjeta de estadística del tablero.
function StatCard({ icono, etiqueta, valor, detalle }) {
  return (
    <Card padding="none" className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-ui font-bold uppercase text-brand-dark/65">{etiqueta}</span>
        <span className="text-brand-goldDark">{icono}</span>
      </div>
      <div className="font-sans text-3xl font-light tracking-tight text-brand-dark">{valor}</div>
      {detalle && <div className="mt-1 text-small text-brand-dark/60">{detalle}</div>}
    </Card>
  );
}

export default function AdminDashboard() {
  const { rol, loading: authLoading } = useAuth();
  const router = useRouter();

  const [cargando, setCargando] = useState(true);
  const [vuelos, setVuelos] = useState([]);
  const [ocupacion, setOcupacion] = useState({});
  const [ingresos, setIngresos] = useState(0);
  const [conteoReservas, setConteoReservas] = useState({});

  useEffect(() => {
    if (authLoading) return;
    if (rol !== 1) {
      router.push('/');
      return;
    }

    const fetchDatos = async () => {
      const { data: vuelosData } = await supabase
        .from('v_buscador_vuelos')
        .select('*')
        .eq('estado', 'Programado')
        .order('fecha_salida', { ascending: true });
      if (vuelosData) setVuelos(vuelosData);

      // Ocupación por vuelo: total de suites y cuántas están tomadas.
      const { data: suitesData } = await supabase
        .from('v_disponibilidad_suites')
        .select('vuelo_id, estado');
      if (suitesData) {
        const porVuelo = {};
        suitesData.forEach((s) => {
          const registro = (porVuelo[s.vuelo_id] ||= { total: 0, ocupadas: 0 });
          registro.total += 1;
          if (s.estado === 'Ocupada') registro.ocupadas += 1;
        });
        setOcupacion(porVuelo);
      }

      const { data: pagosData } = await supabase.from('pagos').select('monto, estado');
      if (pagosData) {
        setIngresos(pagosData.filter((p) => p.estado === 'Completado').reduce((acc, p) => acc + Number(p.monto), 0));
      }

      const { data: reservasData } = await supabase.from('reservas').select('estado');
      if (reservasData) {
        const conteo = {};
        reservasData.forEach((r) => { conteo[r.estado] = (conteo[r.estado] || 0) + 1; });
        setConteoReservas(conteo);
      }

      setCargando(false);
    };
    fetchDatos();
  }, [rol, authLoading, router]);

  if (authLoading || (rol === 1 && cargando)) {
    return <LoadingState message="Compilando telemetría de flota..." />;
  }
  if (rol !== 1) return null;

  const formatearFecha = (iso) => new Date(iso).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });

  const totalesOcupacion = Object.values(ocupacion).reduce(
    (acc, o) => ({ total: acc.total + o.total, ocupadas: acc.ocupadas + o.ocupadas }),
    { total: 0, ocupadas: 0 }
  );
  const ocupacionMedia = totalesOcupacion.total > 0
    ? Math.round((totalesOcupacion.ocupadas / totalesOcupacion.total) * 100)
    : 0;

  return (
    <main className="min-h-screen bg-brand-bg pt-24 pb-16 px-md md:px-xl">
      <div className="max-w-6xl mx-auto">

        <PageHeader
          badge="Panel de Control"
          title="Dashboard de"
          subtitle="Ocupación"
          actionText="Gestión de Flota"
          actionHref="/admin/rutas"
        />

        {/* MÉTRICAS GLOBALES */}
        <div className="mb-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icono={<Wallet className="h-5 w-5" strokeWidth={1.5} />}
            etiqueta="Ingresos"
            valor={`$${formatMoney(ingresos)}`}
            detalle="Pagos completados"
          />
          <StatCard
            icono={<CalendarClock className="h-5 w-5" strokeWidth={1.5} />}
            etiqueta="Reservas Pendientes"
            valor={conteoReservas['Pendiente'] || 0}
            detalle={`${conteoReservas['Pagada'] || 0} pagadas · ${conteoReservas['Cancelada'] || 0} canceladas`}
          />
          <StatCard
            icono={<PlaneTakeoff className="h-5 w-5" strokeWidth={1.5} />}
            etiqueta="Vuelos Programados"
            valor={vuelos.length}
            detalle="Estado: Programado"
          />
          <StatCard
            icono={<Gauge className="h-5 w-5" strokeWidth={1.5} />}
            etiqueta="Ocupación Media"
            valor={`${ocupacionMedia}%`}
            detalle={`${totalesOcupacion.ocupadas} de ${totalesOcupacion.total} suites`}
          />
        </div>

        {/* OCUPACIÓN POR VUELO */}
        <h2 className="mb-6 font-serif text-h2 text-brand-dark">Ocupación por Vuelo</h2>

        {vuelos.length === 0 ? (
          <p className="py-12 text-center text-small text-brand-dark/60">
            No hay vuelos programados que monitorear.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {vuelos.map((vuelo) => {
              const o = ocupacion[vuelo.vuelo_id] || { total: 0, ocupadas: 0 };
              const porcentaje = o.total > 0 ? Math.round((o.ocupadas / o.total) * 100) : 0;

              return (
                <Card key={vuelo.vuelo_id} padding="none" className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center">
                  <div className="flex w-full items-center justify-between gap-4 lg:w-64 lg:flex-col lg:items-start lg:justify-center lg:border-r lg:border-brand-border lg:pr-6">
                    <span className="font-serif text-xl text-brand-dark">{vuelo.numero_vuelo}</span>
                    <span className="text-small font-medium text-brand-dark/65">
                      {vuelo.origen_iata} — {vuelo.destino_iata}
                    </span>
                    <span className="text-ui uppercase text-brand-dark/50">{formatearFecha(vuelo.fecha_salida)}</span>
                  </div>

                  <div className="flex-1">
                    <div className="mb-2 flex items-baseline justify-between">
                      <span className="text-ui font-bold uppercase text-brand-dark/65">
                        {o.ocupadas} / {o.total} suites ocupadas
                      </span>
                      <span className={`font-sans text-lg font-medium ${porcentaje >= 80 ? 'text-brand-gold' : 'text-brand-dark'}`}>
                        {porcentaje}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-brand-border" role="progressbar" aria-valuenow={porcentaje} aria-valuemin={0} aria-valuemax={100} aria-label={`Ocupación del vuelo ${vuelo.numero_vuelo}`}>
                      <div
                        className={`h-full transition-all duration-700 ${porcentaje >= 80 ? 'bg-brand-gold' : 'bg-brand-dark'}`}
                        style={{ width: `${porcentaje}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-left lg:w-40 lg:border-l lg:border-brand-border lg:pl-6 lg:text-right">
                    <span className="block text-ui uppercase text-brand-dark/50">Tarifa base</span>
                    <span className="font-sans text-lg font-light text-brand-dark">${Number(vuelo.tarifa_base).toLocaleString()}</span>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

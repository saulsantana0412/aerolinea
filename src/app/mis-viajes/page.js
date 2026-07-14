"use client";

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import ReservationCard from '@/components/cards/ReservationCard';
import LoadingState from '@/components/ui/LoadingState';
import Button from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

const FILTROS = ['Todos', 'Pendiente', 'Pagada', 'Cancelada'];

export default function MisViajes() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('Todos');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?next=/mis-viajes');
      return;
    }

    const fetchReservas = async () => {
      if (user) {
        const { data, error } = await supabase
          .from('v_pasajeros_reserva')
          .select('*')
          .eq('usuario_id', user.id)
          .order('fecha_salida', { ascending: false });

        if (error) {
          console.error("Error cargando reservas:", error);
        } else if (data) {
          const reservasAgrupadas = data.reduce((acc, curr) => {
            if (!acc[curr.codigo_pnr]) {
              acc[curr.codigo_pnr] = {
                ...curr,
                total_pasajeros: 1
              };
            } else {
              acc[curr.codigo_pnr].total_pasajeros += 1;
            }
            return acc;
          }, {});

          setReservas(Object.values(reservasAgrupadas));
        }
      }
      setLoading(false);
    };

    fetchReservas();
  }, [user, authLoading, router]);

  const formatearFecha = (iso) => new Date(iso).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });

  const diasHasta = (iso) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const salida = new Date(iso);
    salida.setHours(0, 0, 0, 0);
    return Math.round((salida - hoy) / (1000 * 60 * 60 * 24));
  };

  const { proximos, pasados } = useMemo(() => {
    const filtradas = filtro === 'Todos' ? reservas : reservas.filter((r) => r.estado_reserva === filtro);
    const proximos = [];
    const pasados = [];
    filtradas.forEach((r) => (diasHasta(r.fecha_salida) >= 0 ? proximos : pasados).push(r));
    proximos.sort((a, b) => new Date(a.fecha_salida) - new Date(b.fecha_salida));
    return { proximos, pasados };
  }, [reservas, filtro]);

  const contarPorEstado = (estado) => reservas.filter((r) => r.estado_reserva === estado).length;

  if (authLoading || loading) {
    return <LoadingState message="Accediendo a su portal privado..." />;
  }

  const renderCard = (reserva) => (
    <ReservationCard
      key={reserva.reserva_id}
      localizador={reserva.codigo_pnr}
      estado={reserva.estado_reserva}
      origen={reserva.origen_iata}
      destino={reserva.destino_iata}
      fecha={formatearFecha(reserva.fecha_salida)}
      pasajeros={reserva.total_pasajeros}
      suite={reserva.codigo_suite}
      total={`$${Number(reserva.total_reserva).toLocaleString()}`}
      detailsHref={`/mis-viajes/${reserva.codigo_pnr}`}
      isPaid={reserva.estado_reserva === 'Pagada'}
      diasRestantes={diasHasta(reserva.fecha_salida) >= 0 ? diasHasta(reserva.fecha_salida) : undefined}
    />
  );

  return (
    <main className="min-h-screen bg-brand-bg pt-24 pb-16 px-md md:px-xl">
      <div className="max-w-5xl mx-auto">

        <PageHeader
          badge="Portal Privado"
          title="Sus"
          subtitle="Itinerarios"
          actionText="+ Planear nuevo viaje"
          actionHref="/rutas"
        />

        {reservas.length === 0 ? (
          <EmptyState
            title="Su bitácora está en blanco"
            description="Aún no tiene itinerarios programados con nosotros."
            actionText="Explorar destinos"
            actionHref="/rutas"
          />
        ) : (
          <>
            {/* Filtro por estado */}
            <div className="mb-10 flex flex-wrap gap-2">
              {FILTROS.map((f) => (
                <Button
                  key={f}
                  size="sm"
                  variant={filtro === f ? 'primary' : 'secondary'}
                  onClick={() => setFiltro(f)}
                >
                  {f === 'Todos' ? `Todos (${reservas.length})` : `${f} (${contarPorEstado(f)})`}
                </Button>
              ))}
            </div>

            {proximos.length === 0 && pasados.length === 0 ? (
              <p className="py-16 text-center text-small text-brand-dark/60">
                No hay itinerarios con el estado &ldquo;{filtro}&rdquo;.
              </p>
            ) : (
              <div className="space-y-16">
                {proximos.length > 0 && (
                  <section>
                    <h2 className="mb-6 text-ui font-bold uppercase text-brand-dark/65">Próximos Viajes</h2>
                    <div className="grid grid-cols-1 gap-6">{proximos.map(renderCard)}</div>
                  </section>
                )}

                {pasados.length > 0 && (
                  <section>
                    <h2 className="mb-6 text-ui font-bold uppercase text-brand-dark/65">Viajes Pasados</h2>
                    <div className="grid grid-cols-1 gap-6 opacity-80">{pasados.map(renderCard)}</div>
                  </section>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

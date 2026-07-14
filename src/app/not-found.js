import Button from '@/components/ui/Button';

export const metadata = {
  title: 'Página no encontrada',
};

export default function NotFound() {
  return (
    <main className="flex min-h-[80vh] flex-col items-center justify-center bg-brand-bg px-md text-center">
      <div className="mb-6 flex items-center gap-4 text-ui uppercase text-brand-goldDark">
        <span className="block h-px w-8 bg-brand-gold" />
        Error 404
        <span className="block h-px w-8 bg-brand-gold" />
      </div>

      <h1 className="mb-4 font-serif text-display font-light leading-tight text-brand-dark">
        Ruta fuera de <em className="italic text-brand-gold">nuestro mapa</em>
      </h1>

      <p className="mb-12 max-w-md text-body leading-relaxed text-brand-dark/60">
        La página que busca no existe o fue reubicada. Permítanos redirigirlo a
        un destino conocido.
      </p>

      <div className="flex flex-col gap-4 sm:flex-row">
        <Button href="/" variant="primary">
          Volver al inicio
        </Button>
        <Button href="/rutas" variant="secondary">
          Explorar rutas
        </Button>
      </div>
    </main>
  );
}

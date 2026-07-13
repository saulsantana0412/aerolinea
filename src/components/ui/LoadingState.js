export default function LoadingState({ message = 'Cargando...', fullHeight = true }) {
  return (
    <div className={`flex items-center justify-center ${fullHeight ? 'min-h-[80vh]' : 'py-20'} bg-brand-bg`}>
      <p className="animate-pulse text-ui font-bold text-brand-dark/65">
        {message}
      </p>
    </div>
  );
}

export default function HeroSection({ 
  backgroundImage,
  badge,
  title, 
  subtitle,
  description,
  overlayGradient = 'from-brand-dark/40 via-transparent to-brand-bg',
  height = 'h-[80vh]',
  textAlign = 'center',
  children
}) {
  const textAlignClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right'
  }[textAlign];

  return (
    <section className={`relative ${height} w-full flex items-center justify-center overflow-hidden`}>
      {/* Imagen de fondo */}
      <div className={`absolute inset-0 ${backgroundImage} bg-cover bg-center opacity-100 brightness-50`}></div>
      
      {/* Overlay gradiente */}
      <div className={`absolute inset-0 bg-gradient-to-b ${overlayGradient}`}></div>
      
      {/* Contenido */}
      <div className={`relative z-10 ${textAlignClass} px-md lg:px-xl max-w-4xl ${textAlign === 'center' ? 'mx-auto' : ''} ${textAlign === 'left' ? 'mr-auto' : ''} ${textAlign === 'right' ? 'ml-auto' : ''}`}>
        {badge && (
          <div className="text-ui uppercase text-brand-gold mb-6 font-bold">
            {badge}
          </div>
        )}

        {title && (
          <h1 className="font-serif text-display font-light text-white leading-tight mb-8 drop-shadow-lg">
            {title}
            {subtitle && <em className="italic text-brand-gold block">{subtitle}</em>}
          </h1>
        )}

        {description && (
          <p className="text-white text-body font-light tracking-wide max-w-2xl mx-auto leading-relaxed">
            {description}
          </p>
        )}
        
        {children}
      </div>
    </section>
  );
}

export default function AlternatingSection({ 
  items,
  renderImage,
  renderContent,
  gap = 'gap-24',
}) {
  return (
    <section className={`max-w-7xl mx-auto px-md lg:px-xl py-2xl space-y-32`}>
      {items.map((item, index) => {
        const isReversed = index % 2 !== 0;
        
        return (
          <div 
            key={item.id} 
            className={`flex flex-col lg:flex-row items-center ${gap} ${isReversed ? 'lg:flex-row-reverse' : ''}`}
          >
            {/* Visual Container */}
            <div className="w-full lg:w-1/2">
              {renderImage(item)}
            </div>

            {/* Content Container */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center">
              {renderContent(item)}
            </div>
          </div>
        );
      })}
    </section>
  );
}

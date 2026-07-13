"use client";

export default function AlternatingLayout({ 
  items = [], 
  renderItem,
  maxWidth = 'max-w-6xl',
  spacing = 'space-y-32'
}) {
  return (
    <div className={`${maxWidth} mx-auto ${spacing}`}>
      {items.map((item, index) => {
        const isReversed = index % 2 !== 0;
        
        return (
          <div 
            key={item.id || index}
            className={`flex flex-col lg:flex-row gap-12 lg:gap-20 items-center ${isReversed ? 'lg:flex-row-reverse' : ''}`}
          >
            {renderItem(item, index)}
          </div>
        );
      })}
    </div>
  );
}

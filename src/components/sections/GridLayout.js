"use client";

export default function GridLayout({ 
  items = [], 
  renderItem,
  columns = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  gap = 'gap-6',
  maxWidth = 'max-w-5xl',
  className = ''
}) {
  return (
    <div className={`${maxWidth} mx-auto grid ${columns} ${gap} ${className}`}>
      {items.map((item, index) => renderItem(item, index))}
    </div>
  );
}

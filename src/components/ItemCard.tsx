import { useDraggable } from '@dnd-kit/core';
import { WatchlistItem } from '../App';

type ItemCardProps = {
  item: WatchlistItem;
  onClick: (item: WatchlistItem) => void;
};

export default function ItemCard({ item, onClick }: ItemCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: item.id,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.5 : 1,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="group relative cursor-pointer"
    >
      <div
        onClick={() => onClick(item)}
        className="relative aspect-[2/3] rounded-lg overflow-hidden bg-white/5 border border-white/10 hover:border-white/30 transition-all hover:scale-105"
      >
        <img
          src={item.poster}
          alt={item.title}
          className="w-full h-full object-cover"
        />
        {item.score && (
          <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-bold">
            {item.score}/10
          </div>
        )}
      </div>
      <div className="mt-2 text-xs font-medium truncate">{item.title}</div>
    </div>
  );
}

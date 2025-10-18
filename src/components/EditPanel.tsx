import { useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import { WatchlistItem } from '../App';

type EditPanelProps = {
  item: WatchlistItem;
  onUpdate: (updates: Partial<WatchlistItem>) => void;
  onDelete: () => void;
  onClose: () => void;
};

export default function EditPanel({ item, onUpdate, onDelete, onClose }: EditPanelProps) {
  const [localTitle, setLocalTitle] = useState(item.title);
  const [localPoster, setLocalPoster] = useState(item.poster);
  const [localNotes, setLocalNotes] = useState(item.notes || '');

  const handleSave = () => {
    onUpdate({
      title: localTitle,
      poster: localPoster,
      notes: localNotes
    });
  };

  const handleScoreClick = (score: number) => {
    onUpdate({ score });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 w-full max-w-md animate-in zoom-in-95 duration-200"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Edit Item</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Title</label>
            <input
              type="text"
              value={localTitle}
              onChange={(e) => setLocalTitle(e.target.value)}
              onBlur={handleSave}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Poster URL</label>
            <input
              type="text"
              value={localPoster}
              onChange={(e) => setLocalPoster(e.target.value)}
              onBlur={handleSave}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Score</label>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                <button
                  key={score}
                  onClick={() => handleScoreClick(score)}
                  className={`py-2 rounded-lg text-sm font-medium transition-all ${
                    item.score === score
                      ? 'bg-white/30 ring-2 ring-white/50'
                      : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  {score}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Notes</label>
            <textarea
              value={localNotes}
              onChange={(e) => setLocalNotes(e.target.value)}
              onBlur={handleSave}
              rows={4}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 resize-none"
              placeholder="Add your thoughts..."
            />
          </div>

          <button
            onClick={onDelete}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-lg text-sm text-red-400 transition-colors"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

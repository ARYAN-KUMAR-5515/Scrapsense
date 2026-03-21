import { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, X } from 'lucide-react';

export default function ImageUploadZone({ onFile, disabled }) {
  const inputRef = useRef();
  const [preview, setPreview] = useState(null);
  const [drag, setDrag] = useState(false);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setPreview(URL.createObjectURL(file));
    onFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const clear = () => {
    setPreview(null);
    onFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">Device Photo</label>

      {preview ? (
        <div className="relative rounded-2xl overflow-hidden border border-gray-200 bg-gray-100">
          <img src={preview} alt="Device preview" className="w-full h-52 object-cover" />
          {!disabled && (
            <button
              type="button"
              onClick={clear}
              className="absolute top-2 right-2 p-1.5 bg-white rounded-full shadow text-gray-600 hover:text-red-500 transition-colors"
            >
              <X size={14} />
            </button>
          )}
        </div>
      ) : (
        <div
          onClick={() => !disabled && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-3 h-44 rounded-2xl border-2 border-dashed cursor-pointer transition-colors
            ${drag ? 'border-brand-400 bg-brand-50' : 'border-gray-300 bg-gray-50 hover:border-brand-300 hover:bg-brand-50/40'}
            ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center">
            {drag ? <Upload size={18} className="text-brand-600" /> : <ImageIcon size={18} className="text-brand-500" />}
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-700">
              {drag ? 'Drop it here' : 'Upload device photo'}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">PNG, JPG, WEBP · max 10 MB</p>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files[0])}
        disabled={disabled}
      />
    </div>
  );
}

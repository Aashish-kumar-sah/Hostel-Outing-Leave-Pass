import { useRef, useState } from "react";

const MAX_BYTES = 2 * 1024 * 1024;
const CROP_SIZE = 256;

export default function ProfilePictureInput({ value, onChange, required = false, error, id = "profilePicture" }) {
  const inputRef = useRef(null);
  const imageRef = useRef(null);
  const dragRef = useRef(null);
  const [readError, setReadError] = useState("");
  const [source, setSource] = useState("");
  const [naturalSize, setNaturalSize] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  function chooseFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setReadError("");
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setReadError("Choose a PNG, JPG, or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setReadError("Choose an image smaller than 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSource(reader.result);
      setNaturalSize(null);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    reader.onerror = () => setReadError("The image could not be read. Try another file.");
    reader.readAsDataURL(file);
  }

  function clampOffset(nextOffset, nextZoom = zoom) {
    if (!naturalSize) return nextOffset;
    const scale = Math.max(CROP_SIZE / naturalSize.width, CROP_SIZE / naturalSize.height) * nextZoom;
    const maxX = Math.max(0, (naturalSize.width * scale - CROP_SIZE) / 2);
    const maxY = Math.max(0, (naturalSize.height * scale - CROP_SIZE) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, nextOffset.x)),
      y: Math.max(-maxY, Math.min(maxY, nextOffset.y)),
    };
  }

  function startDrag(event) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, offset };
  }

  function moveDrag(event) {
    if (!dragRef.current) return;
    setOffset(clampOffset({
      x: dragRef.current.offset.x + event.clientX - dragRef.current.x,
      y: dragRef.current.offset.y + event.clientY - dragRef.current.y,
    }));
  }

  function endDrag() {
    dragRef.current = null;
  }

  function saveCrop() {
    const image = imageRef.current;
    if (!image || !naturalSize) return;
    const baseScale = Math.max(CROP_SIZE / naturalSize.width, CROP_SIZE / naturalSize.height) * zoom;
    const sourceSize = CROP_SIZE / baseScale;
    const sourceX = (naturalSize.width - sourceSize) / 2 - offset.x / baseScale;
    const sourceY = (naturalSize.height - sourceSize) / 2 - offset.y / baseScale;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext("2d");
    context.drawImage(image, sourceX, sourceY, sourceSize, sourceSize, 0, 0, canvas.width, canvas.height);
    onChange(canvas.toDataURL("image/jpeg", 0.88));
    setSource("");
  }

  return (
    <div>
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        Profile picture {required ? "(required)" : "(optional)"}
      </span>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="group relative size-16 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          aria-label={value ? "Change profile picture" : "Choose profile picture"}
        >
          {value ? <img src={value} alt="Current profile" className="size-full object-cover" /> : <span className="grid size-full place-items-center text-xs font-semibold text-slate-400">Add photo</span>}
          <span className="absolute inset-0 grid place-items-center bg-slate-950/55 text-[10px] font-bold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">Edit</span>
        </button>
        <div className="min-w-0 flex-1">
          <input ref={inputRef} id={id} type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseFile} className="sr-only" />
          <button type="button" onClick={() => inputRef.current?.click()} className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-brand hover:bg-blue-100">
            {value ? "Change picture" : "Choose picture"}
          </button>
          <p className="mt-1 text-xs text-slate-500">PNG, JPG, or WebP. Maximum 2 MB.</p>
          {!required && value && <button type="button" onClick={() => onChange(null)} className="mt-1 text-xs font-bold text-red-700 hover:underline">Remove picture</button>}
        </div>
      </div>
      {(error || readError) && <p className="mt-1 text-xs font-medium text-red-600" role="alert">{error || readError}</p>}

      {source && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSource(""); }}>
          <section className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby={`${id}-crop-title`}>
            <h2 id={`${id}-crop-title`} className="font-display text-xl font-extrabold text-slate-900">Crop profile picture</h2>
            <p className="mt-1 text-sm text-slate-500">Drag the image to position it inside the circle.</p>
            <div
              className="relative mx-auto mt-5 size-64 touch-none cursor-grab overflow-hidden rounded-full bg-slate-200 active:cursor-grabbing"
              onPointerDown={startDrag}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onLostPointerCapture={endDrag}
            >
              <img
                ref={imageRef}
                src={source}
                alt="Image crop preview"
                draggable="false"
                onLoad={(event) => setNaturalSize({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })}
                className="pointer-events-none absolute max-w-none select-none"
                style={naturalSize ? {
                  width: `${naturalSize.width * Math.max(CROP_SIZE / naturalSize.width, CROP_SIZE / naturalSize.height) * zoom}px`,
                  height: `${naturalSize.height * Math.max(CROP_SIZE / naturalSize.width, CROP_SIZE / naturalSize.height) * zoom}px`,
                  left: `calc(50% + ${offset.x}px)`, top: `calc(50% + ${offset.y}px)`, transform: "translate(-50%, -50%)",
                } : { visibility: "hidden" }}
              />
            </div>
            <label className="mt-5 block text-sm font-semibold text-slate-700" htmlFor={`${id}-zoom`}>Zoom</label>
            <input id={`${id}-zoom`} type="range" min="1" max="3" step="0.01" value={zoom} onChange={(event) => { const nextZoom = Number(event.target.value); setZoom(nextZoom); setOffset((current) => clampOffset(current, nextZoom)); }} className="mt-2 w-full accent-brand" />
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setSource("")} className="min-h-10 rounded-lg border border-slate-200 px-4 text-sm font-bold text-slate-700">Cancel</button>
              <button type="button" onClick={saveCrop} disabled={!naturalSize} className="min-h-10 rounded-lg bg-brand px-4 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-50">Save picture</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

import { useState } from "react";

const ALLOWED_TYPES = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp"]);
const MAX_FILE_SIZE = 4 * 1024 * 1024;
const MAX_FILES = 3;

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({
      name: file.name.replace(/[\\/\x00-\x1f]/g, "_").slice(0, 120),
      mimeType: file.type,
      data: reader.result,
    });
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

export default function DocumentAttachments({ value = [], onChange, id = "pass-attachments", maxFiles = MAX_FILES }) {
  const [error, setError] = useState("");

  async function chooseFiles(event) {
    const files = [...(event.target.files || [])];
    event.target.value = "";
    if (!files.length) return;
    setError("");
    if (value.length + files.length > maxFiles) {
      setError(`You can add up to ${maxFiles} more file${maxFiles === 1 ? "" : "s"} here.`);
      return;
    }
    const invalidType = files.find((file) => !ALLOWED_TYPES.has(file.type));
    if (invalidType) {
      setError(`${invalidType.name}: choose a PDF, PNG, JPG, or WebP file.`);
      return;
    }
    const tooLarge = files.find((file) => file.size > MAX_FILE_SIZE);
    if (tooLarge) {
      setError(`${tooLarge.name}: each file must be 4 MB or smaller.`);
      return;
    }
    try {
      onChange([...value, ...(await Promise.all(files.map(readFile)))]);
    } catch (readError) {
      setError(readError.message);
    }
  }

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-slate-700">Supporting documents (optional)</label>
      <input id={id} type="file" multiple accept="application/pdf,image/png,image/jpeg,image/webp" onChange={chooseFiles} disabled={value.length >= maxFiles} className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-bold file:text-brand hover:file:bg-blue-100 disabled:opacity-50" />
      <p className="mt-1 text-xs text-slate-500">PDF or image files, up to 4 MB each. Maximum 3 per request.</p>
      {error && <p className="mt-1 text-xs font-medium text-red-600" role="alert">{error}</p>}
      {value.length > 0 && <ul className="mt-3 space-y-2">{value.map((file, index) => <li key={`${file.name}-${index}`} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 text-sm"><a href={file.data} target="_blank" rel="noreferrer" className="min-w-0 truncate font-semibold text-brand underline underline-offset-2">{file.name}</a><button type="button" onClick={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))} className="shrink-0 text-xs font-bold text-red-700 hover:underline" aria-label={`Remove ${file.name}`}>Remove</button></li>)}</ul>}
    </div>
  );
}

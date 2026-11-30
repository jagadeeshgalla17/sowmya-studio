'use client';

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileText,
  Info,
  Loader2,
  QrCode,
  ShieldAlert,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  MAX_UPLOAD_BYTES,
  SERVICE_CATEGORIES,
  formatBytes,
  type UploadedFileMeta,
} from '@/lib/constants';
import { createClient } from '@/lib/supabase/client';

const ACCEPTED_EXTENSIONS = '.pdf,.jpg,.jpeg,.png,.psd,.docx,.zip';

interface SignedUploadInfo {
  name: string;
  path: string;
  token: string;
  size: number;
  type: string;
}

export default function QuickPrintPage() {
  const [serviceCategory, setServiceCategory] = useState<string>(
    SERVICE_CATEGORIES[0]
  );
  const [instructions, setInstructions] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [tokenResult, setTokenResult] = useState<{
    tokenNumber: string;
    service: string;
    fileCount: number;
    totalBytes: number;
  } | null>(null);

  const totalSizeBytes = useMemo(
    () => selectedFiles.reduce((sum, f) => sum + f.size, 0),
    [selectedFiles]
  );
  const isOverLimit = totalSizeBytes > MAX_UPLOAD_BYTES;

  const addFiles = (incomingList: FileList | File[]) => {
    setError('');
    const incoming = Array.from(incomingList);
    if (!incoming.length) return;

    const nextFiles = [...selectedFiles, ...incoming];
    const nextTotal = nextFiles.reduce((sum, f) => sum + f.size, 0);

    if (nextTotal > MAX_UPLOAD_BYTES) {
      setError(
        `Total combined file size (${formatBytes(
          nextTotal
        )}) exceeds the 50 MB (52,428,800 bytes) limit. Please remove a file.`
      );
    }
    setSelectedFiles(nextFiles);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  };

  const removeFile = (index: number) => {
    setError('');
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (selectedFiles.length === 0) {
      setError('Please select at least one file to drop.');
      return;
    }

    if (totalSizeBytes > MAX_UPLOAD_BYTES) {
      setError(
        `Total file size (${formatBytes(
          totalSizeBytes
        )}) exceeds the 50 MB limit.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const signRes = await fetch('/api/quick-print/signed-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          files: selectedFiles.map((f) => ({
            name: f.name,
            size: f.size,
            type: f.type || 'application/octet-stream',
          })),
        }),
      });

      const signJson = await signRes.json();
      if (!signRes.ok) {
        throw new Error(signJson.error || 'Could not authorize file upload.');
      }

      const signedUploads = signJson.signedUploads as SignedUploadInfo[];
      const supabase = createClient();
      const uploadedMeta: UploadedFileMeta[] = [];

      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        const info = signedUploads[i];

        const { error: uploadErr } = await supabase.storage
          .from('print-orders')
          .uploadToSignedUrl(info.path, info.token, file, {
            contentType: info.type,
          });

        if (uploadErr) {
          throw new Error(
            `Upload failed for "${file.name}": ${uploadErr.message}`
          );
        }

        uploadedMeta.push({
          name: info.name,
          path: info.path,
          size: info.size,
          type: info.type,
        });
      }

      const submitRes = await fetch('/api/quick-print/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_category: serviceCategory,
          instructions: instructions.trim() || null,
          file_paths: uploadedMeta,
          total_size_bytes: totalSizeBytes,
        }),
      });

      const submitJson = await submitRes.json();
      if (!submitRes.ok) {
        throw new Error(submitJson.error || 'Could not submit quick drop.');
      }

      setTokenResult({
        tokenNumber: submitJson.token_number,
        service: serviceCategory,
        fileCount: uploadedMeta.length,
        totalBytes: totalSizeBytes,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Upload failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setTokenResult(null);
    setInstructions('');
    setSelectedFiles([]);
    setError('');
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700">
          <QrCode className="h-3.5 w-3.5" />
          No Login &bull; No Personal Info Required
        </span>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
          In-Shop Quick Drop
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Standing at the counter? Drop your files here and show your Token
          Number to our staff.
        </p>
      </div>

      {/* Prominent Indigo Notice Banner */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 p-4 shadow-sm">
        <Info className="h-5 w-5 shrink-0 text-indigo-600 mt-0.5" />
        <p className="text-xs sm:text-sm font-medium leading-relaxed text-slate-800">
          Max <strong className="text-indigo-700">50 MB</strong> per submission.
          Files are saved in{' '}
          <strong className="text-slate-900">
            100% original uncompressed quality
          </strong>{' '}
          and automatically deleted after{' '}
          <strong className="text-indigo-700">20 days</strong>.
        </p>
      </div>

      {tokenResult ? (
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-md">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="mt-4 text-xs font-extrabold uppercase tracking-widest text-emerald-700">
            Show This Token at the Counter
          </p>

          <div className="mt-4 inline-block rounded-2xl bg-slate-900 px-10 py-6 text-white shadow-md">
            <span className="block text-[11px] font-bold uppercase tracking-widest text-indigo-300">
              Walk-In Token Number
            </span>
            <span className="mt-1 block text-5xl sm:text-6xl font-black tracking-tight text-white">
              {tokenResult.tokenNumber}
            </span>
          </div>

          <p className="mt-5 text-sm font-medium text-slate-700">
            Received <strong className="text-slate-900">{tokenResult.fileCount}</strong>{' '}
            {tokenResult.fileCount === 1 ? 'file' : 'files'} (
            {formatBytes(tokenResult.totalBytes)}) for{' '}
            <strong className="text-indigo-600">{tokenResult.service}</strong>.
          </p>

          <button
            type="button"
            onClick={resetForm}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700 cursor-pointer"
          >
            Drop Another File
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-900">
              Select Service *
            </label>
            <select
              value={serviceCategory}
              onChange={(e) => setServiceCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            >
              {SERVICE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-900">
              Quick Print Note (Optional)
            </label>
            <input
              type="text"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g., 2 copies, B&W double-sided, glossy A4..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            />
          </div>

          {/* Dropzone */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-900">
                Files (PDF, JPG, PNG, PSD, DOCX, ZIP) *
              </label>
              <span
                className={`text-xs font-bold ${
                  isOverLimit ? 'text-rose-600' : 'text-indigo-600'
                }`}
              >
                {formatBytes(totalSizeBytes)} / 50 MB
              </span>
            </div>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-9 text-center transition-colors ${
                dragActive
                  ? 'border-indigo-600 bg-indigo-50'
                  : 'border-indigo-300 bg-indigo-50/40 hover:border-indigo-500 hover:bg-indigo-50/70'
              }`}
            >
              <UploadCloud className="h-10 w-10 text-indigo-600" />
              <span className="mt-2.5 text-sm font-bold text-slate-900">
                Tap to select or drag &amp; drop files
              </span>
              <span className="mt-1 text-xs text-slate-600">
                100% uncompressed &bull; Max 50 MB total
              </span>
              <input
                type="file"
                multiple
                accept={ACCEPTED_EXTENSIONS}
                onChange={handleFileInputChange}
                className="hidden"
              />
            </label>

            {selectedFiles.length > 0 && (
              <ul className="mt-3 space-y-2">
                {selectedFiles.map((file, idx) => (
                  <li
                    key={`${file.name}-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="h-4 w-4 shrink-0 text-indigo-600" />
                      <span className="truncate font-semibold text-slate-900">
                        {file.name}
                      </span>
                      <span className="shrink-0 text-slate-500">
                        ({formatBytes(file.size)})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="ml-3 rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      aria-label="Remove file"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || isOverLimit}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading &amp; Generating Token...
              </>
            ) : (
              <>
                <QrCode className="h-4 w-4" />
                Send to Counter &amp; Get Token
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Eye, Trash2, CheckCircle2, FileText, X, ShieldCheck, Users } from 'lucide-react';
import MoliaanSelect from './MoliaanSelect';

const DEFAULT_ID_OPTIONS = [
  'Aadhaar Card',
  'Passport',
  'Driving License',
  'Voter ID',
  'Government Employee ID'
];

/**
 * Compress an image file or video frame to a lightweight JPEG data URL so it
 * persists safely inside localStorage reservations without bloating storage.
 */
const compressImageSource = (imgOrVideo, width, height, maxWidth = 960, quality = 0.72) => {
  const scale = width > maxWidth ? maxWidth / width : 1;
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(imgOrVideo, 0, 0, targetW, targetH);
  return canvas.toDataURL('image/jpeg', quality);
};

const readFileAsOptimizedDataUrl = (file) =>
  new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const result = String(reader.result || '');
      if (file.type.startsWith('image/')) {
        const img = new Image();
        img.onload = () => {
          try {
            resolve(compressImageSource(img, img.naturalWidth || 800, img.naturalHeight || 600));
          } catch (_) {
            resolve(result);
          }
        };
        img.onerror = () => resolve(result);
        img.src = result;
      } else {
        resolve(result);
      }
    };
    reader.readAsDataURL(file);
  });

/**
 * Reusable ID Proof Photo Upload + Live Camera Capture control.
 * Supports uploading from disk, clicking a photo via webcam/mobile camera, previewing, and clearing.
 */
export function GuestIdDocumentPicker({
  documentUrl = '',
  documentName = '',
  onChange,
  compact = false,
  notify = () => {},
  label = 'ID Photo / Scan'
}) {
  const uploadInputRef = useRef(null);
  const cameraFallbackRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => {
        try { t.stop(); } catch (_) {}
      });
      streamRef.current = null;
    }
  };

  useEffect(() => () => stopCameraStream(), []);

  useEffect(() => {
    if (!isCameraOpen || !videoRef.current || !streamRef.current) return;
    videoRef.current.srcObject = streamRef.current;
    videoRef.current.play?.().catch(() => {});
  }, [isCameraOpen]);

  const handleFilePicked = async (file, sourceLabel) => {
    if (!file) return;
    try {
      const dataUrl = await readFileAsOptimizedDataUrl(file);
      onChange?.({
        documentUrl: dataUrl,
        documentName: file.name || `${sourceLabel}-${Date.now()}.jpg`
      });
      notify?.(`ID photo attached (${file.name || sourceLabel})`, 'success');
    } catch (_) {
      notify?.('Unable to read selected ID file', 'warning');
    }
  };

  const handleOpenCamera = async () => {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false
        });
        streamRef.current = stream;
        setIsCameraOpen(true);
        return;
      } catch (_) {
        // Fall back to mobile/OS native capture input if webcam permission is unavailable
      }
    }
    cameraFallbackRef.current?.click();
  };

  const handleSnapPhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const w = video.videoWidth || 640;
    const h = video.videoHeight || 480;
    const dataUrl = compressImageSource(video, w, h);
    const stamp = new Date().toISOString().slice(11, 19).replace(/:/g, '');
    onChange?.({
      documentUrl: dataUrl,
      documentName: `ID-Camera-${stamp}.jpg`
    });
    stopCameraStream();
    setIsCameraOpen(false);
    notify?.('ID photo captured and attached', 'success');
  };

  const isImage = documentUrl.startsWith('data:image/') || /\.(png|jpe?g|webp|gif)$/i.test(documentName || '');

  return (
    <div className={compact ? 'flex items-center gap-1.5 flex-wrap' : 'space-y-1.5'}>
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*,.pdf"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          handleFilePicked(f, 'ID-Upload');
        }}
      />
      <input
        ref={cameraFallbackRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          handleFilePicked(f, 'ID-Photo');
        }}
      />

      {!compact && label && (
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase text-slate-600">{label}</span>
          {documentUrl && (
            <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Attached
            </span>
          )}
        </div>
      )}

      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          onClick={() => uploadInputRef.current?.click()}
          className={`${
            compact ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-[11px]'
          } rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold flex items-center gap-1 cursor-pointer transition-colors`}
          title="Upload ID Photo / PDF"
        >
          <Upload className="w-3 h-3 text-blue-600" />
          <span>{compact ? 'Upload' : 'Upload ID'}</span>
        </button>

        <button
          type="button"
          onClick={handleOpenCamera}
          className={`${
            compact ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-[11px]'
          } rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold flex items-center gap-1 cursor-pointer transition-colors`}
          title="Click Photo using Camera"
        >
          <Camera className="w-3 h-3 text-blue-600" />
          <span>{compact ? 'Camera' : 'Click Photo'}</span>
        </button>

        {documentUrl && (
          <div className="inline-flex items-center gap-1.5 pl-1 pr-1.5 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
            {isImage ? (
              <img
                src={documentUrl}
                alt="ID preview"
                className="w-5 h-5 rounded object-cover border border-emerald-300"
              />
            ) : (
              <FileText className="w-3.5 h-3.5 text-emerald-700" />
            )}
            <span className="text-[10px] font-semibold max-w-[95px] truncate">
              {documentName || 'ID Attached'}
            </span>
            <button
              type="button"
              onClick={() => setIsPreviewOpen(true)}
              className="p-0.5 rounded hover:bg-emerald-100 text-emerald-700 cursor-pointer"
              title="Preview ID"
            >
              <Eye className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onChange?.({ documentUrl: '', documentName: '' })}
              className="p-0.5 rounded hover:bg-rose-100 text-rose-600 cursor-pointer"
              title="Remove ID attachment"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Live Camera Capture Modal */}
      {isCameraOpen && (
        <div
          className="fixed inset-0 z-[120] bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => {
            stopCameraStream();
            setIsCameraOpen(false);
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-blue-600" />
                Capture Guest Govt ID Photo
              </span>
              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  setIsCameraOpen(false);
                }}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 bg-slate-950 flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full max-h-64 rounded-lg object-contain bg-black"
              />
            </div>
            <div className="px-4 py-3 bg-slate-50 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  setIsCameraOpen(false);
                  uploadInputRef.current?.click();
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Choose File Instead
              </button>
              <button
                type="button"
                onClick={handleSnapPhoto}
                className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Capture &amp; Attach</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Image / Document Preview Modal */}
      {isPreviewOpen && documentUrl && (
        <div
          className="fixed inset-0 z-[120] bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsPreviewOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 truncate">
                {documentName || 'Attached ID Proof'}
              </span>
              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-50 flex items-center justify-center max-h-[70vh] overflow-auto">
              {isImage ? (
                <img
                  src={documentUrl}
                  alt={documentName || 'Guest ID'}
                  className="max-w-full max-h-[60vh] rounded-lg border border-slate-200 shadow-xs object-contain"
                />
              ) : (
                <iframe
                  src={documentUrl}
                  title={documentName || 'Guest ID Document'}
                  className="w-full h-[55vh] rounded-lg border border-slate-200 bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Validates primary guest and all accompanying adult guests at Check-In.
 * Each adult requires a name plus either a manual ID number or an attached ID photo.
 */
export function validateCheckInGuestIds({
  primaryGuestName = '',
  primaryIdNumber = '',
  primaryIdDocUrl = '',
  adultCount = 1,
  coGuests = []
}) {
  if (!String(primaryGuestName).trim()) {
    return { valid: false, message: 'Please enter the Primary Guest full name.' };
  }
  if (!String(primaryIdNumber).trim() && !primaryIdDocUrl) {
    return {
      valid: false,
      message: 'Primary Guest ID proof required: enter ID Number manually or attach/click ID Photo.'
    };
  }

  const requiredCoAdults = Math.max(0, Number(adultCount || 1) - 1);
  for (let idx = 0; idx < requiredCoAdults; idx += 1) {
    const g = coGuests[idx] || {};
    const guestLabel = `Adult ${idx + 2}`;
    if (!String(g.name || '').trim()) {
      return {
        valid: false,
        message: `${guestLabel} full name is mandatory at check-in (${adultCount} Adults selected).`
      };
    }
    if (!String(g.idNumber || '').trim() && !g.idDocumentUrl) {
      return {
        valid: false,
        message: `${guestLabel} (${g.name.trim()}) ID proof is mandatory: enter ID Number or click/upload ID Photo.`
      };
    }
  }

  return { valid: true };
}

/**
 * Renders mandatory accompanying adult guest rows (Adults 2..N) for Check-In compliance
 * so 5 guests cannot check in under only 1 guest's ID proof.
 */
export function CoGuestIdsSection({
  adultCount = 1,
  coGuests = [],
  onChange,
  idOptions = DEFAULT_ID_OPTIONS,
  notify = () => {}
}) {
  const requiredCoAdults = Math.max(0, Number(adultCount || 1) - 1);
  if (requiredCoAdults <= 0) return null;

  const updateRow = (idx, patch) => {
    const next = Array.from({ length: requiredCoAdults }, (_, i) => ({
      name: coGuests[i]?.name || '',
      idProofType: coGuests[i]?.idProofType || idOptions[0] || 'Aadhaar Card',
      idNumber: coGuests[i]?.idNumber || '',
      idDocumentUrl: coGuests[i]?.idDocumentUrl || '',
      idDocumentName: coGuests[i]?.idDocumentName || ''
    }));
    next[idx] = { ...next[idx], ...patch };
    onChange?.(next);
  };

  return (
    <div className="space-y-2 pt-2 border-t border-slate-200">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-blue-600" />
          <span>Co-Guest IDs Mandatory ({requiredCoAdults} Accompanying {requiredCoAdults === 1 ? 'Adult' : 'Adults'})</span>
        </span>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
          <ShieldCheck className="w-3 h-3" />
          All Adults Required
        </span>
      </div>

      <div className="space-y-2">
        {Array.from({ length: requiredCoAdults }, (_, idx) => {
          const row = coGuests[idx] || {
            name: '',
            idProofType: idOptions[0] || 'Aadhaar Card',
            idNumber: '',
            idDocumentUrl: '',
            idDocumentName: ''
          };
          const isComplete = Boolean(String(row.name || '').trim() && (String(row.idNumber || '').trim() || row.idDocumentUrl));
          return (
            <div
              key={`co-adult-${idx}`}
              className={`p-2.5 rounded-xl border space-y-2 ${
                isComplete ? 'bg-emerald-50/40 border-emerald-200' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-bold">
                <span className="text-slate-700 uppercase">Adult Guest #{idx + 2}</span>
                <span className={isComplete ? 'text-emerald-700' : 'text-rose-600'}>
                  {isComplete ? 'ID Ready ✓' : 'Name & ID Required *'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={row.name}
                  onChange={(e) => updateRow(idx, { name: e.target.value })}
                  placeholder={`Adult ${idx + 2} Full Name *`}
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-900 font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <MoliaanSelect
                  value={row.idProofType || idOptions[0]}
                  onChange={(val) => updateRow(idx, { idProofType: val })}
                  options={idOptions}
                  size="sm"
                />
                <input
                  type="text"
                  value={row.idNumber}
                  onChange={(e) => updateRow(idx, { idNumber: e.target.value })}
                  placeholder="ID Number (or attach photo)"
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-900 font-mono uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <GuestIdDocumentPicker
                compact
                documentUrl={row.idDocumentUrl}
                documentName={row.idDocumentName}
                onChange={({ documentUrl, documentName }) =>
                  updateRow(idx, { idDocumentUrl: documentUrl, idDocumentName: documentName })
                }
                notify={notify}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default GuestIdDocumentPicker;

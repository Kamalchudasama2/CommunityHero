import React, { useEffect, useRef, useState } from 'react';
import { Camera, X, RotateCw, AlertCircle, Upload } from 'lucide-react';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (base64Data: string) => void;
  language: string;
}

export default function CameraModal({ isOpen, onClose, onCapture, language }: CameraModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [isLoading, setIsLoading] = useState(true);

  const t = {
    en: {
      title: "Snap Evidence Camera",
      capture: "Capture Photo",
      errorMsg: "Unable to access camera. Please check your camera permissions or upload a photo manually.",
      retry: "Retry Camera Access",
      fallbackUpload: "Upload Photo Manually",
      loading: "Initializing video stream..."
    },
    kn: {
      title: "ಕ್ಯಾಮೆರಾ ಸಾಕ್ಷ್ಯ ಸೆರೆಹಿಡಿಯಿರಿ",
      capture: "ಫೋಟೋ ಕ್ಲಿಕ್ ಮಾಡಿ",
      errorMsg: "ಕ್ಯಾಮೆರಾ ಪ್ರವೇಶಿಸಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ. ಅನುಮತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋડ ಮಾಡಿ.",
      retry: "ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ",
      fallbackUpload: "ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
      loading: "ವೀಡಿಯೊ ಸ್ಟ್ರೀಮ್ ಪ್ರಾರಂಭಿಸಲಾಗುತ್ತಿದೆ..."
    },
    gu: {
      title: "કેમેરા પુરાવો કેપ્ચર કરો",
      capture: "ફોટો લો",
      errorMsg: "કેમેરા એક્સેસ કરી શકાયો નથી. કૃપા કરીને પરવાનગી તપાસો અથવા જાતે અપલોડ કરો.",
      retry: "ફરી પ્રયાસ કરો",
      fallbackUpload: "જાતે ફોટો અપલોડ કરો",
      loading: "વિડિઓ સ્ટ્રીમ શરૂ થઈ રહી છે..."
    },
    hi: {
      title: "कैमरा सबूत कैप्चर करें",
      capture: "फोटो लें",
      errorMsg: "कैमरा एक्सेस करने में असमर्थ। कृपया अनुमति जांचें या मैन्युअल रूप से अपलोड करें.",
      retry: "पुनः प्रयास करें",
      fallbackUpload: "मैन्युअल रूप से फोटो अपलोड करें",
      loading: "वीडियो स्ट्रीम शुरू हो रही है..."
    }
  }[language] || {
    title: "Snap Evidence Camera",
    capture: "Capture Photo",
    errorMsg: "Unable to access camera. Please check your camera permissions or upload a photo manually.",
    retry: "Retry Camera Access",
    fallbackUpload: "Upload Photo Manually",
    loading: "Initializing video stream..."
  };

  const startCamera = async () => {
    setIsLoading(true);
    setError(null);
    stopCamera();

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      setError(t.errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, facingMode]);

  const handleCapture = () => {
    if (!videoRef.current) return;

    try {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw the current video frame onto the canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64Data = canvas.toDataURL('image/jpeg', 0.85);
        onCapture(base64Data);
        onClose();
      }
    } catch (err) {
      console.error("Failed to capture frame:", err);
      setError("Failed to process captured image.");
    }
  };

  const toggleFacingMode = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-850 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">
              {t.title}
            </h3>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Video stream container */}
        <div className="relative flex-1 bg-black min-h-[320px] max-h-[480px] flex items-center justify-center overflow-hidden">
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-300 z-10 bg-slate-950/90">
              <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"></div>
              <p className="text-xs font-medium">{t.loading}</p>
            </div>
          )}

          {error ? (
            <div className="p-6 text-center space-y-4 max-w-xs z-10">
              <AlertCircle className="w-12 h-12 text-rose-500 mx-auto animate-bounce" />
              <p className="text-xs text-slate-300 font-medium leading-relaxed">
                {error}
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={startCamera}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 px-4 rounded-xl transition cursor-pointer"
                >
                  {t.retry}
                </button>
                <input
                  type="file"
                  id="camera-modal-file-fallback"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      const base64Url = reader.result as string;
                      onCapture(base64Url);
                      onClose();
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="hidden"
                />
                <label 
                  htmlFor="camera-modal-file-fallback" 
                  className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs py-2 px-4 rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t.fallbackUpload}</span>
                </label>
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover scale-x-[-1]"
                style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
              />

              {/* Toggle camera rotation button if multiple cameras might exist */}
              <button
                type="button"
                onClick={toggleFacingMode}
                className="absolute bottom-4 left-4 bg-slate-950/70 border border-slate-800/50 hover:bg-slate-900 text-slate-300 hover:text-white p-2.5 rounded-full transition shadow-lg backdrop-blur-md cursor-pointer"
                title="Switch Camera"
              >
                <RotateCw className="w-4.5 h-4.5" />
              </button>
            </>
          )}
        </div>

        {/* Controls */}
        {!error && !isLoading && (
          <div className="px-4 py-4 bg-slate-950/60 border-t border-slate-800 flex justify-center items-center">
            <button
              type="button"
              onClick={handleCapture}
              className="bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-extrabold text-sm px-6 py-3 rounded-full transition shadow-lg hover:shadow-emerald-500/20 flex items-center gap-2 cursor-pointer"
            >
              <div className="w-3 h-3 bg-slate-950 rounded-full animate-ping mr-1"></div>
              <span>{t.capture}</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

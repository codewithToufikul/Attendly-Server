import React, { useEffect, useRef, useState } from 'react';

const Camera = ({ onCapture }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let stream;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setReady(true);
        }
      } catch (e) {
        setError('Camera access denied or unavailable.');
      }
    })();
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, []);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    onCapture?.(dataUrl);
  };

  return (
    <div className="space-y-3">
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <video ref={videoRef} className="rounded border w-full max-w-md" muted playsInline />
      <canvas ref={canvasRef} className="hidden" />
      <button
        type="button"
        onClick={handleCapture}
        disabled={!ready}
        className="px-4 py-2 rounded bg-blue-600 text-white disabled:bg-gray-400"
      >
        Capture & Verify
      </button>
    </div>
  );
};

export default Camera;

"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface SignaturePadProps {
  onChange: (dataUrl: string | null) => void;
  height?: number;
  disabled?: boolean;
}

/**
 * Lienzo de firma HTML5 táctil y responsivo (dedo en celular / mouse en PC).
 * Emite la firma como data URL PNG vía onChange y expone el botón "Limpiar firma".
 */
export default function SignaturePad({ onChange, height = 220, disabled = false }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const hasStrokeRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const [isEmpty, setIsEmpty] = useState(true);

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0) return;
    const dpr = window.devicePixelRatio || 1;
    // Conservar el trazo existente al redimensionar
    const snapshot = document.createElement("canvas");
    snapshot.width = canvas.width;
    snapshot.height = canvas.height;
    const sctx = snapshot.getContext("2d");
    if (sctx && canvas.width > 0) sctx.drawImage(canvas, 0, 0);

    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1d1a17";
    ctx.fillStyle = "#1d1a17";
    ctx.lineWidth = 2.4;
    if (snapshot.width > 0) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(snapshot, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
  }, []);

  useEffect(() => {
    setupCanvas();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() => setupCanvas());
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [setupCanvas]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const emit = () => {
    const canvas = canvasRef.current;
    if (canvas && hasStrokeRef.current) {
      onChange(canvas.toDataURL("image/png"));
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    e.preventDefault();
    canvasRef.current?.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    hasStrokeRef.current = true;
    setIsEmpty(false);
    lastRef.current = getPos(e);
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx && lastRef.current) {
      ctx.beginPath();
      ctx.arc(lastRef.current.x, lastRef.current.y, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || disabled) return;
    const pos = getPos(e);
    const ctx = canvasRef.current?.getContext("2d");
    const last = lastRef.current;
    if (ctx && last) {
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }
    lastRef.current = pos;
  };

  const stopDrawing = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastRef.current = null;
    emit();
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
    hasStrokeRef.current = false;
    setIsEmpty(true);
    onChange(null);
  };

  return (
    <div className="w-full">
      <div
        className="relative w-full overflow-hidden rounded-xl border-2 border-dashed border-sand-400 bg-white"
        style={{ height }}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full touch-none"
          style={{ cursor: disabled ? "not-allowed" : "crosshair" }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDrawing}
          onPointerCancel={stopDrawing}
          onPointerLeave={stopDrawing}
        />
        {isEmpty && !disabled && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <p className="px-6 text-center text-sm font-medium text-sand-400">
              ✍️ Firme aquí con el dedo o con el mouse
            </p>
          </div>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <p className="text-xs text-charcoal-700/60">
          Al firmar aceptas los términos del documento.
        </p>
        <button
          type="button"
          onClick={clear}
          disabled={disabled || isEmpty}
          className="rounded-full border border-cream-300 bg-white px-4 py-1.5 text-xs font-semibold text-charcoal-800 transition hover:border-gold-400 hover:text-gold-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          🧹 Limpiar firma
        </button>
      </div>
    </div>
  );
}

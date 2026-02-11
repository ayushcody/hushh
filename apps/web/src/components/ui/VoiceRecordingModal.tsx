/**
 * VoiceRecordingModal - Recording UI with waveform and confirmation
 */
import React, { useEffect, useRef, useState } from 'react';
import { Mic, Check, X, Loader2 } from 'lucide-react';
import { useAudioVisualizer } from '../../hooks/useAudioVisualizer';

interface VoiceRecordingModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (blob: Blob) => void;
    stream: MediaStream | null;
    isTranscribing?: boolean;
}

export function VoiceRecordingModal({
    isOpen,
    onClose,
    onConfirm,
    stream,
    isTranscribing = false
}: VoiceRecordingModalProps) {
    const audioData = useAudioVisualizer(stream);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [recordingTime, setRecordingTime] = useState(0);

    // Recording timer
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isOpen && stream) {
            setRecordingTime(0);
            interval = setInterval(() => {
                setRecordingTime(t => t + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isOpen, stream]);

    // Draw waveform
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !isOpen) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const draw = () => {
            const width = canvas.width;
            const height = canvas.height;
            const barWidth = 4;
            const gap = 2;
            const bufferLength = audioData.length;
            const bars = Math.floor(width / (barWidth + gap));

            ctx.clearRect(0, 0, width, height);

            // Create gradient
            const gradient = ctx.createLinearGradient(0, 0, 0, height);
            gradient.addColorStop(0, '#6366f1'); // Indigo
            gradient.addColorStop(1, '#8b5cf6'); // Violet

            ctx.fillStyle = gradient;

            // Draw bars mirrored
            for (let i = 0; i < bars; i++) {
                // Map the frequency data to the bars
                const index = Math.floor((i / bars) * bufferLength * 0.8); // Use lower 80% frequencies
                const value = audioData[index] || 0;

                // Scale value to height (audio data is 0-255)
                const percent = value / 255;
                const barHeight = Math.max(4, height * percent * 0.8);
                const y = (height - barHeight) / 2;

                ctx.save();
                ctx.translate(i * (barWidth + gap), y);

                // Draw rounded rect
                ctx.beginPath();
                ctx.roundRect(0, 0, barWidth, barHeight, 2);
                ctx.fill();
                ctx.restore();
            }
        };

        const animationId = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(animationId);
    }, [audioData, isOpen]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center pb-24 px-4 bg-black/20 backdrop-blur-sm animate-fade-in">
            <div className="bg-surface border border-border rounded-2xl shadow-2xl p-6 w-full max-w-md relative overflow-hidden">
                {/* Background pulse effect */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--color-interactive)] to-transparent animate-pulse" />

                <div className="flex flex-col items-center gap-6">
                    {/* Header */}
                    <div className="text-center">
                        <h3 className="text-lg font-semibold text-text-primary">Listening...</h3>
                        <p className="text-xs text-[var(--color-interactive)] font-mono mt-1">
                            {formatTime(recordingTime)}
                        </p>
                    </div>

                    {/* Visualizer */}
                    <div className="w-full h-24 bg-card/50 rounded-xl border border-border/50 flex items-center justify-center overflow-hidden">
                        <canvas
                            ref={canvasRef}
                            width={340}
                            height={96}
                            className="w-full h-full"
                        />
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-4 w-full">
                        <button
                            onClick={onClose}
                            className="flex-1 py-3 rounded-xl bg-card hover:bg-card/80 border border-border text-text-secondary font-medium transition flex items-center justify-center gap-2"
                        >
                            <X className="w-5 h-5" />
                            Cancel
                        </button>

                        <button
                            onClick={() => onConfirm(new Blob([], { type: 'audio/webm' }))} // Actual blob passed from hook
                            disabled={isTranscribing}
                            className="flex-1 py-3 rounded-xl bg-[var(--color-interactive)] hover:bg-[var(--color-interactive-hover)] text-white font-medium transition flex items-center justify-center gap-2 shadow-lg shadow-[var(--color-interactive)]/25"
                        >
                            {isTranscribing ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <Check className="w-5 h-5" />
                                    Done
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

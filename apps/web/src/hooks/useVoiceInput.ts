import { useState, useRef, useCallback, useEffect } from 'react';

interface VoiceInputState {
    isRecording: boolean;
    isTranscribing: boolean;
    error: string | null;
    transcript: string | null;
    stream: MediaStream | null;
}

export function useVoiceInput(onTranscriptionComplete?: (text: string) => void) {
    const [state, setState] = useState<VoiceInputState>({
        isRecording: false,
        isTranscribing: false,
        error: null,
        transcript: null,
        stream: null,
    });

    const workerRef = useRef<Worker | null>(null);

    // Initialize worker
    useEffect(() => {
        if (!workerRef.current) {
            workerRef.current = new Worker(new URL('../workers/whisper.worker.ts', import.meta.url), {
                type: 'module'
            });
            console.log('STT Worker initialized');
        }

        return () => {
            workerRef.current?.terminate();
        };
    }, []);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    const startRecording = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
                // Clean up stream tracks
                stream.getTracks().forEach(track => track.stop());

                // If we have a pending resolve, call it
                if ((mediaRecorderRef.current as any)._resolve) {
                    (mediaRecorderRef.current as any)._resolve(audioBlob);
                    (mediaRecorderRef.current as any)._resolve = null;
                }
            };

            mediaRecorder.start();
            setState(prev => ({ ...prev, isRecording: true, error: null, stream }));

        } catch (err: any) {
            console.error('Error accessing microphone:', err);
            setState(prev => ({
                ...prev,
                error: 'Could not access microphone. Please check permissions.'
            }));
        }
    }, []);

    const stopRecording = useCallback((): Promise<Blob> => {
        return new Promise((resolve) => {
            if (mediaRecorderRef.current && state.isRecording) {
                // Attach resolve to the recorder instance to be called in onstop
                (mediaRecorderRef.current as any)._resolve = resolve;
                mediaRecorderRef.current.stop();
                setState(prev => ({ ...prev, isRecording: false, stream: null }));
            } else {
                resolve(new Blob([], { type: 'audio/webm' }));
            }
        });
    }, [state.isRecording]);

    const cancelRecording = useCallback(() => {
        if (mediaRecorderRef.current && state.isRecording) {
            // Nullify resolve so onstop doesn't fire it (optional, but good practice)
            (mediaRecorderRef.current as any)._resolve = null;
            mediaRecorderRef.current.stop();
            setState(prev => ({ ...prev, isRecording: false, stream: null, error: null }));
        }
    }, [state.isRecording]);

    const transcribeAudio = async (audioBlob: Blob) => {
        setState(prev => ({ ...prev, isTranscribing: true, error: null }));

        try {
            if (!workerRef.current) {
                throw new Error('Transcription service not ready');
            }

            // Decode audio
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const arrayBuffer = await audioBlob.arrayBuffer();
            const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

            // Get channel data (mono)
            let audio = audioBuffer.getChannelData(0);

            // Send to worker
            workerRef.current.postMessage({ audio });

            // Listen for result
            const result = await new Promise<string>((resolve, reject) => {
                const handler = (e: MessageEvent) => {
                    const { status, text, error } = e.data;
                    if (status === 'complete') {
                        workerRef.current?.removeEventListener('message', handler);
                        resolve(text);
                    } else if (status === 'error') {
                        workerRef.current?.removeEventListener('message', handler);
                        reject(new Error(error));
                    }
                    // ignore progress for now
                };
                workerRef.current?.addEventListener('message', handler);
            });

            setState(prev => ({
                ...prev,
                isTranscribing: false,
                transcript: result
            }));

            if (onTranscriptionComplete && result) {
                onTranscriptionComplete(result);
            }

        } catch (err: any) {
            console.error('Transcription error:', err);
            setState(prev => ({
                ...prev,
                isTranscribing: false,
                error: err.message || 'Failed to transcribe audio'
            }));
        }
    };

    return {
        ...state,
        startRecording,
        stopRecording,
        cancelRecording,
        transcribeAudio,
        isSupported: !!navigator.mediaDevices && !!window.MediaRecorder,
    };
}


import { pipeline } from '@xenova/transformers';

// Singleton for the pipeline
class SpeechRecognitionWorker {
    static instance: any = null;

    static async getInstance(progressCallback: (data: any) => void) {
        if (this.instance === null) {
            console.log('Loading Whisper model...');
            this.instance = await pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny.en', {
                progress_callback: progressCallback
            });
            console.log('Whisper model loaded.');
        }
        return this.instance;
    }
}

self.addEventListener('message', async (event) => {
    const { audio } = event.data;

    try {
        const transcriber = await SpeechRecognitionWorker.getInstance((x) => {
            self.postMessage({ status: 'progress', ...x });
        });

        const output = await transcriber(audio, {
            chunk_length_s: 30,
            stride_length_s: 5,
        });

        self.postMessage({
            status: 'complete',
            text: output.text
        });
    } catch (error: any) {
        console.error('Worker error:', error);
        self.postMessage({
            status: 'error',
            error: error.message
        });
    }
});

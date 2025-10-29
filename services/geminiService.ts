
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality } from '@google/genai';
import { createBlob } from '../utils/audio';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function startListening(
  onTranscriptionUpdate: (text: string, isFinal: boolean) => void,
  onError: (error: Error) => void
): Promise<{ session: LiveSession; stream: MediaStream; context: AudioContext, processor: ScriptProcessorNode }> {
  let currentInputTranscription = '';

  const stream = await navigator.mediaDevices.getDisplayMedia({
    video: true,
    audio: true,
  });
  
  // Immediately stop the video track(s) to ensure only audio is processed.
  stream.getVideoTracks().forEach(track => track.stop());

  if (stream.getAudioTracks().length === 0) {
    // User shared screen but not audio. Clean up and throw.
    stream.getTracks().forEach(track => track.stop());
    throw new Error("Zvučni zapis nije pronađen. Molimo osigurajte da odaberete dijeljenje zvuka kartice ili sustava.");
  }
  
  const context = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
  
  let processor: ScriptProcessorNode;

  const sessionPromise = ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks: {
      onopen: () => {
        const source = context.createMediaStreamSource(stream);
        processor = context.createScriptProcessor(4096, 1, 1);
        processor.onaudioprocess = (audioProcessingEvent) => {
          const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
          const pcmBlob = createBlob(inputData);
          sessionPromise.then((session) => {
            session.sendRealtimeInput({ media: pcmBlob });
          }).catch(onError);
        };
        source.connect(processor);
        processor.connect(context.destination);
      },
      onmessage: async (message: LiveServerMessage) => {
        if (message.serverContent?.inputTranscription) {
          const text = message.serverContent.inputTranscription.text;
          currentInputTranscription += text;
        }
        if (message.serverContent?.turnComplete) {
          if (currentInputTranscription.trim()) {
            onTranscriptionUpdate(currentInputTranscription, true);
          }
          currentInputTranscription = '';
        }
      },
      onerror: (e: ErrorEvent) => {
        onError(new Error(e.message));
      },
      onclose: (e: CloseEvent) => {
      },
    },
    config: {
      responseModalities: [Modality.AUDIO], // Required but not used for transcription only
      inputAudioTranscription: {},
      systemInstruction: 'Transkribiraj audio. Jezik je isključivo hrvatski. Budi što precizniji i nemoj izostavljati riječi. Zanemari sve druge jezike.',
    },
  });

  const session = await sessionPromise;
  
  return { session, stream, context, processor: processor! };
}

export async function processTranscriptSegment(rawText: string): Promise<string> {
    if (!rawText.trim()) return '';

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Molim te, uredi ovaj sirovi transkript govora na hrvatskom jeziku. Ukloni sve poštapalice (npr. "ovaj", "hm", "znači"), nepotpune riječi i ponavljanja. Ispravi gramatičke greške i spoji fragmente u potpune, smislene rečenice. Tekst treba biti čist i profesionalan, spreman za bilješke. Evo sirovog teksta:\n\n"${rawText}"`,
        config: {
            systemInstruction: "Ti si stručni lektor koji pretvara neuredan, sirovi transkript govora u čist, gramatički ispravan i lako čitljiv tekst.",
        }
    });
    return response.text.trim();
}


export async function summarizeNotes(transcript: string, lectureTitle?: string): Promise<string> {
  if (!transcript) return '';

  const titlePrompt = lectureTitle ? `Naslov predavanja je "${lectureTitle}". Uzmi to u obzir pri izradi bilješki.` : '';
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Molim te, sažmi sljedeći transkript predavanja u ključne teze i bilješke. ${titlePrompt} Formatiraj izlaz pregledno koristeći markdown (npr. naslovi s '##', liste s '*'). Transkript:\n\n${transcript}`,
    config: {
        systemInstruction: "Ti si stručni asistent za učenje, vješt u sažimanju transkripata predavanja u korisne bilješke na hrvatskom jeziku.",
    }
  });
  return response.text;
}

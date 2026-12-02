// Captures audio and turns it into the format the backend expects:
// 16kHz, 16-bit PCM, 2 interleaved channels - left = my mic (Me), right = meeting audio (Client).

export type Source = 'mic' | 'meeting'

export interface Capture {
  stop: () => void
}

const SAMPLE_RATE = 16000

// Runs on the browser's audio thread. Input 0 = mic, input 1 = meeting audio.
// Sends ~100ms chunks of interleaved stereo int16 PCM.
const WORKLET_CODE = `
const toInt16 = (s) => { s = Math.max(-1, Math.min(1, s)); return s < 0 ? s * 0x8000 : s * 0x7fff; };
// Average all channels of an input into one (tab audio is often stereo). Silence if not connected.
const mono = (input, i) => input.length ? input.reduce((sum, ch) => sum + ch[i], 0) / input.length : 0;
class PcmWorklet extends AudioWorkletProcessor {
  constructor() { super(); this.buf = []; }
  process(inputs) {
    const [mic, meeting] = inputs;
    const frames = (mic[0] || meeting[0] || []).length || 128;
    for (let i = 0; i < frames; i++) this.buf.push(toInt16(mono(mic, i)), toInt16(mono(meeting, i)));
    if (this.buf.length >= ${SAMPLE_RATE / 10} * 2) {
      this.port.postMessage(Int16Array.from(this.buf).buffer);
      this.buf = [];
    }
    return true;
  }
}
registerProcessor("pcm-worklet", PcmWorklet);`

export async function startCapture(
  source: Source,
  onChunk: (pcm: ArrayBuffer) => void,
  onEnded: () => void,
  log: (text: string) => void,
): Promise<Capture> {
  let meeting: MediaStream | null = null
  if (source === 'meeting') {
    // Pick the Teams browser tab (tick "Share tab audio") or the whole screen (tick "Share system audio").
    meeting = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
    if (meeting.getAudioTracks().length === 0) {
      meeting.getTracks().forEach((t) => t.stop())
      throw new Error("No audio shared. Tick 'Share tab audio' or 'Share system audio' in the picker.")
    }
    log('Client audio from: ' + (meeting.getVideoTracks()[0]?.label ?? 'shared audio'))
  }
  const mic = await navigator.mediaDevices.getUserMedia({ audio: true })
  log('Me audio from: ' + (mic.getAudioTracks()[0]?.label ?? 'microphone'))

  const ctx = new AudioContext({ sampleRate: SAMPLE_RATE }) // browser resamples to 16kHz
  await ctx.resume() // browsers can start it paused if the share picker took a while
  const url = URL.createObjectURL(new Blob([WORKLET_CODE], { type: 'application/javascript' }))
  await ctx.audioWorklet.addModule(url)
  const node = new AudioWorkletNode(ctx, 'pcm-worklet', { numberOfInputs: 2 })
  node.port.onmessage = (e) => onChunk(e.data)

  // Keep the two sources separate: mic -> input 0 (Me), meeting -> input 1 (Client).
  ctx.createMediaStreamSource(mic).connect(node, 0, 0)
  if (meeting) {
    ctx.createMediaStreamSource(new MediaStream(meeting.getAudioTracks())).connect(node, 0, 1)
    // The browser's own "Stop sharing" button ends the meeting.
    meeting.getTracks().forEach((t) => (t.onended = onEnded))
  }

  return {
    stop() {
      meeting?.getTracks().forEach((t) => t.stop())
      mic.getTracks().forEach((t) => t.stop())
      void ctx.close()
    },
  }
}

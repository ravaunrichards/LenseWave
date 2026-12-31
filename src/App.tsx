import { useCallback, useEffect, useRef, useState } from "react";
import {
  Aperture, Camera, Check, CircleHelp, Download, FlipHorizontal, Grid2X2,
  Image as ImageIcon, Mic, Monitor, Settings2, SlidersHorizontal,
  Sparkles, Sun, Video, X, Zap
} from "lucide-react";

type Mode = "photo" | "video";
type Filter = "natural" | "cinema" | "mono" | "warm" | "cool" | "vivid";
type CameraDevice = { deviceId: string; label: string };

const filters: { id: Filter; label: string; css: string }[] = [
  { id: "natural", label: "Original", css: "none" },
  { id: "cinema", label: "Cinema", css: "contrast(1.13) saturate(.86) sepia(.12)" },
  { id: "mono", label: "Mono", css: "grayscale(1) contrast(1.08)" },
  { id: "warm", label: "Golden", css: "sepia(.22) saturate(1.18) contrast(1.03)" },
  { id: "cool", label: "Arctic", css: "saturate(.88) hue-rotate(12deg) contrast(1.06)" },
  { id: "vivid", label: "Vivid", css: "saturate(1.38) contrast(1.08)" }
];

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [devices, setDevices] = useState<CameraDevice[]>([]);
  const [deviceId, setDeviceId] = useState("");
  const [mode, setMode] = useState<Mode>("photo");
  const [filter, setFilter] = useState<Filter>("natural");
  const [mirror, setMirror] = useState(true);
  const [grid, setGrid] = useState(false);
  const [torch, setTorch] = useState(false);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [status, setStatus] = useState("Camera is not started");
  const [error, setError] = useState("");
  const [zoom, setZoom] = useState(1);
  const [exposure, setExposure] = useState(0);
  const [beauty, setBeauty] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [lastCapture, setLastCapture] = useState("");
  const [streaming, setStreaming] = useState(false);

  const activeFilter = filters.find((item) => item.id === filter)?.css ?? "none";

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStreaming(false);
  }, []);

  const startCamera = useCallback(async (selectedId?: string) => {
    setError("");
    stopCamera();
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera access requires a supported browser and a secure HTTPS or localhost context.");
      setStatus("Camera unavailable");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          ...(selectedId ? { deviceId: { exact: selectedId } } : { facingMode: "user" }),
          width: { ideal: 3840 },
          height: { ideal: 2160 },
          frameRate: { ideal: 30, max: 60 }
        }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      const available = await navigator.mediaDevices.enumerateDevices();
      const cameras = available.filter((item) => item.kind === "videoinput")
        .map((item) => ({ deviceId: item.deviceId, label: item.label || "Camera" }));
      setDevices(cameras);
      const current = stream.getVideoTracks()[0]?.getSettings().deviceId ?? cameras[0]?.deviceId ?? "";
      setDeviceId(current);
      setStreaming(true);
      setStatus("Camera ready");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Unable to start camera";
      setError(message.includes("Permission") ? "Camera permission was denied. Allow camera access in your browser settings." : message);
      setStatus("Camera unavailable");
    }
  }, [stopCamera]);

  useEffect(() => {
    void startCamera();
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      recorderRef.current?.stop();
    };
  }, [startCamera]);

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  const switchCamera = async () => {
    if (devices.length < 2) {
      setError("Only one camera is available on this device.");
      return;
    }
    const index = devices.findIndex((item) => item.deviceId === deviceId);
    const next = devices[(index + 1) % devices.length];
    setMirror(false);
    await startCamera(next.deviceId);
  };

  const applyTrackValue = async (key: "zoom" | "exposureCompensation", value: number) => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    try {
      const caps = track.getCapabilities() as MediaTrackCapabilities & {
        zoom?: { min: number; max: number };
        exposureCompensation?: { min: number; max: number };
      };
      if (key === "zoom" && caps.zoom) {
        await track.applyConstraints({ advanced: [{ zoom: value } as MediaTrackConstraintSet] });
      }
      if (key === "exposureCompensation" && caps.exposureCompensation) {
        await track.applyConstraints({ advanced: [{ exposureCompensation: value } as MediaTrackConstraintSet] });
      }
    } catch {
      setError("This camera does not support that hardware control.");
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) {
      setError("Start the camera before taking a photo.");
      return;
    }
    const width = video.videoWidth;
    const height = video.videoHeight;
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return;
    if (mirror) {
      context.translate(width, 0);
      context.scale(-1, 1);
    }
    context.filter = activeFilter;
    context.drawImage(video, 0, 0, width, height);
    context.filter = "none";
    const image = canvas.toDataURL("image/jpeg", .94);
    setLastCapture(image);
    const anchor = document.createElement("a");
    anchor.href = image;
    anchor.download = `lensewave-${new Date().toISOString().replace(/[:.]/g, "-")}.jpg`;
    anchor.click();
  };

  const startRecording = () => {
    const stream = streamRef.current;
    if (!stream) return setError("Start the camera before recording.");
    if (!("MediaRecorder" in window)) return setError("Video recording is not supported by this browser.");
    const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
      .find((candidate) => MediaRecorder.isTypeSupported(candidate));
    chunksRef.current = [];
    const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "video/webm" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `lensewave-${new Date().toISOString().replace(/[:.]/g, "-")}.webm`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    };
    recorder.start(250);
    recorderRef.current = recorder;
    setSeconds(0);
    setRecording(true);
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    setRecording(false);
  };

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    try {
      await track.applyConstraints({ advanced: [{ torch: !torch } as MediaTrackConstraintSet] });
      setTorch((value) => !value);
    } catch {
      setError("Flash/torch is not supported by this camera.");
    }
  };

  const formatTime = (value: number) =>
    `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;

  return (
    <main className="studio">
      <header className="topbar">
        <div className="brand"><div className="brand-mark"><Aperture size={21}/></div><div><b>LenseWave</b><span>CREATOR CAMERA STUDIO</span></div></div>
        <div className="top-actions"><span className={streaming ? "live-dot active" : "live-dot"}>{streaming ? "CAMERA READY" : "OFFLINE"}</span><button className="icon-button" onClick={() => setShowSettings(!showSettings)} aria-label="Settings"><Settings2/></button></div>
      </header>

      <section className="workspace">
        <div className="view-column">
          <div className="view-head"><div><span className="eyebrow">CAPTURE WORKSPACE</span><h1>Make every frame count.</h1></div><div className="view-tools"><button className={grid ? "tool active" : "tool"} onClick={() => setGrid(!grid)}><Grid2X2 size={17}/> Grid</button><button className={mirror ? "tool active" : "tool"} onClick={() => setMirror(!mirror)}><FlipHorizontal size={17}/> Mirror</button></div></div>
          <div className="viewfinder">
            <video ref={videoRef} muted playsInline className="camera-feed" style={{ filter: activeFilter, transform: `scaleX(${mirror ? -1 : 1}) scale(${zoom})` }} />
            <canvas ref={canvasRef} hidden />
            {!streaming && <div className="camera-placeholder"><Camera size={42}/><b>Camera preview</b><span>Allow camera access to begin</span><button className="primary-button" onClick={() => void startCamera()}>Start camera</button></div>}
            {grid && <div className="composition-grid"><i/><i/><i/><i/></div>}
            <div className="view-overlay top-left"><span className="resolution">AUTO · DEVICE OPTIMIZED</span></div>
            <div className="view-overlay top-right">{recording && <span className="recording-pill"><i/> REC {formatTime(seconds)}</span>}<span className="format-pill">LIVE PREVIEW</span></div>
            <div className="view-overlay bottom-left"><span className="status-pill"><span/> {status}</span></div>
            <div className="view-overlay bottom-right"><button className="round-control" onClick={() => void switchCamera()} title="Switch camera"><FlipHorizontal/></button><button className="round-control" onClick={() => void toggleTorch()} title="Toggle torch"><Zap fill={torch ? "currentColor" : "none"}/></button></div>
          </div>
          {error && <div className="error-banner"><CircleHelp size={16}/>{error}<button onClick={() => setError("")}><X size={15}/></button></div>}
          <div className="capture-bar">
            <div className="mode-switch"><button className={mode === "photo" ? "selected" : ""} onClick={() => setMode("photo")}><Camera size={16}/> Photo</button><button className={mode === "video" ? "selected" : ""} onClick={() => setMode("video")}><Video size={16}/> Video</button></div>
            <button className={recording ? "shutter recording" : "shutter"} onClick={mode === "photo" ? capturePhoto : recording ? stopRecording : startRecording} aria-label={mode === "photo" ? "Take photo" : recording ? "Stop recording" : "Start recording"}><span/></button>
            <button className="gallery-button" onClick={() => lastCapture ? window.open(lastCapture, "_blank") : setError("Your captures will appear here after your first photo.")}><ImageIcon size={21}/><span>Last capture</span></button>
          </div>
        </div>

        <aside className="control-panel">
          <div className="panel-heading"><div><span className="eyebrow">LENSEWAVE TOOLS</span><h2>Studio controls</h2></div><Sparkles size={19}/></div>
          <div className="control-section"><div className="section-title"><span>LOOKS & FILTERS</span><span className="subtle">LIVE</span></div><div className="filter-grid">{filters.map((item) => <button key={item.id} className={filter === item.id ? "filter-card chosen" : "filter-card"} onClick={() => setFilter(item.id)}><span className={`filter-swatch ${item.id}`}/><span>{item.label}</span>{filter === item.id && <Check size={13}/>}</button>)}</div></div>
          <div className="control-section"><div className="section-title"><span>IMAGE ADJUSTMENTS</span><SlidersHorizontal size={15}/></div><label className="slider-control"><span><Sun size={15}/> Exposure <b>{exposure > 0 ? "+" : ""}{exposure.toFixed(1)}</b></span><input type="range" min="-2" max="2" step=".1" value={exposure} onChange={(e) => { const v=Number(e.target.value); setExposure(v); void applyTrackValue("exposureCompensation",v); }}/></label><label className="slider-control"><span><Aperture size={15}/> Zoom <b>{zoom.toFixed(1)}×</b></span><input type="range" min="1" max="3" step=".1" value={zoom} onChange={(e) => { const v=Number(e.target.value); setZoom(v); }}/></label><label className="slider-control"><span><Sparkles size={15}/> Beauty intensity <b>{beauty}%</b></span><input type="range" min="0" max="100" step="1" value={beauty} onChange={(e) => setBeauty(Number(e.target.value))}/><small>Beauty processing engine — planned integration</small></label></div>
          <div className="control-section"><div className="section-title"><span>CAMERA SOURCE</span><Monitor size={15}/></div><select value={deviceId} onChange={(e) => void startCamera(e.target.value)}>{devices.map((device) => <option value={device.deviceId} key={device.deviceId}>{device.label}</option>)}</select><div className="source-note">Camera controls depend on your device and browser capabilities.</div></div>
          <div className="panel-footer"><div><span className="footer-icon"><Mic size={16}/></span><span><b>Audio input</b><small>Video recording currently uses camera audio disabled</small></span></div><span className="coming-soon">NEXT PHASE</span></div>
        </aside>
      </section>
      {showSettings && <div className="settings-modal"><div className="settings-card"><button className="close-modal" onClick={() => setShowSettings(false)}><X/></button><span className="eyebrow">PREFERENCES</span><h2>Studio settings</h2><p>Camera access is handled by your browser. LenseWave does not upload your camera feed in this preview.</p><div className="settings-row"><span>Camera mirror</span><button className={mirror ? "toggle on" : "toggle"} onClick={() => setMirror(!mirror)}>{mirror ? "On" : "Off"}</button></div><div className="settings-row"><span>Composition grid</span><button className={grid ? "toggle on" : "toggle"} onClick={() => setGrid(!grid)}>{grid ? "On" : "Off"}</button></div><button className="secondary-button" onClick={() => { stopCamera(); void startCamera(); setShowSettings(false); }}>Restart camera</button></div></div>}
      <footer className="app-footer"><span>© LENSEWAVE · PREMIUM CREATOR TOOLS</span><span>EARLY ACCESS BUILD · CAMERA CAPTURE PREVIEW</span></footer>
    </main>
  );
}
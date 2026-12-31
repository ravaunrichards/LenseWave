import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./lensewave-premium.css";

type Mode = "photo" | "video" | "portrait" | "creator";
type FilterId = "original" | "cinema" | "noir" | "golden" | "arctic" | "vivid" | "soft" | "retro";
type CameraDevice = { deviceId: string; label: string };
type Capture = { id: string; url: string; kind: "photo" | "video"; createdAt: string; name: string };
type Props = { embedded?: boolean; onClose?: () => void; profile?: { displayName?: string; username?: string; avatarUrl?: string | null } };

const filters: Array<{ id: FilterId; label: string; css: string }> = [
  { id: "original", label: "Original", css: "none" },
  { id: "cinema", label: "Cinema", css: "contrast(1.12) saturate(.9) sepia(.1)" },
  { id: "noir", label: "Noir", css: "grayscale(1) contrast(1.16)" },
  { id: "golden", label: "Golden", css: "sepia(.22) saturate(1.2) contrast(1.04)" },
  { id: "arctic", label: "Arctic", css: "saturate(.9) hue-rotate(12deg) contrast(1.06)" },
  { id: "vivid", label: "Vivid", css: "saturate(1.38) contrast(1.08)" },
  { id: "soft", label: "Soft Light", css: "brightness(1.06) contrast(.94) saturate(1.04)" },
  { id: "retro", label: "Retro", css: "sepia(.3) contrast(1.08) saturate(.82)" }
];

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export default function App({ embedded = false, onClose, profile }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const animationRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const [devices, setDevices] = useState<CameraDevice[]>([]);
  const [deviceId, setDeviceId] = useState("");
  const [mode, setMode] = useState<Mode>("photo");
  const [filter, setFilter] = useState<FilterId>("original");
  const [mirror, setMirror] = useState(true);
  const [grid, setGrid] = useState(false);
  const [level, setLevel] = useState(false);
  const [torch, setTorch] = useState(false);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [status, setStatus] = useState("Camera is off");
  const [error, setError] = useState("");
  const [zoom, setZoom] = useState(1);
  const [exposure, setExposure] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [aspect, setAspect] = useState("4:3");
  const [resolution, setResolution] = useState("1080");
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [teleprompter, setTeleprompter] = useState(false);
  const [script, setScript] = useState("Your next great story starts here…");
  const [showSettings, setShowSettings] = useState(false);
  const [activePanel, setActivePanel] = useState<"looks" | "pro" | "creator" | "lab">("looks");
  const [captures, setCaptures] = useState<Capture[]>([]);
  const [showGallery, setShowGallery] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [capabilities, setCapabilities] = useState<string[]>([]);
  const [photoPreview, setPhotoPreview] = useState("");
  const [editorBrightness, setEditorBrightness] = useState(100);
  const [editorContrast, setEditorContrast] = useState(100);
  const [editorSaturation, setEditorSaturation] = useState(100);

  const selectedFilter = useMemo(() => filters.find((item) => item.id === filter) ?? filters[0], [filter]);
  const liveFilter = "brightness(" + brightness + "%) contrast(" + contrast + "%) saturate(" + saturation + "%) " + selectedFilter.css;

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    audioStreamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    audioStreamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    setStreaming(false);
    setTorch(false);
    setRecording(false);
    setStatus("Camera is off");
  }, []);

  const startCamera = useCallback(async (selectedId?: string) => {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera access requires HTTPS or localhost and a supported browser.");
      return;
    }
    try {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      const targetWidth = Number(resolution) >= 2160 ? 3840 : Number(resolution) >= 1440 ? 2560 : Number(resolution) >= 1080 ? 1920 : 1280;
      const targetHeight = targetWidth >= 3840 ? 2160 : targetWidth >= 2560 ? 1440 : targetWidth >= 1920 ? 1080 : 720;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          ...(selectedId ? { deviceId: { exact: selectedId } } : { facingMode: "user" }),
          width: { ideal: targetWidth },
          height: { ideal: targetHeight },
          frameRate: { ideal: 30, max: 60 }
        }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      const available = await navigator.mediaDevices.enumerateDevices();
      const cameras = available.filter((item) => item.kind === "videoinput").map((item) => ({ deviceId: item.deviceId, label: item.label || "Camera" }));
      setDevices(cameras);
      const track = stream.getVideoTracks()[0];
      setDeviceId(track?.getSettings().deviceId ?? cameras[0]?.deviceId ?? "");
      const caps = track && "getCapabilities" in track ? track.getCapabilities() as unknown as Record<string, unknown> : {};
      setCapabilities(Object.keys(caps).filter((key) => ["zoom", "torch", "focusMode", "exposureCompensation", "whiteBalanceMode", "colorTemperature", "iso"].includes(key)));
      setStreaming(true);
      setStatus("Camera ready");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Unable to start camera";
      setError(message.toLowerCase().includes("permission") ? "Camera permission was denied. Allow access in your browser or device settings." : message);
      setStatus("Camera unavailable");
    }
  }, [resolution]);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    audioStreamRef.current?.getTracks().forEach((track) => track.stop());
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }, []);

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  const applyHardware = async (key: string, value: number | string | boolean) => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !capabilities.includes(key)) {
      setError("This camera/browser does not expose " + key + " hardware control. Software preview controls remain available.");
      return false;
    }
    try {
      await track.applyConstraints({ advanced: [{ [key]: value } as unknown as MediaTrackConstraintSet] });
      return true;
    } catch {
      setError("The camera rejected the " + key + " setting.");
      return false;
    }
  };

  const switchCamera = async () => {
    if (devices.length < 2) return setError("Only one camera is available on this device.");
    const index = devices.findIndex((item) => item.deviceId === deviceId);
    const next = devices[(index + 1) % devices.length];
    setMirror(false);
    await startCamera(next.deviceId);
  };

  const renderFrame = (canvas: HTMLCanvasElement, video: HTMLVideoElement) => {
    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    const ratio = aspect === "1:1" ? 1 : aspect === "16:9" ? 16 / 9 : aspect === "3:2" ? 3 / 2 : 4 / 3;
    let outWidth = width;
    let outHeight = Math.round(width / ratio);
    if (outHeight > height) { outHeight = height; outWidth = Math.round(height * ratio); }
    canvas.width = outWidth;
    canvas.height = outHeight;
    const context = canvas.getContext("2d");
    if (!context) return false;
    const sx = (width - outWidth) / 2;
    const sy = (height - outHeight) / 2;
    context.save();
    if (mirror) { context.translate(outWidth, 0); context.scale(-1, 1); }
    context.filter = liveFilter;
    context.drawImage(video, sx, sy, outWidth, outHeight, 0, 0, outWidth, outHeight);
    context.restore();
    return true;
  };

  const capturePhotoNow = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) { setError("Start the camera before taking a photo."); return; }
    if (!renderFrame(canvas, video)) return;
    canvas.toBlob((blob) => {
      if (!blob) { setError("The browser could not encode this photo."); return; }
      const url = URL.createObjectURL(blob);
      const name = "lensewave-" + new Date().toISOString().replace(/[:.]/g, "-") + ".jpg";
      setCaptures((items) => [{ id: crypto.randomUUID(), url, kind: "photo", createdAt: new Date().toISOString(), name }, ...items]);
      setPhotoPreview(url);
      downloadBlob(blob, name);
    }, "image/jpeg", 0.96);
  };

  const capturePhoto = () => {
    setError("");
    if (timerSeconds > 0) {
      setStatus("Photo timer: " + timerSeconds + "s");
      timerRef.current = window.setTimeout(() => { capturePhotoNow(); setStatus("Camera ready"); }, timerSeconds * 1000);
    } else capturePhotoNow();
  };

  const startRecording = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!streamRef.current || !video || !canvas || !video.videoWidth) { setError("Start the camera before recording."); return; }
    if (!("MediaRecorder" in window) || !("captureStream" in canvas)) { setError("Processed video recording is not supported by this browser."); return; }
    try {
      setError("");
      const outputStream = canvas.captureStream(30);
      if (audioEnabled) {
        const audio = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        audioStreamRef.current = audio;
        audio.getAudioTracks().forEach((track) => outputStream.addTrack(track));
      }
      chunksRef.current = [];
      const mime = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((candidate) => MediaRecorder.isTypeSupported(candidate));
      const recorder = new MediaRecorder(outputStream, mime ? { mimeType: mime } : undefined);
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "video/webm" });
        if (blob.size) {
          const url = URL.createObjectURL(blob);
          const name = "lensewave-video-" + new Date().toISOString().replace(/[:.]/g, "-") + ".webm";
          setCaptures((items) => [{ id: crypto.randomUUID(), url, kind: "video", createdAt: new Date().toISOString(), name }, ...items]);
          downloadBlob(blob, name);
        }
        outputStream.getTracks().forEach((track) => track.stop());
        audioStreamRef.current?.getTracks().forEach((track) => track.stop());
        audioStreamRef.current = null;
      };
      const draw = () => {
        if (videoRef.current && canvasRef.current && videoRef.current.videoWidth) renderFrame(canvasRef.current, videoRef.current);
        animationRef.current = requestAnimationFrame(draw);
      };
      draw();
      recorder.start(250);
      recorderRef.current = recorder;
      setSeconds(0);
      setRecording(true);
      setStatus("Recording processed camera feed");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to start recording.");
      setStatus("Camera ready");
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    setRecording(false);
    setStatus("Camera ready");
  };

  const toggleTorch = async () => {
    const next = !torch;
    if (await applyHardware("torch", next)) setTorch(next);
  };

  const formatTime = (value: number) => String(Math.floor(value / 60)).padStart(2, "0") + ":" + String(value % 60).padStart(2, "0");

  const importMedia = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) { setError("Choose an image or video file."); return; }
    const url = URL.createObjectURL(file);
    const item: Capture = { id: crypto.randomUUID(), url, kind: file.type.startsWith("video/") ? "video" : "photo", createdAt: new Date().toISOString(), name: file.name };
    setCaptures((items) => [item, ...items]);
    if (item.kind === "photo") { setPhotoPreview(url); setActivePanel("lab"); }
  };

  const exportEditedPhoto = async () => {
    if (!photoPreview) { setError("Choose a photo from your captures or device first."); return; }
    const image = new Image();
    image.src = photoPreview;
    await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error("Could not load photo.")); });
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.filter = "brightness(" + editorBrightness + "%) contrast(" + editorContrast + "%) saturate(" + editorSaturation + "%)";
    context.drawImage(image, 0, 0);
    canvas.toBlob((blob) => { if (blob) downloadBlob(blob, "lensewave-edit-" + Date.now() + ".jpg"); }, "image/jpeg", 0.96);
  };

  const changeMode = (next: Mode) => { setMode(next); setActivePanel(next === "creator" ? "creator" : "looks"); };

  return (
    <main className={"lw-app" + (embedded ? " lw-embedded" : "")}>
      <header className="lw-topbar">
        <div className="lw-brand"><div className="lw-brand-mark">◉</div><div><b>LenseWave</b><span>PRO CAMERA · CREATOR STUDIO</span></div></div>
        <div className="lw-top-actions">{profile?.displayName && <span className="lw-profile-name">{profile.displayName}</span>}<span className={streaming ? "lw-status is-ready" : "lw-status"}><i/>{recording ? "RECORDING" : streaming ? "CAMERA READY" : "CAMERA OFF"}</span><button className="lw-icon-button" onClick={() => setShowSettings(true)} aria-label="Studio settings">⚙</button>{embedded && onClose && <button className="lw-icon-button" onClick={onClose} aria-label="Close LenseWave">×</button>}</div>
      </header>

      <div className="lw-heading-row"><div><span className="lw-eyebrow">YOUR CREATIVE CAMERA</span><h1>Capture beyond ordinary.</h1><p>Professional capture tools, original looks and creator workflows in one studio.</p></div><div className="lw-heading-badges"><span>DEVICE-AWARE</span><span>NON-DESTRUCTIVE EXPORT</span></div></div>

      <section className="lw-workspace">
        <div className="lw-main-column">
          <div className="lw-viewfinder">
            <video ref={videoRef} muted playsInline className="lw-camera-feed" style={{ filter: liveFilter, transform: "scaleX(" + (mirror ? -1 : 1) + ") scale(" + zoom + ")" }}/>
            <canvas ref={canvasRef} className="lw-hidden-canvas"/>
            {!streaming && <div className="lw-camera-placeholder"><div className="lw-placeholder-orbit">◉</div><strong>Your camera studio is ready</strong><span>Start your camera to preview your shot and unlock device controls.</span><button className="lw-primary-button" onClick={() => void startCamera()}>Start camera</button></div>}
            {grid && <div className="lw-grid-overlay"><i/><i/><i/><i/></div>}
            {level && <div className="lw-level-overlay"><span/><b>LEVEL</b></div>}
            {teleprompter && <div className="lw-teleprompter">{script}</div>}
            <div className="lw-overlay lw-overlay-top-left"><span className="lw-chip">{resolution}P TARGET</span><span className="lw-chip">AUTO EXPOSURE</span></div>
            <div className="lw-overlay lw-overlay-top-right">{recording && <span className="lw-recording"><i/> REC {formatTime(seconds)}</span>}<span className="lw-chip">{aspect}</span></div>
            <div className="lw-overlay lw-overlay-bottom-left"><span className="lw-camera-status"><i/>{status}</span></div>
            <div className="lw-overlay lw-overlay-bottom-right"><button className={grid ? "lw-round-control active" : "lw-round-control"} onClick={() => setGrid(!grid)} title="Composition grid">▦</button><button className="lw-round-control" onClick={() => void switchCamera()} title="Switch camera">⇄</button><button className={torch ? "lw-round-control active" : "lw-round-control"} onClick={() => void toggleTorch()} title="Torch">ϟ</button></div>
          </div>

          {error && <div className="lw-error" role="alert"><span>{error}</span><button onClick={() => setError("")}>×</button></div>}

          <div className="lw-mode-row">
            <div className="lw-mode-tabs">{(["photo", "video", "portrait", "creator"] as Mode[]).map((item) => <button key={item} className={mode === item ? "selected" : ""} onClick={() => changeMode(item)}>{item === "photo" ? "Photo" : item === "video" ? "Video" : item === "portrait" ? "Portrait" : "Creator"}</button>)}</div>
            <button className={"lw-shutter" + (recording ? " recording" : "")} onClick={mode === "video" ? recording ? stopRecording : () => void startRecording() : capturePhoto} aria-label={mode === "video" ? recording ? "Stop recording" : "Start recording" : "Capture photo"}><span/></button>
            <button className="lw-gallery-open" onClick={() => setShowGallery(true)}>▧ Library <b>{captures.length}</b></button>
          </div>

          <div className="lw-quick-settings">
            <label><span>Aspect ratio</span><select value={aspect} onChange={(event) => setAspect(event.target.value)}><option>4:3</option><option>16:9</option><option>3:2</option><option>1:1</option></select></label>
            <label><span>Resolution target</span><select value={resolution} onChange={(event) => { setResolution(event.target.value); if (streaming) void startCamera(deviceId); }}><option value="720">720p</option><option value="1080">1080p</option><option value="1440">1440p</option><option value="2160">4K target</option></select></label>
            <label><span>Photo timer</span><select value={timerSeconds} onChange={(event) => setTimerSeconds(Number(event.target.value))}><option value={0}>Off</option><option value={3}>3 seconds</option><option value={5}>5 seconds</option><option value={10}>10 seconds</option></select></label>
            <button className={mirror ? "lw-quick-toggle active" : "lw-quick-toggle"} onClick={() => setMirror(!mirror)}>⇄ Mirror</button>
            <button className={level ? "lw-quick-toggle active" : "lw-quick-toggle"} onClick={() => setLevel(!level)}>⌖ Level</button>
          </div>

          <div className="lw-lower-tools"><button onClick={() => setActivePanel("looks")} className={activePanel === "looks" ? "active" : ""}>Looks & effects</button><button onClick={() => setActivePanel("pro")} className={activePanel === "pro" ? "active" : ""}>Pro controls</button><button onClick={() => setActivePanel("creator")} className={activePanel === "creator" ? "active" : ""}>Creator tools</button><button onClick={() => setActivePanel("lab")} className={activePanel === "lab" ? "active" : ""}>Photo Lab</button></div>
        </div>

        <aside className="lw-control-panel">
          {activePanel === "looks" && <>
            <div className="lw-panel-title"><div><span className="lw-eyebrow">REAL-TIME PREVIEW</span><h2>Looks & effects</h2></div><span className="lw-panel-icon">✧</span></div>
            <p className="lw-panel-description">Original LenseWave colour treatments, composited into photo and video capture.</p>
            <div className="lw-filter-grid">{filters.map((item) => <button key={item.id} className={filter === item.id ? "lw-filter-card chosen" : "lw-filter-card"} onClick={() => setFilter(item.id)}><span className={"lw-filter-swatch " + item.id}/><b>{item.label}</b></button>)}</div>
            <div className="lw-control-group"><div className="lw-control-label"><span>Brightness</span><b>{brightness}%</b></div><input type="range" min="60" max="150" value={brightness} onChange={(event) => setBrightness(Number(event.target.value))}/></div>
            <div className="lw-control-group"><div className="lw-control-label"><span>Contrast</span><b>{contrast}%</b></div><input type="range" min="60" max="150" value={contrast} onChange={(event) => setContrast(Number(event.target.value))}/></div>
            <div className="lw-control-group"><div className="lw-control-label"><span>Saturation</span><b>{saturation}%</b></div><input type="range" min="0" max="180" value={saturation} onChange={(event) => setSaturation(Number(event.target.value))}/></div>
            <button className="lw-reset-button" onClick={() => { setFilter("original"); setBrightness(100); setContrast(100); setSaturation(100); }}>Reset look</button>
            <div className="lw-info-card"><b>Original LenseWave looks</b><span>Effect packs use original assets and versioned manifests.</span></div>
          </>}

          {activePanel === "pro" && <>
            <div className="lw-panel-title"><div><span className="lw-eyebrow">DEVICE CAPABILITY AWARE</span><h2>Pro controls</h2></div><span className="lw-panel-icon">⌘</span></div>
            <p className="lw-panel-description">Hardware controls appear only when your camera and browser expose support.</p>
            <div className="lw-control-group"><div className="lw-control-label"><span>Zoom</span><b>{zoom.toFixed(1)}×</b></div><input type="range" min="1" max="4" step=".1" value={zoom} onChange={(event) => { const value = Number(event.target.value); setZoom(value); if (capabilities.includes("zoom")) void applyHardware("zoom", value); }}/><small>{capabilities.includes("zoom") ? "Hardware zoom available" : "Digital preview zoom"}</small></div>
            <div className="lw-control-group"><div className="lw-control-label"><span>Exposure compensation</span><b>{exposure > 0 ? "+" : ""}{exposure.toFixed(1)}</b></div><input type="range" min="-2" max="2" step=".1" value={exposure} onChange={(event) => { const value = Number(event.target.value); setExposure(value); void applyHardware("exposureCompensation", value); }}/><small>{capabilities.includes("exposureCompensation") ? "Hardware exposure supported" : "Not exposed by this browser/device"}</small></div>
            <div className="lw-control-group"><div className="lw-control-label"><span>Camera source</span><b>{devices.length} found</b></div><select value={deviceId} onChange={(event) => void startCamera(event.target.value)}>{devices.map((device) => <option value={device.deviceId} key={device.deviceId}>{device.label}</option>)}</select></div>
            <div className="lw-capability-box"><b>Detected device controls</b><div>{capabilities.length ? capabilities.map((item) => <span key={item}>{item}</span>) : <small>No advanced controls reported. Native Android/iOS camera adapters are required for deeper manual control.</small>}</div></div>
            <button className="lw-reset-button" onClick={() => { setZoom(1); setExposure(0); }}>Reset pro controls</button>
          </>}

          {activePanel === "creator" && <>
            <div className="lw-panel-title"><div><span className="lw-eyebrow">CONTENT CREATION</span><h2>Creator tools</h2></div><span className="lw-panel-icon">✧</span></div>
            <p className="lw-panel-description">Prepare a shot, frame a product or record a scripted creator video.</p>
            <label className="lw-switch-row"><span>Record microphone audio</span><input type="checkbox" checked={audioEnabled} onChange={(event) => setAudioEnabled(event.target.checked)}/></label>
            <label className="lw-switch-row"><span>Teleprompter overlay</span><input type="checkbox" checked={teleprompter} onChange={(event) => setTeleprompter(event.target.checked)}/></label>
            <label className="lw-script-label">Teleprompter script<textarea value={script} onChange={(event) => setScript(event.target.value)} rows={5}/></label>
            <div className="lw-info-card"><b>Audio permission</b><span>Microphone permission is requested only when recording with audio enabled.</span></div>
            <div className="lw-info-card"><b>Creator framing</b><span>Use shot ratios, timer, mirror and original looks to prepare consistent content.</span></div>
          </>}

          {activePanel === "lab" && <>
            <div className="lw-panel-title"><div><span className="lw-eyebrow">NON-DESTRUCTIVE EDITING</span><h2>Photo Lab</h2></div><span className="lw-panel-icon">▧</span></div>
            <p className="lw-panel-description">Import an image or select a recent photo. The original file remains untouched.</p>
            <label className="lw-upload-button">Import photo or video<input type="file" accept="image/*,video/*" onChange={(event) => importMedia(event.target.files?.[0])}/></label>
            {photoPreview ? <><div className="lw-editor-preview"><img src={photoPreview} alt="Selected photo for editing" style={{filter:"brightness(" + editorBrightness + "%) contrast(" + editorContrast + "%) saturate(" + editorSaturation + "%)"}}/></div>
              <div className="lw-control-group"><div className="lw-control-label"><span>Brightness</span><b>{editorBrightness}%</b></div><input type="range" min="50" max="160" value={editorBrightness} onChange={(event) => setEditorBrightness(Number(event.target.value))}/></div>
              <div className="lw-control-group"><div className="lw-control-label"><span>Contrast</span><b>{editorContrast}%</b></div><input type="range" min="50" max="160" value={editorContrast} onChange={(event) => setEditorContrast(Number(event.target.value))}/></div>
              <div className="lw-control-group"><div className="lw-control-label"><span>Saturation</span><b>{editorSaturation}%</b></div><input type="range" min="0" max="180" value={editorSaturation} onChange={(event) => setEditorSaturation(Number(event.target.value))}/></div>
              <button className="lw-primary-button lw-full-button" onClick={() => void exportEditedPhoto()}>↓ Export edited copy</button>
            </> : <div className="lw-empty-editor">No photo selected. Capture a photo or import one to begin.</div>}
            <div className="lw-info-card"><b>AI editing services</b><span>Object removal, face-aware retouch, background segmentation, restoration and generative fill require licensed model/provider integration. No simulated AI results are shown.</span></div>
          </>}
        </aside>
      </section>

      <footer className="lw-footer"><span>© LENSEWAVE · ORIGINAL CREATOR TECHNOLOGY</span><span>Camera permissions stay under your control · Originals are preserved</span></footer>

      {showSettings && <div className="lw-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowSettings(false); }}><section className="lw-modal" role="dialog" aria-modal="true" aria-labelledby="lw-settings-title"><button className="lw-modal-close" onClick={() => setShowSettings(false)} aria-label="Close settings">×</button><span className="lw-eyebrow">STUDIO PREFERENCES</span><h2 id="lw-settings-title">Camera settings</h2><p>Camera and microphone access are requested only when needed. Browser preview processing is local to this device.</p><div className="lw-settings-row"><span>Mirror selfie preview</span><button onClick={() => setMirror(!mirror)}>{mirror ? "On" : "Off"}</button></div><div className="lw-settings-row"><span>Composition grid</span><button onClick={() => setGrid(!grid)}>{grid ? "On" : "Off"}</button></div><div className="lw-settings-row"><span>Horizon guide</span><button onClick={() => setLevel(!level)}>{level ? "On" : "Off"}</button></div><div className="lw-settings-row"><span>Camera resolution request</span><b>{resolution}p</b></div><button className="lw-primary-button lw-full-button" onClick={() => { setShowSettings(false); stopCamera(); }}>Stop camera</button></section></div>}

      {showGallery && <div className="lw-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowGallery(false); }}><section className="lw-gallery-modal" role="dialog" aria-modal="true" aria-labelledby="lw-gallery-title"><div className="lw-gallery-heading"><div><span className="lw-eyebrow">LOCAL SESSION LIBRARY</span><h2 id="lw-gallery-title">Your captures</h2></div><button className="lw-icon-button" onClick={() => setShowGallery(false)} aria-label="Close library">×</button></div>{captures.length ? <div className="lw-gallery-grid">{captures.map((item) => <button key={item.id} className="lw-gallery-item" onClick={() => { if (item.kind === "photo") { setPhotoPreview(item.url); setActivePanel("lab"); } setShowGallery(false); }}><span>{item.kind === "photo" ? <img src={item.url} alt={item.name}/> : <span className="lw-video-thumb">▶</span>}</span><b>{item.kind === "photo" ? "Photo" : "Video"}</b><small>{new Date(item.createdAt).toLocaleTimeString()}</small></button>)}</div> : <div className="lw-empty-editor">Your session library is empty. Capture or import media to begin.</div>}</section></div>}
    </main>
  );
}

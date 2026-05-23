import { useState, useEffect, useRef, useCallback } from 'react';
import type { Bus, Route, Student, User } from '../mockData';
import {
  CheckCircle,
  Camera,
  CameraOff,
  Upload,
  IdCard,
  Bus as BusIcon,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import QRCode from 'qrcode';
import { Html5Qrcode } from 'html5-qrcode';
import {
  buildStudentQrPayload,
  buildBusQrPayload,
  parseQrPayload,
} from '../lib/qrPayload';
import { Card, CardHeader } from './ui/Card';

const SCANNER_ID = 'ct-qr-scanner';
const FILE_SCANNER_ID = 'ct-qr-file-scanner';

type Tab = 'myid' | 'scanbus';
type CameraInfo = { id: string; label: string };
type BarcodeDetection = { rawValue?: string };
type BarcodeDetectorInstance = {
  detect: (source: HTMLVideoElement) => Promise<BarcodeDetection[]>;
};
type BarcodeDetectorConstructor = new (options: { formats: string[] }) => BarcodeDetectorInstance;

declare global {
  interface Window {
    BarcodeDetector?: BarcodeDetectorConstructor;
  }
}

interface QRAttendanceHubProps {
  mode: 'student' | 'conductor';
  busList: Bus[];
  routes: Route[];
  student?: Student;
  user?: User;
  students?: Student[];
  users?: User[];
  onCheckIn: (busId: string, stopName: string, studentId: string) => boolean;
}

export default function QRAttendanceHub({
  mode,
  busList,
  routes,
  student,
  user,
  users = [],
  onCheckIn,
}: QRAttendanceHubProps) {
  const [tab, setTab] = useState<Tab>('scanbus');
  const [myQrUrl, setMyQrUrl] = useState('');
  const [busQrUrls, setBusQrUrls] = useState<Record<string, string>>({});

  const [selectedBusId, setSelectedBusId] = useState('');
  const [selectedStop, setSelectedStop] = useState('');
  const [conductorStudentId, setConductorStudentId] = useState('');
  const [scannedStudentName, setScannedStudentName] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [scannerId] = useState(() => `${SCANNER_ID}-${Math.random().toString(36).slice(2)}`);
  const [fileScannerId] = useState(() => `${FILE_SCANNER_ID}-${Math.random().toString(36).slice(2)}`);
  const [cameras, setCameras] = useState<CameraInfo[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanLoopRef = useRef<number | null>(null);
  const processingRef = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeStudentId =
    mode === 'conductor' ? conductorStudentId : user?.id ?? '';
  const activeName =
    users.find((u) => u.id === activeStudentId)?.name ??
    scannedStudentName ??
    user?.name ??
    'Student';

  useEffect(() => {
    if (student && user) {
      const payload = buildStudentQrPayload(student.userId, student.rollNumber, user.name);
      QRCode.toDataURL(payload, { width: 240, margin: 2 }).then(setMyQrUrl);
    }
  }, [student, user]);

  useEffect(() => {
    busList.forEach((bus) => {
      QRCode.toDataURL(buildBusQrPayload(bus.id, bus.busNumber), { width: 160, margin: 1 }).then(
        (url) => setBusQrUrls((prev) => ({ ...prev, [bus.id]: url }))
      );
    });
  }, [busList]);

  const stopsForBus = useCallback(() => {
    if (!selectedBusId) return [];
    const bus = busList.find((b) => b.id === selectedBusId);
    if (!bus) return [];
    return routes.find((r) => r.id === bus.routeId)?.stops ?? [];
  }, [selectedBusId, busList, routes]);

  useEffect(() => {
    if (mode !== 'student' || !student?.busId || selectedBusId) return;
    const bus = busList.find((b) => b.id === student.busId);
    const routeStops = routes.find((r) => r.id === bus?.routeId)?.stops ?? [];
    const timeout = window.setTimeout(() => {
      setSelectedBusId(student.busId ?? '');
      setSelectedStop(routeStops.find((s) => s.name === student.currentStop)?.name ?? routeStops[0]?.name ?? '');
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [mode, student, selectedBusId, busList, routes]);

  const finishCheckIn = useCallback(
    (busId: string, stopName: string, studentId: string) => {
      const ok = onCheckIn(busId, stopName, studentId);
      if (ok) {
        setSuccess(true);
        setErrorMsg('');
        confetti({ particleCount: 80, spread: 60, origin: { y: 0.65 } });
        setTimeout(() => setSuccess(false), 4000);
      } else {
        setErrorMsg('Already checked in on this bus today, or invalid student.');
      }
      setBusy(false);
      processingRef.current = false;
    },
    [onCheckIn]
  );

  const applyParsedQr = useCallback(
    (parsed: ReturnType<typeof parseQrPayload>) => {
      if (!parsed) {
        setErrorMsg('Invalid QR. Use CampusTrack student ID or bus sticker.');
        setBusy(false);
        processingRef.current = false;
        return;
      }

      if (parsed.type === 'student') {
        setConductorStudentId(parsed.studentId);
        setScannedStudentName(parsed.name ?? users.find((u) => u.id === parsed.studentId)?.name ?? '');
        if (mode === 'conductor' && selectedBusId && selectedStop) {
          finishCheckIn(selectedBusId, selectedStop, parsed.studentId);
        } else {
          setErrorMsg(`Student recognized: ${parsed.name ?? parsed.studentId}. Now select bus + stop.`);
          setBusy(false);
          processingRef.current = false;
        }
        return;
      }

      if (parsed.type === 'bus') {
        setSelectedBusId(parsed.busId);
        const stops = routes.find((r) => r.id === busList.find((b) => b.id === parsed.busId)?.routeId)?.stops;
        const firstStop = stops?.[0]?.name ?? '';
        if (mode === 'student' && user) {
          const assignedStop = stops?.find((s) => s.name === student?.currentStop)?.name ?? '';
          const stop = selectedStop || assignedStop || firstStop;
          if (!stop) {
            setErrorMsg('Select your boarding stop after scanning bus.');
            setBusy(false);
            processingRef.current = false;
            return;
          }
          finishCheckIn(parsed.busId, stop, user.id);
        } else {
          setErrorMsg('Bus QR scanned. Select stop and scan student ID (conductor mode).');
          setBusy(false);
          processingRef.current = false;
        }
        return;
      }

      if (parsed.type === 'checkin') {
        const sid = mode === 'student' ? user?.id : conductorStudentId;
        if (!sid) {
          setErrorMsg('Scan student ID first (conductor) or login as student.');
          setBusy(false);
          processingRef.current = false;
          return;
        }
        setSelectedBusId(parsed.busId);
        setSelectedStop(parsed.stopName);
        finishCheckIn(parsed.busId, parsed.stopName, sid);
      }
    },
    [mode, user, student, conductorStudentId, selectedBusId, selectedStop, routes, busList, users, finishCheckIn]
  );

  const onDecode = useCallback(
    (text: string) => {
      if (processingRef.current || success) return;
      processingRef.current = true;
      setBusy(true);
      setErrorMsg('');
      applyParsedQr(parseQrPayload(text));
    },
    [applyParsedQr, success]
  );

  const stopCamera = useCallback(async () => {
    if (scanLoopRef.current != null) {
      window.cancelAnimationFrame(scanLoopRef.current);
      scanLoopRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  }, []);

  const startCamera = useCallback(async (cameraIdOverride?: string) => {
    setErrorMsg('');
    await stopCamera();
    try {
      if (!window.isSecureContext) {
        throw new Error('Camera needs localhost or HTTPS. Open http://localhost:5173 on this computer.');
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('This browser does not expose camera access.');
      }

      const knownCameras = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = knownCameras
        .filter((device) => device.kind === 'videoinput')
        .map((device, index) => ({
          id: device.deviceId,
          label: device.label || `Camera ${index + 1}`,
        }));
      setCameras(videoDevices);

      const preferredCameraId =
        cameraIdOverride ||
        selectedCameraId ||
        videoDevices.find((cam) => /back|rear|environment/i.test(cam.label))?.id ||
        videoDevices[0]?.id;

      const constraints: MediaStreamConstraints = {
        video: preferredCameraId
          ? { deviceId: { exact: preferredCameraId }, width: { ideal: 1280 }, height: { ideal: 720 } }
          : { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      const selectedTrack = stream.getVideoTracks()[0];
      const selectedDeviceId = selectedTrack?.getSettings().deviceId;
      if (selectedDeviceId) setSelectedCameraId(selectedDeviceId);

      if (!videoRef.current) throw new Error('Camera preview is not ready.');
      videoRef.current.srcObject = stream;
      videoRef.current.setAttribute('playsinline', 'true');
      videoRef.current.muted = true;
      await videoRef.current.play();
      setCameraOn(true);

      if (!window.BarcodeDetector) {
        setErrorMsg('Camera is live, but this browser cannot decode QR from live video. Use Upload QR photo or the attendance button.');
        return;
      }

      const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
      const scan = async () => {
        if (!videoRef.current || processingRef.current) {
          scanLoopRef.current = window.requestAnimationFrame(scan);
          return;
        }
        try {
          const codes = await detector.detect(videoRef.current);
          const value = codes.find((code) => code.rawValue)?.rawValue;
          if (value) {
            onDecode(value);
            return;
          }
        } catch {
          /* keep scanning */
        }
        scanLoopRef.current = window.requestAnimationFrame(scan);
      };
      scanLoopRef.current = window.requestAnimationFrame(scan);
    } catch (e) {
      setErrorMsg(
        `Camera not started: ${e instanceof Error ? e.message : 'permission denied'}. You can upload a QR photo or mark attendance with selected bus below.`
      );
      setCameraOn(false);
    }
  }, [onDecode, selectedCameraId, stopCamera]);

  const scanFile = async (file: File) => {
    setBusy(true);
    setErrorMsg('');
    processingRef.current = false;
    let fileScanner: Html5Qrcode | null = null;
    try {
      await stopCamera();
      fileScanner = new Html5Qrcode(fileScannerId, {
        verbose: false,
        experimentalFeatures: { useBarCodeDetectorIfSupported: true },
      });

      let result = '';
      try {
        result = await fileScanner.scanFile(file, false);
      } catch {
        result = await fileScanner.scanFile(file, true);
      }

      const parsed = parseQrPayload(result);
      if (!parsed) {
        throw new Error('Uploaded image is not a CampusTrack bus QR.');
      }

      applyParsedQr(parsed);
    } catch (e) {
      setErrorMsg(
        `Could not read and attend from this QR photo. Try a clearer, uncropped QR screenshot. ${e instanceof Error ? e.message : ''}`.trim()
      );
      setBusy(false);
      processingRef.current = false;
    } finally {
      try {
        fileScanner?.clear();
      } catch {
        /* ignore */
      }
    }
  };

  const markSelectedBusAttendance = () => {
    if (mode !== 'student' || !user) return;
    const bus = busList.find((b) => b.id === selectedBusId);
    const stops = routes.find((r) => r.id === bus?.routeId)?.stops ?? [];
    const stop = selectedStop || stops.find((s) => s.name === student?.currentStop)?.name || stops[0]?.name;
    if (!bus || !stop) {
      setErrorMsg('Select bus and boarding stop first.');
      return;
    }
    setBusy(true);
    setErrorMsg('');
    finishCheckIn(bus.id, stop, user.id);
  };

  useEffect(() => {
    let cancelled = false;
    if (tab === 'scanbus' || mode === 'conductor') {
      window.setTimeout(() => {
        if (!cancelled) void startCamera();
      }, 0);
    }
    return () => {
      cancelled = true;
      void stopCamera();
    };
  }, [tab, mode, startCamera, stopCamera]);

  return (
    <div className="space-y-4 max-w-lg mx-auto">
      {mode === 'student' && (
        <div className="flex gap-1 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setTab('myid')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 ${
              tab === 'myid' ? 'bg-white shadow text-primary' : 'text-slate-500'
            }`}
          >
            <IdCard className="w-4 h-4" /> My QR ID
          </button>
          <button
            type="button"
            onClick={() => setTab('scanbus')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 ${
              tab === 'scanbus' ? 'bg-white shadow text-primary' : 'text-slate-500'
            }`}
          >
            <BusIcon className="w-4 h-4" /> Scan Bus QR
          </button>
        </div>
      )}

      {tab === 'myid' && mode === 'student' && student && user && (
        <Card glow>
          <CardHeader
            title="Your Personal QR Code"
            subtitle="Print on ID card — conductor scans this to mark your bus attendance"
          />
          <div className="px-5 pb-6 text-center space-y-4">
            {myQrUrl && (
              <img src={myQrUrl} alt="Student QR" className="mx-auto rounded-xl border-4 border-primary/20 p-2 bg-white" width={220} height={220} />
            )}
            <div className="text-xs text-slate-600 space-y-1">
              <p className="m-0 font-bold text-slate-800">{user.name}</p>
              <p className="m-0">Roll: {student.rollNumber}</p>
              <p className="m-0 font-mono text-[10px] text-slate-400 break-all">{buildStudentQrPayload(student.userId, student.rollNumber, user.name)}</p>
            </div>
          </div>
        </Card>
      )}

      {(tab === 'scanbus' || mode === 'conductor') && (
        <Card>
          <CardHeader
            title={mode === 'conductor' ? 'Scan Student QR (Conductor)' : 'Scan Bus Door QR'}
            subtitle={
              mode === 'conductor'
                ? 'Point camera at student ID card QR'
                : `Logged in as ${activeName} — scan sticker inside bus`
            }
          />
          <div className="px-5 pb-5 space-y-4">
            <div
              id={scannerId}
              className="w-full h-[260px] bg-slate-900 rounded-xl overflow-hidden relative flex items-center justify-center"
            >
              <video
                ref={videoRef}
                className="h-full w-full object-cover"
                muted
                playsInline
                autoPlay
              />
              {!cameraOn && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
                  <Camera className="w-8 h-8" />
                  <span>Tap Start camera to open live QR scanner</span>
                </div>
              )}
              {cameraOn && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="h-44 w-44 border-2 border-white/80 rounded-2xl shadow-[0_0_0_999px_rgba(15,23,42,0.25)]" />
                </div>
              )}
            </div>
            <div
              id={fileScannerId}
              className="fixed -left-[9999px] top-0 h-80 w-80 overflow-hidden opacity-0 pointer-events-none"
            />
            {cameras.length > 1 && (
              <select
                value={selectedCameraId}
                onChange={(e) => {
                  setSelectedCameraId(e.target.value);
                  if (cameraOn) void startCamera(e.target.value);
                }}
                className="w-full rounded-xl border px-3 py-2 text-xs"
              >
                {cameras.map((camera) => (
                  <option key={camera.id} value={camera.id}>
                    {camera.label}
                  </option>
                ))}
              </select>
            )}
            <div className="flex flex-wrap gap-2 justify-center">
              <button
                type="button"
                onClick={() => (cameraOn ? void stopCamera() : void startCamera())}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold"
              >
                {cameraOn ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                {cameraOn ? 'Stop camera' : 'Start camera'}
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold"
              >
                <Upload className="w-4 h-4" /> Upload QR & attend
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void scanFile(f);
                  e.currentTarget.value = '';
                }}
              />
            </div>

            <div className="space-y-2 text-xs">
              <label className="font-semibold text-slate-600">Bus</label>
              <select
                value={selectedBusId}
                onChange={(e) => {
                  setSelectedBusId(e.target.value);
                  setSelectedStop('');
                }}
                className="w-full rounded-xl border px-3 py-2.5"
              >
                <option value="">Select bus</option>
                {busList.map((b) => (
                  <option key={b.id} value={b.id}>{b.busNumber}</option>
                ))}
              </select>
              {selectedBusId && (
                <>
                  <label className="font-semibold text-slate-600">Boarding stop</label>
                  <select
                    value={selectedStop}
                    onChange={(e) => setSelectedStop(e.target.value)}
                    className="w-full rounded-xl border px-3 py-2.5"
                  >
                    <option value="">Select stop</option>
                    {stopsForBus().map((s) => (
                      <option key={s.name} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </>
              )}
              {mode === 'conductor' && conductorStudentId && (
                <p className="text-emerald-700 font-semibold m-0">
                  Student scanned: {activeName}
                </p>
              )}
            </div>

            {mode === 'conductor' && (
              <button
                type="button"
                disabled={!selectedBusId || !selectedStop || !conductorStudentId || busy}
                onClick={() => finishCheckIn(selectedBusId, selectedStop, conductorStudentId)}
                className="w-full py-3 rounded-xl bg-primary text-white font-bold text-sm disabled:opacity-50"
              >
                Confirm attendance manually
              </button>
            )}

            {errorMsg && (
              <p className="text-xs text-red-600 flex gap-1 m-0">
                <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
              </p>
            )}
            {success && (
              <p className="text-xs text-emerald-700 font-bold flex gap-1 m-0 items-center justify-center">
                <CheckCircle className="w-4 h-4" /> Attendance saved for {activeName} and sent to admin!
                <Sparkles className="w-4 h-4" />
              </p>
            )}

            {mode === 'student' && (
              <button
                type="button"
                disabled={!selectedBusId || busy}
                onClick={markSelectedBusAttendance}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm disabled:opacity-50"
              >
                Mark attendance with selected bus
              </button>
            )}
            {busy && <p className="text-center text-xs text-primary m-0">Processing QR…</p>}
          </div>
        </Card>
      )}

      {mode === 'student' && tab === 'scanbus' && selectedBusId && busQrUrls[selectedBusId] && (
        <div className="text-center text-[10px] text-slate-500">
          <p className="mb-2">Demo: scan this bus QR from another screen if camera fails</p>
          <img src={busQrUrls[selectedBusId]} alt="Bus QR" className="mx-auto rounded-lg border w-32" />
        </div>
      )}
    </div>
  );
}

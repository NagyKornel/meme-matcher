import { useRef, useState } from "react";
import {
  FilesetResolver,
  PoseLandmarker,
  HandLandmarker,
} from "@mediapipe/tasks-vision";
import "./App.css";
import { extractPoseProfile, findBestMatch } from "./matcher";
import type { Meme } from "./memes";

const poseConnections = [
  [11, 23],
  [12, 24],
  [23, 24],
  [23, 25],
  [25, 27],
  [24, 26],
  [26, 28],
  [27, 29],
  [29, 31],
  [28, 30],
  [30, 32],
];

const handConnections = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [17, 18],
  [18, 19],
  [19, 20],
  [0, 17],
];

function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const poseRef = useRef<PoseLandmarker | null>(null);
  const handRef = useRef<HandLandmarker | null>(null);
  const animationRef = useRef<number | null>(null);

  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [poseCount, setPoseCount] = useState(0);
  const [handCount, setHandCount] = useState(0);
  const [error, setError] = useState("");
  const [bestMatch, setBestMatch] = useState<{
    meme: Meme;
    score: number;
  } | null>(null);

  const lastMatchUpdateRef = useRef(0);

  function drawPoints(
    ctx: CanvasRenderingContext2D,
    landmarks: { x: number; y: number; visibility?: number }[],
    connections: number[][],
    color: string,
    width: number,
  ) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;

    connections.forEach(([start, end]) => {
      const first = landmarks[start];
      const second = landmarks[end];

      if (!first || !second) return;

      if (first.visibility !== undefined && first.visibility < 0.5) return;

      if (second.visibility !== undefined && second.visibility < 0.5) return;

      ctx.beginPath();
      ctx.moveTo(first.x * ctx.canvas.width, first.y * ctx.canvas.height);
      ctx.lineTo(second.x * ctx.canvas.width, second.y * ctx.canvas.height);
      ctx.stroke();
    });

    landmarks.forEach((point) => {
      if (point.visibility !== undefined && point.visibility < 0.5) return;

      ctx.beginPath();
      ctx.arc(
        point.x * ctx.canvas.width,
        point.y * ctx.canvas.height,
        width + 1,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    });
  }

  async function startCamera() {
    try {
      setLoading(true);
      setError("");

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 720 },
          height: { ideal: 960 },
          aspectRatio: { ideal: 3 / 4 },
          frameRate: { ideal: 30, max: 30 },
        },
        audio: false,
      });

      const video = videoRef.current!;

      video.srcObject = stream;
      await video.play();

      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm",
      );

      poseRef.current = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
          delegate: "CPU",
        },
        runningMode: "VIDEO",
        numPoses: 1,
      });

      handRef.current = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
          delegate: "CPU",
        },
        runningMode: "VIDEO",
        numHands: 2,
      });

      setRunning(true);
      setLoading(false);

      detect();
    } catch (err) {
      console.error(err);
      setError(
        "Nem sikerült elindítani a kamerát vagy betölteni az AI modelleket.",
      );
      setLoading(false);
    }
  }

  function detect() {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !poseRef.current || !handRef.current) {
      return;
    }

    if (video.readyState >= 2) {
      const ctx = canvas.getContext("2d");

      if (ctx) {
        if (
          canvas.width !== video.videoWidth ||
          canvas.height !== video.videoHeight
        ) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const timestamp = performance.now();

        const poseResults = poseRef.current.detectForVideo(video, timestamp);

        const handResults = handRef.current.detectForVideo(video, timestamp);

        const currentPose = poseResults.landmarks[0];

        if (currentPose) {
          const profile = extractPoseProfile(
            currentPose,
            handResults.landmarks.length,
          );

          if (profile && timestamp - lastMatchUpdateRef.current > 200) {
            const match = findBestMatch(profile);

            setBestMatch(match);
            lastMatchUpdateRef.current = timestamp;
          }
        }

        const newPoseCount = poseResults.landmarks.length;
        const newHandCount = handResults.landmarks.length;

        setPoseCount((old) => (old === newPoseCount ? old : newPoseCount));
        setHandCount((old) => (old === newHandCount ? old : newHandCount));

        poseResults.landmarks.forEach((landmarks) => {
          drawPoints(ctx, landmarks, poseConnections, "#00ff88", 3);
        });

        handResults.landmarks.forEach((landmarks) => {
          drawPoints(ctx, landmarks, handConnections, "#ffcc00", 2);
        });
      }
    }

    animationRef.current = requestAnimationFrame(detect);
  }

  function stopCamera() {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    const video = videoRef.current;

    if (video?.srcObject) {
      const stream = video.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
    }

    poseRef.current?.close();
    handRef.current?.close();

    poseRef.current = null;
    handRef.current = null;

    const canvas = canvasRef.current;

    setBestMatch(null);
    lastMatchUpdateRef.current = 0;

    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }

    setRunning(false);
    setPoseCount(0);
    setHandCount(0);
  }

  return (
    <div className="app">
      <header>
        <h1>MEME MATCHER</h1>
        <p>Find your meme twin.</p>
      </header>

      <main>
        <div className="camera-container">
          <video ref={videoRef} autoPlay playsInline muted />

          <canvas ref={canvasRef} />

          {!running && (
            <div className="camera-placeholder">
              <span>📷</span>
              <p>Camera is currently off</p>
            </div>
          )}
        </div>

        <div className="meme-container">
          <h2>YOUR MEME MATCH</h2>

          {bestMatch ? (
            <>
              <img
                src={bestMatch.meme.image}
                alt={bestMatch.meme.name}
                className="meme-image"
              />

              <h3>{bestMatch.meme.name}</h3>

              <div className="match-score">
                <span>MATCH SCORE</span>
                <strong>{bestMatch.score}%</strong>
              </div>
            </>
          ) : (
            <div className="no-match">
              <span>🤔</span>
              <p>Waiting for a recognizable pose...</p>
            </div>
          )}
        </div>

        <div className="stats">
          <div className="stat">
            <span>BODY DETECTION</span>
            <strong>{poseCount > 0 ? "DETECTED" : "NOT FOUND"}</strong>
          </div>

          <div className="stat">
            <span>HANDS DETECTED</span>
            <strong>{handCount}</strong>
          </div>
        </div>

        {error && <p className="error">{error}</p>}

        {!running ? (
          <button onClick={startCamera} disabled={loading}>
            {loading ? "LOADING AI..." : "START CAMERA"}
          </button>
        ) : (
          <button className="stop" onClick={stopCamera}>
            STOP CAMERA
          </button>
        )}
      </main>
    </div>
  );
}

export default App;

import { memes, type PoseProfile, type Meme } from "./memes";

type Landmark = {
  x: number;
  y: number;
  visibility?: number;
};

function clamp(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function distance(a: Landmark, b: Landmark): number {
  return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
}

export function extractPoseProfile(
  landmarks: Landmark[],
  handCount: number,
): PoseProfile | null {
  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];
  const leftWrist = landmarks[15];
  const rightWrist = landmarks[16];
  const leftElbow = landmarks[13];
  const rightElbow = landmarks[14];
  const leftHip = landmarks[23];
  const rightHip = landmarks[24];

  const required = [
    leftShoulder,
    rightShoulder,
    leftWrist,
    rightWrist,
    leftElbow,
    rightElbow,
    leftHip,
    rightHip,
  ];

  if (
    required.some(
      (point) =>
        !point || (point.visibility !== undefined && point.visibility < 0.5),
    )
  ) {
    return null;
  }

  const shoulderWidth = Math.max(distance(leftShoulder, rightShoulder), 0.01);

  const centerX = (leftShoulder.x + rightShoulder.x) / 2;

  const leftRaised = leftWrist.y < leftShoulder.y;
  const rightRaised = rightWrist.y < rightShoulder.y;

  const armsRaised = (Number(leftRaised) + Number(rightRaised)) / 2;

  const wristDistance = distance(leftWrist, rightWrist);

  const handsTogether = clamp(1 - wristDistance / (shoulderWidth * 1.5));

  const armsWide = clamp((wristDistance / shoulderWidth - 1) / 2);

  const wristsCrossed =
    leftWrist.x > rightWrist.x &&
    Math.abs(leftWrist.x - centerX) < shoulderWidth * 0.8 &&
    Math.abs(rightWrist.x - centerX) < shoulderWidth * 0.8;

  const armsCrossed = wristsCrossed ? 1 : 0;

  const handsVisible = clamp(handCount / 2);

  return {
    armsRaised,
    handsTogether,
    armsWide,
    armsCrossed,
    handsVisible,
  };
}

export function findBestMatch(
  currentPose: PoseProfile,
): { meme: Meme; score: number } | null {
  if (memes.length === 0) {
    return null;
  }

  const weights: Record<keyof PoseProfile, number> = {
    armsRaised: 2,
    handsTogether: 2,
    armsWide: 1.5,
    armsCrossed: 2,
    handsVisible: 1,
  };

  let bestMatch: Meme | null = null;
  let bestScore = -1;

  memes.forEach((meme) => {
    let difference = 0;
    let totalWeight = 0;

    (Object.keys(weights) as (keyof PoseProfile)[]).forEach((key) => {
      const weight = weights[key];

      difference += Math.abs(currentPose[key] - meme.pose[key]) * weight;

      totalWeight += weight;
    });

    const score = Math.round((1 - difference / totalWeight) * 100);

    if (score > bestScore) {
      bestScore = score;
      bestMatch = meme;
    }
  });

  if (!bestMatch) return null;

  return {
    meme: bestMatch,
    score: Math.max(0, bestScore),
  };
}

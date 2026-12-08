import type { PoseProfile } from "./memes-types";

export type Meme = {
  id: number;
  name: string;
  image: string;
  pose: PoseProfile;
};

export const memes: Meme[] = [
  {
    id: 1,
    name: "Gangsta Goose",
    image: "/memes/gangsta_goose.jpg",
    pose: {
      armsRaised: 0,
      handsTogether: 0.15,
      armsWide: 0,
      armsCrossed: 0,
      handsVisible: 0.3,
    },
  },
  {
    id: 2,
    name: "Surprised Guy",
    image: "/memes/guy_surprised_meme.jpg",
    pose: {
      armsRaised: 1,
      handsTogether: 0.15,
      armsWide: 0.8,
      armsCrossed: 0,
      handsVisible: 1,
    },
  },
  {
    id: 3,
    name: "Finger To Mouth Monkey",
    image: "/memes/monkey_finger_to_mouth.jpg",
    pose: {
      armsRaised: 0.5,
      handsTogether: 0.1,
      armsWide: 0.1,
      armsCrossed: 0,
      handsVisible: 0.5,
    },
  },
  {
    id: 4,
    name: "Rizz Monkey",
    image: "/memes/rizz_monkey.jpg",
    pose: {
      armsRaised: 0.5,
      handsTogether: 0.1,
      armsWide: 0.2,
      armsCrossed: 0,
      handsVisible: 0.5,
    },
  },
  {
    id: 5,
    name: "Thinker Monkey",
    image: "/memes/thinker_monkey.jpg",
    pose: {
      armsRaised: 0.5,
      handsTogether: 0.1,
      armsWide: 0.1,
      armsCrossed: 0,
      handsVisible: 0.5,
    },
  },
];
export type { PoseProfile };

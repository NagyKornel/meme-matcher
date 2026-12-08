export type PoseProfile = {
  armsRaised: number;
  handsTogether: number;
  armsWide: number;
  armsCrossed: number;
  handsVisible: number;
};

export type Meme = {
  id: number;
  name: string;
  image: string;
  pose: PoseProfile;
};

export const memes: Meme[] = [
  {
    id: 1,
    name: "Ego monkey",
    image: "/memes/thinker_monkey.png",
    pose: {
      armsRaised: 1,
      handsTogether: 0,
      armsWide: 0.3,
      armsCrossed: 0,
      handsVisible: 1,
    },
  },
  {
    id: 2,
    name: "Rizz monkey",
    image: "/memes/rizz_monkey.png",
    pose: {
      armsRaised: 0.3,
      handsTogether: 1,
      armsWide: 0,
      armsCrossed: 0,
      handsVisible: 1,
    },
  },
  {
    id: 3,
    name: "Bum monkey",
    image: "/memes/monkey_finger_to_mouth.png",
    pose: {
      armsRaised: 0,
      handsTogether: 0.3,
      armsWide: 0,
      armsCrossed: 1,
      handsVisible: 0.7,
    },
  },
  {
    id: 4,
    name: "Suprised Guy",
    image: "/memes/guy_suprised_meme.png",
    pose: {
      armsRaised: 0.3,
      handsTogether: 0,
      armsWide: 1,
      armsCrossed: 0,
      handsVisible: 1,
    },
  },
  {
    id: 5,
    name: "Gangsta Goose",
    image: "/memes/gangsta_goose.png",
    pose: {
      armsRaised: 0.3,
      handsTogether: 0,
      armsWide: 1,
      armsCrossed: 0,
      handsVisible: 1,
    },
  },
];

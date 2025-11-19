import { VideoAspectRatio } from './types';

export const VIDEO_GENERATION_MODEL = 'veo-3.1-fast-generate-preview';
export const VIDEO_POLLING_INTERVAL_MS = 10000; // Poll every 10 seconds for video generation status

export const STORY_PROMPT = `
A cute, heartwarming 2D animated video for an online medical healthcare platform. The video features a friendly young patient with soft pastel colors and simple, warm character design.

Scene 1 (The Problem): The patient, a friendly young person, rushes to a clinic or pharmacy, looking worried. They frantically search their bag and pockets. Above them, cute, translucent floating icons appear: 'missing report,' 'lost file,' 'forgotten document.' The patient sighs in frustration, realizing their medical report is missing or forgotten.

Scene 2 (The Panic Moment): A quick, light-hearted montage of the patient imagining stressful scenarios: a thought bubble showing them trekking back home, a clock icon indicating a missed appointment, and question marks over unrevealed test results. Small, comic-style visuals keep the tone light and cute.

Scene 3 (The Solution Appears): Suddenly, a glowing smartphone with a vibrant online medical platform app icon pops up in front of the patient. A friendly notification banner slides onto the phone screen saying: 'Your reports are available online anytime!' The patient's face instantly transitions from worried to surprised, then to pure happiness and relief.

Scene 4 (Accessing the Report): The patient taps the smartphone screen with a joyful expression. Animated medical files (blood tests, X-rays, prescriptions, doctor notes) smoothly slide open and spread out on the phone's display, neatly organized and instantly accessible.

Scene 5 (Problem Solved): The patient confidently shows the digital report on their phone to a kind, smiling doctor or pharmacist. The doctor gives a reassuring thumbs-up. Sparkles and soft light effects emanate from the phone and around the happy patient, indicating a successful resolution.

Scene 6 (Closing Message): The scene gracefully transitions to a calm, pastel background with elegant, friendly text displaying: 'Never worry about lost reports again. Your medical records are always with you — safe, online, and accessible anytime.'

Scene 7 (Branding): The online medical platform's logo and tagline appear, accompanied by soft, positive background music that gently fades out.

The overall style should feature smooth transitions, light, positive background music, and evoke emotional progression from stress to relief and happiness. The animation should be clean, visually appealing, and full of heartwarming charm.
`;

export const ASPECT_RATIO_OPTIONS = [
  { label: 'Landscape (16:9)', value: VideoAspectRatio.SixteenNine },
  { label: 'Portrait (9:16)', value: VideoAspectRatio.NineSixteen },
];

export const GEN_VIDEO_MESSAGES = [
  "Crafting your heartwarming story...",
  "Animating cute characters and pastel scenes...",
  "Adding smooth transitions for your video...",
  "Bringing your medical reports to life, virtually...",
  "Almost there! Your personalized animation is nearly complete...",
  "Finalizing those adorable illustrations and positive vibes...",
  "Just a moment, your inspiring video is being polished..."
];
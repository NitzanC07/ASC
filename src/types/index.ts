export type ChoiceIndex = 0 | 1;
export type ColorKey = 'blue' | 'yellow' | 'green' | 'red' | 'purple';
export type FeedbackSound = 'both' | 'tts' | 'chime' | 'silent';
export type ChoiceOption = { label: string; emoji: string; color: ColorKey; image: string | null; audio: string | null };
export type ChoicePair = [ChoiceOption, ChoiceOption];
export type AppSettings = {
  question: string;
  darkRoomMode: boolean;
  feedbackSound: FeedbackSound;
  dwellTime: number;
  autoResetTime: number;
  options: ChoicePair;
};
export type LessonPreset = { title: string; question: string; options: ChoicePair };


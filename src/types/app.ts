export type CreateSessionBody = {
  sessionName: string;
  simulationSlug: string;
};

export type CreateResultBody = {
  joinCode: string;
  studentName: string;
  score: number;
  maxScore: number;
  accuracy: number;
  solvedTasks: number;
  totalTasks: number;
  timeLeftSeconds: number;
  durationSeconds?: number | null;
  answersJson: Record<string, unknown>;
  notesJson: Array<{ text: string; time?: string }>;
  taskOverviewJson: Array<Record<string, unknown>>;
};

export type FeedbackBody = {
  good?: string;
  challenge?: string;
  nextStep?: string;
};

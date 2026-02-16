
export interface GenerationResult {
  imageUrl: string;
  originalUrl: string;
  timestamp: number;
}

export enum AppState {
  SETUP = 'SETUP',
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  RESULT = 'RESULT'
}

declare global {
  // Define AIStudio interface to ensure compatibility with global environment declarations
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    // Match the modifiers of existing environment declarations.
    aistudio: AIStudio;
  }
}
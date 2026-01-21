
declare global {
  interface Window {
    fbq: (action: string, event: string, data?: Record<string, any>, options?: { eventID: string }) => void;
  }
}

export {};

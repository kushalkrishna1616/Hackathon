export type Message = {
  id: string;
  role: "user" | "agent";
  content: string;
  metadata?: {
    modelUsed?: string;
    cost?: string;
    latency?: string;
    memoryAccessed?: boolean;
    memoriesRetrieved?: number;
    route?: "cheap" | "complex" | "emergency";
    actionableScript?: string; // For the "One-Click Resolution" feature
  };
};

export type Incident = {
  id: string;
  date: string;
  issue: string;
  resolution: string;
  active: boolean;
};

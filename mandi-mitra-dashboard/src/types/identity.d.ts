interface SharedIdentityDetails {
  name?: string;
  account?: string;
}

interface IdentityBridge {
  apply?: (identity: SharedIdentityDetails) => void;
  readLocal?: () => SharedIdentityDetails | null;
  refresh?: () => Promise<SharedIdentityDetails | null>;
}

declare global {
  interface Window {
    mandiIdentity?: IdentityBridge;
  }
}

export {};

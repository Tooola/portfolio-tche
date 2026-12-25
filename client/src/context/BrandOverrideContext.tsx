import { createContext, useContext, useState, type ReactNode } from 'react';
import type { MediaRef } from '../types';

interface BrandOverrideContextValue {
  logoOverride: MediaRef | null;
  setLogoOverride: (media: MediaRef | null) => void;
}

const BrandOverrideContext = createContext<BrandOverrideContextValue>({
  logoOverride: null,
  setLogoOverride: () => {},
});

export function BrandOverrideProvider({ children }: { children: ReactNode }) {
  const [logoOverride, setLogoOverride] = useState<MediaRef | null>(null);
  return (
    <BrandOverrideContext.Provider value={{ logoOverride, setLogoOverride }}>
      {children}
    </BrandOverrideContext.Provider>
  );
}

export function useBrandOverride() {
  return useContext(BrandOverrideContext);
}

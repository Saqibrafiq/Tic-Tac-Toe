/**
 * A controllable `window.matchMedia` for jsdom. Tests flip media features with
 * `setMediaFeature` and listeners registered through `addEventListener('change')` fire.
 */

type Listener = (event: MediaQueryListEvent) => void;

const features = new Map<string, boolean>();
const listeners = new Map<string, Set<Listener>>();

export function installMatchMedia(initial: Record<string, boolean> = {}) {
  features.clear();
  listeners.clear();
  for (const [query, matches] of Object.entries(initial)) features.set(query, matches);

  window.matchMedia = (query: string) => {
    const set = listeners.get(query) ?? new Set<Listener>();
    listeners.set(query, set);
    return {
      media: query,
      get matches() {
        return features.get(query) ?? false;
      },
      onchange: null,
      addEventListener: (_type: string, listener: Listener) => set.add(listener),
      removeEventListener: (_type: string, listener: Listener) => set.delete(listener),
      addListener: (listener: Listener) => set.add(listener),
      removeListener: (listener: Listener) => set.delete(listener),
      dispatchEvent: () => true,
    } as unknown as MediaQueryList;
  };
}

export function setMediaFeature(query: string, matches: boolean) {
  features.set(query, matches);
  for (const listener of listeners.get(query) ?? []) {
    listener({ matches, media: query } as MediaQueryListEvent);
  }
}

export function listenerCount(query: string) {
  return listeners.get(query)?.size ?? 0;
}

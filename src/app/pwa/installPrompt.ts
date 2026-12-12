/**
 * The browser's "install this app" prompt (Chromium's `beforeinstallprompt`). The event can fire
 * before React renders, so it is captured from startup and kept in a small store.
 */

/** Not in TypeScript's DOM types: Chromium-only. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface InstallState {
  /** True while the browser offers installation. */
  readonly canInstall: boolean;
  readonly installed: boolean;
}

export function createInstallPrompt(target: Window = window) {
  let deferred: BeforeInstallPromptEvent | null = null;
  let state: InstallState = { canInstall: false, installed: false };
  const listeners = new Set<() => void>();

  function update(next: InstallState) {
    state = next;
    listeners.forEach((listener) => {
      listener();
    });
  }

  target.addEventListener('beforeinstallprompt', (event) => {
    // Keep the browser's mini-infobar away; the app offers installation in Settings.
    event.preventDefault();
    deferred = event as BeforeInstallPromptEvent;
    update({ ...state, canInstall: true });
  });
  target.addEventListener('appinstalled', () => {
    deferred = null;
    update({ canInstall: false, installed: true });
  });

  return {
    getSnapshot: (): InstallState => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    /** Shows the browser's install dialog. A prompt can be used once. */
    install: async () => {
      if (!deferred) return;
      const event = deferred;
      deferred = null;
      update({ ...state, canInstall: false });
      await event.prompt();
      await event.userChoice;
    },
  };
}

export type InstallPrompt = ReturnType<typeof createInstallPrompt>;

let appInstallPrompt: InstallPrompt | undefined;

/** The app-wide prompt store; call early (main.tsx) so the event is not missed. */
export function getInstallPrompt(): InstallPrompt {
  appInstallPrompt ??= createInstallPrompt();
  return appInstallPrompt;
}

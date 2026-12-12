import { act, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import i18next from 'i18next';
import { describe, expect, it, vi } from 'vitest';

import { toast } from '@/shared/ui/Toast/toast';

import { InstallCard } from './InstallCard';
import { createInstallPrompt, getInstallPrompt } from './installPrompt';
import { registerPwa, type RegisterServiceWorker } from './registerPwa';

vi.mock('@/shared/ui/Toast/toast', () => ({ toast: vi.fn() }));

function installEvent() {
  const event = new Event('beforeinstallprompt', { cancelable: true });
  return Object.assign(event, {
    prompt: vi.fn(() => Promise.resolve()),
    userChoice: Promise.resolve({ outcome: 'accepted' as const }),
  });
}

describe('install prompt', () => {
  it('shows nothing until the browser offers installation', () => {
    const prompt = createInstallPrompt(new EventTarget() as Window);
    const { container } = render(<InstallCard prompt={prompt} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('keeps the browser’s prompt and shows it from the card', async () => {
    const user = userEvent.setup();
    const target = new EventTarget() as Window;
    const prompt = createInstallPrompt(target);
    render(<InstallCard prompt={prompt} />);

    const event = installEvent();
    act(() => {
      target.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Install' }));
    expect(event.prompt).toHaveBeenCalledOnce();
    // A prompt works once: the button goes away.
    expect(screen.queryByRole('button', { name: 'Install' })).not.toBeInTheDocument();
    await prompt.install();
    expect(event.prompt).toHaveBeenCalledOnce();

    act(() => {
      target.dispatchEvent(new Event('appinstalled'));
    });
    expect(screen.getByText(/Installed\./)).toBeInTheDocument();
  });

  it('uses one app-wide prompt', () => {
    expect(getInstallPrompt()).toBe(getInstallPrompt());
  });

  it('stops notifying after unsubscribing', () => {
    const target = new EventTarget() as Window;
    const prompt = createInstallPrompt(target);
    const listener = vi.fn();
    const unsubscribe = prompt.subscribe(listener);
    unsubscribe();
    target.dispatchEvent(installEvent());
    expect(listener).not.toHaveBeenCalled();
    expect(prompt.getSnapshot().canInstall).toBe(true);
  });
});

describe('registerPwa', () => {
  it('offers an update instead of reloading by itself, and says when offline is ready', () => {
    const update = vi.fn(() => Promise.resolve());
    let options: Parameters<RegisterServiceWorker>[0] = {};
    registerPwa((given) => {
      options = given;
      return update;
    }, i18next.t);

    options.onOfflineReady?.();
    expect(toast).toHaveBeenLastCalledWith('Ready to work offline.');

    options.onNeedRefresh?.();
    expect(update).not.toHaveBeenCalled();
    const [message, toastOptions] = vi.mocked(toast).mock.lastCall ?? [];
    expect(message).toBe('A new version is available.');
    const action = (toastOptions as { action: { label: string; onClick: () => void } }).action;
    expect(action.label).toBe('Update');
    action.onClick();
    expect(update).toHaveBeenCalledWith(true);
  });
});

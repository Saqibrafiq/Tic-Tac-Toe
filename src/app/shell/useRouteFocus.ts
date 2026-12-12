import { useRouter } from '@tanstack/react-router';
import { type RefObject, useEffect } from 'react';

/**
 * After navigating to another page, moves focus to the page content, so keyboard and
 * screen-reader users start at the new page instead of the link they used. The first load is
 * left alone.
 */
export function useRouteFocus(target: RefObject<HTMLElement | null>) {
  const router = useRouter();
  useEffect(
    () =>
      router.subscribe('onResolved', ({ fromLocation, pathChanged }) => {
        if (!fromLocation || !pathChanged) return;
        target.current?.focus({ preventScroll: true });
      }),
    [router, target],
  );
}

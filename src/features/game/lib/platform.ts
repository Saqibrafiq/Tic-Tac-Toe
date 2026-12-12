/** True on macOS and iOS, where shortcuts use ⌘ instead of Ctrl. */
export function isApplePlatform(nav: Pick<Navigator, 'userAgent'> = navigator) {
  return /Mac|iPhone|iPad|iPod/.test(nav.userAgent);
}

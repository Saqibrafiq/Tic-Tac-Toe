import { LanguageMenu } from './LanguageMenu';
import { MobileNav } from './MobileNav';
import { ThemeMenu } from './ThemeMenu';

/** The header's menus. Loaded just after the page (see SiteHeader), as they need Radix menus. */
export function HeaderControls() {
  return (
    <>
      <LanguageMenu />
      <ThemeMenu />
      <MobileNav className="md:hidden" />
    </>
  );
}

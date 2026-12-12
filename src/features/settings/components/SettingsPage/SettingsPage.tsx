import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useTheme } from '@/shared/hooks/useTheme';
import { type Language, LANGUAGE_NAMES, LANGUAGES } from '@/shared/lib/languages';
import type { ThemePreference } from '@/shared/lib/theme';
import {
  MOTION_PREFERENCES,
  type MotionPreference,
  usePreferences,
} from '@/shared/preferences/preferences';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card/Card';
import { SegmentedControl } from '@/shared/ui/SegmentedControl/SegmentedControl';
import { Switch } from '@/shared/ui/Switch/Switch';

import { SettingRow } from '../SettingRow/SettingRow';

const THEMES: readonly ThemePreference[] = ['light', 'dark', 'system'];

export interface SettingsPageProps {
  /** Game options (mode, difficulty, first player), supplied by the app from the game feature. */
  gameSettings?: ReactNode;
  /** The "install the app" card, supplied by the app when installing is possible. */
  install?: ReactNode;
}

/** Appearance, language, sound and game options. Everything is saved on this device. */
export function SettingsPage({ gameSettings, install }: SettingsPageProps) {
  const { t, i18n } = useTranslation();
  const { preference: theme, setPreference: setTheme } = useTheme();
  const motion = usePreferences((state) => state.motion);
  const setMotion = usePreferences((state) => state.setMotion);
  const sound = usePreferences((state) => state.sound);
  const setSound = usePreferences((state) => state.setSound);
  const language = LANGUAGES.find((each) => each === i18n.resolvedLanguage) ?? 'en';

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <title>{t('app.pageTitle', { page: t('settings.title') })}</title>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t('settings.title')}</h1>
        <p className="text-sm text-muted">{t('settings.description')}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle level={2}>{t('settings.appearance')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <SettingRow label={t('settings.theme')}>
            {() => (
              <SegmentedControl<ThemePreference>
                label={t('settings.theme')}
                value={theme}
                onValueChange={setTheme}
                options={THEMES.map((value) => ({ value, label: t(`theme.${value}`) }))}
              />
            )}
          </SettingRow>
          <SettingRow label={t('settings.motion')} hint={t('settings.motionHint')}>
            {() => (
              <SegmentedControl<MotionPreference>
                label={t('settings.motion')}
                value={motion}
                onValueChange={setMotion}
                options={MOTION_PREFERENCES.map((value) => ({
                  value,
                  label: t(`settings.motionOptions.${value}`),
                }))}
              />
            )}
          </SettingRow>
          <SettingRow label={t('settings.language')}>
            {() => (
              <SegmentedControl<Language>
                label={t('settings.language')}
                value={language}
                onValueChange={(next) => void i18n.changeLanguage(next)}
                options={LANGUAGES.map((value) => ({
                  value,
                  label: <span lang={value}>{LANGUAGE_NAMES[value]}</span>,
                }))}
              />
            )}
          </SettingRow>
          <SettingRow label={t('settings.sound')} hint={t('settings.soundHint')}>
            {({ labelId, hintId }) => (
              <Switch
                checked={sound}
                onCheckedChange={setSound}
                aria-labelledby={labelId}
                aria-describedby={hintId}
              />
            )}
          </SettingRow>
        </CardContent>
      </Card>

      {gameSettings}
      {install}
    </div>
  );
}

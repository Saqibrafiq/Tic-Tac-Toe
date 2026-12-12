import { Link } from '@tanstack/react-router';
import { BarChart3, BrainCircuit, Cpu, Play, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui/Button/Button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/shared/ui/Card/Card';

import { Logo } from '../shell/Logo';

const FEATURES = [
  { id: 'ai', to: '/play', icon: Cpu },
  { id: 'insight', to: '/insight', icon: BrainCircuit },
  { id: 'stats', to: '/stats', icon: BarChart3 },
] as const;

/** /: what the app is, with the way in. Kept light, since it is the first page most people see. */
export function HomePage() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-12 py-4 sm:py-8">
      <title>{t('app.title')}</title>
      <section className="flex flex-col items-start gap-6">
        <Logo className="size-14" />
        <div className="flex max-w-2xl flex-col gap-3">
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            {t('app.title')}
          </h1>
          <p className="text-lg text-pretty text-muted">{t('home.lead')}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to="/play">
              <Play aria-hidden="true" />
              {t('home.play')}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/insight">
              <Sparkles aria-hidden="true" />
              {t('home.explore')}
            </Link>
          </Button>
        </div>
      </section>
      <section aria-labelledby="home-features">
        <h2 id="home-features" className="sr-only">
          {t('home.features.label')}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {FEATURES.map(({ id, to, icon: Icon }) => (
            <li key={id}>
              {/* The whole card is the link; its title is the link text. */}
              <Link
                to={to}
                className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Card className="h-full transition-colors duration-(--duration-fast) group-hover:border-border-strong">
                  <CardHeader className="gap-3">
                    <Icon aria-hidden="true" className="size-5 text-muted" />
                    <CardTitle>{t(`home.features.${id}.title`)}</CardTitle>
                    <CardDescription>{t(`home.features.${id}.body`)}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

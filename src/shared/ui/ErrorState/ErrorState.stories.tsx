import preview from '../../../../.storybook/preview';
import { Button } from '../Button/Button';
import { ErrorState } from './ErrorState';

const meta = preview.meta({
  title: 'UI/ErrorState',
  component: ErrorState,
  args: {
    title: 'Something went wrong',
    description: 'An unexpected error stopped this page. Your games are saved.',
  },
});

export const Crashed = meta.story({
  args: {
    details: 'TypeError: Cannot read properties of undefined',
    detailsLabel: 'Error details',
    children: (
      <>
        <Button>Try again</Button>
        <Button variant="outline">Go to the home page</Button>
      </>
    ),
  },
});

export const NotFound = meta.story({
  args: {
    kind: 'not-found',
    title: 'Page not found',
    description: 'There is no page at this address.',
    children: <Button variant="outline">Go to the home page</Button>,
  },
});

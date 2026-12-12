import preview from '../../../../../.storybook/preview';
import { withGame } from '../../test/withGame';
import { Scoreboard } from './Scoreboard';

const meta = preview.meta({ title: 'Game/Scoreboard', component: Scoreboard });

export const Fresh = meta.story({ decorators: [withGame()] });
export const AfterAWin = meta.story({ decorators: [withGame({ moves: [0, 3, 1, 4, 2] })] });

import preview from '../../../../../.storybook/preview';
import { withGame } from '../../test/withGame';
import { StatusBar } from './StatusBar';

const meta = preview.meta({ title: 'Game/StatusBar', component: StatusBar });

export const XToMove = meta.story({ decorators: [withGame()] });
export const OToMove = meta.story({ decorators: [withGame({ moves: [4] })] });
export const Won = meta.story({ decorators: [withGame({ moves: [0, 3, 1, 4, 2] })] });
export const Draw = meta.story({ decorators: [withGame({ moves: [0, 1, 2, 4, 3, 5, 7, 6, 8] })] });
export const ComputerThinking = meta.story({ decorators: [withGame({ mode: 'ai', moves: [4] })] });

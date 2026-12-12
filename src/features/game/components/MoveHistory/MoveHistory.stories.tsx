import preview from '../../../../../.storybook/preview';
import { withGame } from '../../test/withGame';
import { MoveHistory } from './MoveHistory';

const meta = preview.meta({ title: 'Game/MoveHistory', component: MoveHistory });

export const Empty = meta.story({ decorators: [withGame()] });
export const WithMoves = meta.story({ decorators: [withGame({ moves: [4, 0, 8, 2] })] });

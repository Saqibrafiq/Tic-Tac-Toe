import { expose } from 'comlink';

import { createAiService } from './aiService';

expose(createAiService());

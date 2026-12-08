import { RuleConfigSeverity, type UserConfig } from '@commitlint/types';

const config: UserConfig = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Long URLs and stack traces in commit bodies should not fail the hook.
    'body-max-line-length': [RuleConfigSeverity.Disabled],
  },
};

export default config;

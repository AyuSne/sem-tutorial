import { execSync } from 'node:child_process';
import { outputDir } from './site-paths.mjs';

execSync(`pagefind --site ${outputDir} --force-language zh`, { stdio: 'inherit' });

/**
 * @file Makes the finished site in `artifacts/site`: the API, the model at `/` and the admin at `/admin`.
 *
 * Copy the folder to the server, or run it here. The data folder `App_Data` is never touched.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeSite } from './build.mjs';

/** The top of the repository. */
const REPOSITORY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** The finished site. `create-release.ps1` sets another folder, which is empty. */
export const SITE = path.resolve(REPOSITORY, process.env.SITE_FOLDER ?? 'artifacts/site');

/** The version in package.json, which the program files also get. */
const { version } = JSON.parse(readFileSync(path.join(REPOSITORY, 'package.json'), 'utf8'));

/**
 * Runs a program, and stops if it fails.
 *
 * @param {string} program - such as `dotnet`
 * @param {string[]} args - arguments
 * @param {string} folder - folder to run it in
 */
function run(program, args, folder) {
  execFileSync(program, args, { cwd: path.join(REPOSITORY, folder), stdio: ['ignore', 'ignore', 'inherit'] });
}

/** The Angular command line, which needs its packages. */
const angular = path.join(REPOSITORY, 'admin/node_modules/@angular/cli/bin/ng.js');
if (!existsSync(angular)) {
  console.error('Run this first: npm install --prefix admin');
  process.exit(1);
}

run(
  'dotnet',
  [
    'publish',
    'src/Borre3D.Api',
    '-c',
    'Release',
    '-o',
    SITE,
    `-p:Version=${version}`,
    '--nologo',
    '-v',
    'quiet',
  ],
  'backend',
);
run(process.execPath, [angular, 'build'], 'admin');

/** Where the pages go. It holds only generated files. */
const pages = path.join(SITE, 'wwwroot');
rmSync(pages, { recursive: true, force: true });
mkdirSync(pages, { recursive: true });
writeSite(pages);
cpSync(path.join(REPOSITORY, 'admin/dist'), path.join(pages, 'admin'), { recursive: true });
console.log(`The site is in ${SITE}`);

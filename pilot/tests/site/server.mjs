/**
 * @file Starts what the site test needs: MySQL 5.7 in Docker, and the finished site with an empty data folder.
 */
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
// importing this also builds the site, so that the test never sees an old one
import { SITE } from '../../tools/site.mjs';
import { until } from '../support/chrome.mjs';

const docker = (...args) =>
  execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

/** The password of root in the temporary database. */
export const PASSWORD = 'only-for-tests';

/**
 * Starts MySQL on a free port. The container removes itself when it stops.
 *
 * @returns {Promise<{port: number, stop: function(): void}>}
 */
export async function startMySql() {
  const settings = ['-e', `MYSQL_ROOT_PASSWORD=${PASSWORD}`, '--tmpfs', '/var/lib/mysql'];
  const id = docker('run', '-d', '--rm', '-p', '127.0.0.1::3306', ...settings, 'mysql:5.7.44');
  const port = Number(docker('port', id, '3306').split(':').pop());
  // the first server MySQL starts is only for making itself ready, and does not listen on the network
  const ready = () => docker('exec', id, 'mysql', '-h127.0.0.1', '-uroot', `-p${PASSWORD}`, '-e', 'select 1');
  await until(ready, 'MySQL', 60);
  return { port, stop: () => docker('stop', '-t', '1', id) };
}

/**
 * Starts the site.
 *
 * @param {number} port - port on this machine
 * @returns {Promise<{address: string, stop: function(): Promise<void>}>}
 */
export async function startSite(port) {
  const data = mkdtempSync(path.join(tmpdir(), 'borre3d-site-'));
  const address = `http://localhost:${port}`;
  const settings = [`--urls=${address}`, `--Borre3D:DataPath=${data}`];
  const site = spawn('dotnet', ['Borre3D.Api.dll', ...settings], {
    cwd: SITE,
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  let log = '';
  site.stdout.on('data', (text) => (log += text));
  const ended = new Promise((done) => site.once('exit', done));
  await until(async () => (await fetch(`${address}/api/setup`)).ok, 'the site');
  const stop = async () => {
    site.kill();
    await ended;
    rmSync(data, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
    return log;
  };
  return { address, stop };
}

'use strict';
// Opens a public https link to one local port, using the ssh that comes with macOS and Windows, and the free localhost.run service.
const { spawn } = require('child_process');
const path = require('path');
const WINDOWS = process.platform === 'win32', SSH = WINDOWS ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'OpenSSH', 'ssh.exe') : '/usr/bin/ssh';

// No settings, keys or agent from the user's own ssh setup are used, and their known_hosts file isn't touched.
function openTunnel(port, dir, onClose) {
  let child;
  const ready = new Promise((resolve, reject) => {
    child = spawn(SSH, ['-F', WINDOWS ? 'none' : '/dev/null', '-a', '-T',
      '-o', 'StrictHostKeyChecking=accept-new', '-o', `UserKnownHostsFile="${path.join(dir, '.tunnel-host').replaceAll('\\', '/')}"`,
      '-o', 'PubkeyAuthentication=no', '-o', 'IdentityAgent=none', '-o', 'ExitOnForwardFailure=yes',
      '-o', 'ServerAliveInterval=20', '-o', 'ConnectTimeout=12',
      '-R', `80:127.0.0.1:${port}`, 'nokey@localhost.run'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
    let out = '', url;
    const giveUp = setTimeout(() => child.kill(), 25000);
    const read = d => {
      out = (out + d).slice(-20000);
      const found = /https:\/\/([a-z0-9.-]+\.lhr\.(?:life|rocks))\b/.exec(out)?.[1];
      if (found && !url) { clearTimeout(giveUp); url = found; resolve(url); }
    };
    child.stdout.on('data', read); child.stderr.on('data', read);
    const ended = () => { clearTimeout(giveUp); if (url) onClose(); else reject(new Error('no link')); };
    child.on('error', ended); child.on('exit', ended);
  });
  return { ready, close: () => child.kill() };
}
module.exports = { openTunnel };

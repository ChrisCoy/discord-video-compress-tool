const { execFileSync } = require('child_process');
const path = require('path');

/**
 * Copies a file to the Windows clipboard as a file drop list (CF_HDROP).
 * The file can then be pasted (Ctrl+V) into applications like Discord.
 * @param {string} filePath - absolute path to the file
 */
function copyFileToClipboard(filePath) {
  const winPath = path.resolve(filePath).replace(/\//g, '\\');
  const escapedPath = winPath.replace(/'/g, "''");

  const psScript = `
    Add-Type -AssemblyName System.Windows.Forms;
    $col = New-Object System.Collections.Specialized.StringCollection;
    $col.Add('${escapedPath}');
    [System.Windows.Forms.Clipboard]::SetFileDropList($col);
  `;

  execFileSync('powershell.exe', [
    '-NoProfile',
    '-NonInteractive',
    '-Command',
    psScript,
  ]);
}

module.exports = { copyFileToClipboard };

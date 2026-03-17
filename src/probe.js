const { execFileSync } = require('child_process');
const ffmpegPath = require('ffmpeg-static');

/**
 * Returns the duration of a video file in seconds.
 * Uses ffmpeg (already bundled) instead of ffprobe.
 * @param {string} filePath
 * @returns {number}
 */
function probe(filePath) {
  let stderr = '';
  try {
    // ffmpeg -i without output always exits with code 1, but prints file info to stderr
    execFileSync(ffmpegPath, ['-i', filePath], { stdio: ['ignore', 'ignore', 'pipe'] });
  } catch (e) {
    stderr = e.stderr ? e.stderr.toString() : '';
  }

  const match = stderr.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  if (!match) throw new Error('Could not determine video duration.');

  const hours = parseInt(match[1]);
  const minutes = parseInt(match[2]);
  const seconds = parseFloat(match[3]);
  const duration = hours * 3600 + minutes * 60 + seconds;

  if (duration <= 0) throw new Error('Could not determine video duration.');
  return duration;
}

module.exports = { probe };

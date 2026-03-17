const { spawn } = require('child_process');
const cliProgress = require('cli-progress');
const ffmpegPath = require('ffmpeg-static');

const TARGET_BYTES = 9.5 * 1024 * 1024; // 9.5MB — close to the 10MB limit
const AUDIO_KBPS = 96;

/**
 * Calculates video bitrate in kbps based on duration.
 * @param {number} durationSec
 * @returns {number}
 */
function calcBitrate(durationSec) {
  const totalKbps = Math.floor((TARGET_BYTES * 8) / 1000 / durationSec);
  let videoBitrate = totalKbps - AUDIO_KBPS;
  videoBitrate = Math.min(8000, Math.max(100, videoBitrate));
  return videoBitrate;
}

/**
 * Compresses a video to 1280x720 targeting <9.5MB.
 * @param {string} inputPath
 * @param {string} outputPath
 * @param {number} durationSec
 * @param {number} videoBitrate
 * @returns {Promise<void>}
 */
function compress(inputPath, outputPath, durationSec, videoBitrate) {
  const bar = new cliProgress.SingleBar({
    format: 'Comprimindo |{bar}| {percentage}%',
    barCompleteChar: '\u2588',
    barIncompleteChar: '\u2591',
    hideCursor: true,
    clearOnComplete: false,
  });

  bar.start(100, 0);

  const args = [
    '-y',
    '-i', inputPath,
    '-c:v', 'libx264',
    '-preset', 'slow',
    '-b:v', `${videoBitrate}k`,
    '-c:a', 'aac',
    '-b:a', '96k',
    '-vf', 'scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2',
    '-movflags', '+faststart',
    '-progress', 'pipe:1',
    outputPath,
  ];

  return new Promise((resolve, reject) => {
    const proc = spawn(ffmpegPath, args, { stdio: ['ignore', 'pipe', 'ignore'] });

    proc.stdout.on('data', (chunk) => {
      const text = chunk.toString();
      const match = text.match(/out_time_ms=(\d+)/);
      if (match) {
        const elapsedSec = parseInt(match[1]) / 1_000_000;
        const pct = Math.min(100, Math.floor((elapsedSec / durationSec) * 100));
        bar.update(pct);
      }
    });

    proc.on('close', (code) => {
      bar.update(100);
      bar.stop();
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}`));
    });

    proc.on('error', (err) => {
      bar.stop();
      reject(err);
    });
  });
}

module.exports = { compress, calcBitrate };

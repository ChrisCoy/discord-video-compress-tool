const fs = require('fs');
const os = require('os');
const path = require('path');
const { probe } = require('./probe');
const { compress, calcBitrate } = require('./compress');
const { copyFileToClipboard } = require('./clipboard');

const inputFile = process.argv[2];

if (!inputFile) {
  console.error('Uso: discord-compress <caminho-do-video>');
  process.exit(1);
}

if (!fs.existsSync(inputFile)) {
  console.error(`Arquivo não encontrado: ${inputFile}`);
  process.exit(1);
}

// Clean up old temp files from previous runs
const tmpDir = os.tmpdir();
const oldFiles = fs.readdirSync(tmpDir).filter((f) => f.startsWith('discord_compress_') && f.endsWith('.mp4'));
for (const f of oldFiles) {
  try {
    fs.unlinkSync(path.join(tmpDir, f));
  } catch (_) {
    // ignore cleanup errors
  }
}

const outputFile = path.join(tmpDir, `discord_compress_${Date.now()}.mp4`);

(async () => {
  try {
    const filename = path.basename(inputFile);
    console.log(`\nArquivo: ${filename}`);

    const durationSec = probe(inputFile);
    const videoBitrate = calcBitrate(durationSec);

    if (durationSec > 720) {
      console.warn('Aviso: vídeo longo — qualidade será mínima.');
    }

    console.log(`Duração: ${Math.round(durationSec)}s | Bitrate: ${videoBitrate} kbps\n`);

    await compress(inputFile, outputFile, durationSec, videoBitrate);

    copyFileToClipboard(outputFile);

    console.log('\n✓ Pronto! Cole com Ctrl+V no Discord');

    setTimeout(() => process.exit(0), 3000);
  } catch (err) {
    console.error(`\nErro: ${err.message}`);
    process.exit(1);
  }
})();

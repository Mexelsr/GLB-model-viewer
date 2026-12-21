import fs from 'fs';
import path from 'path';

const outDir = path.resolve('dist');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const file of ['index.html', 'style.css', 'app.js', 'logo.png']) {
  fs.copyFileSync(path.resolve(file), path.join(outDir, file));
}

fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
console.log('Static build complete: dist/');

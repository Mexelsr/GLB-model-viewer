import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.use(express.static(__dirname, {
  extensions: ['html'],
  dotfiles: 'ignore',
}));

app.get('/favicon.ico', (req, res) => {
  res.type('image/png').sendFile(path.join(__dirname, 'logo.png'));
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`3D Asset Studio listening on http://${HOST}:${PORT}`);
});

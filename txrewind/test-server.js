import { createServer } from 'http';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = 3000;

const server = createServer((req, res) => {
  if (req.url === '/' || req.url === '/test-dapp.html') {
    res.writeHead(200, { 
      'Content-Type': 'text/html',
      'Access-Control-Allow-Origin': '*'
    });
    const html = readFileSync(join(__dirname, 'test-dapp.html'), 'utf8');
    res.end(html);
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(PORT, () => {
  console.log(`Test dApp running at http://localhost:${PORT}`);
  console.log('Open this URL in Chrome to test with Phantom');
});

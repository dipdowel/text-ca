// read `/pkg/index.html`, inject a script tag in <head> that connects to the reload websocket
// and write the result to `/src/index.html`

import fs from 'node:fs';
import path from 'node:path';

export function injectReloader() {
  const indexPath = path.join(process.cwd(), '..', 'pkg', 'index.html');
  let indexContent = fs.readFileSync(indexPath, 'utf-8');

  if (indexContent.includes('ws.onmessage = () => location.reload();')) {
    console.log('-> Hot reload script already present in index.html');
    return;
  }

  const hotReloadPort = process.env.HOT_RELOAD_SERVER_PORT || 35728;

  const reloaderScript = `
<script>
  const ws = new WebSocket("ws://localhost:${hotReloadPort}");
  ws.onmessage = () => location.reload();
  ws.onopen = () => console.log('[ℹ️] Hot reload connected');
  ws.onclose = () => console.log('[❗] Hot reload disconnected');
</script>
`;

  indexContent = indexContent.replace('<head>', `<head>${reloaderScript}`);
  fs.writeFileSync(indexPath, indexContent, 'utf-8');
  console.log('-> Hot reload script injected into index.html');
}

// Call the function when this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  injectReloader();
}

import fs from 'node:fs';
import path from 'node:path';
import { reload } from './reload-server.js';
import {setTimeout} from "node:timers";
import {injectReloader} from "./inject-reloader.js";


console.log('Watching changes...');

const pkgDir = path.join(process.cwd(), '..', 'pkg');
const srcDir = path.join(process.cwd(), /*'..',*/ 'src');

let reloadTimeout = null;
const RELOAD_DELAY = 1650; // milliseconds

// Watch the pkg directory recursively
fs.watch(pkgDir, { recursive: true }, (eventType, filename) => {
    if (filename) {
        // console.log(`File changed: ${filename}`);

        // Clear existing timeout if there is one
        if (reloadTimeout) {
            clearTimeout(reloadTimeout);
        }

        // Set a new timeout to reload after 1 second of no changes
        reloadTimeout = setTimeout(() => {
            console.log('🔄 Triggering reload...');
            reload();
            reloadTimeout = null;
        }, RELOAD_DELAY);
    }
});



// Watch the src directory recursively
fs.watch(srcDir, { recursive: true }, (eventType, filename) => {
    if (filename && !filename.startsWith('ts/') && !filename.includes('.ts') && !filename.endsWith('~')  ) {
        console.log(`non-TS file changed: ${filename}`);
        // copy the changed file from src to pkg
        const srcFilePath = path.join(srcDir, filename);
        const destFilePath = path.join(pkgDir, filename);
        fs.copyFileSync(srcFilePath, destFilePath);
        console.log(`-> Copied ${filename} from src to pkg`);
        // if filename is `index.html`, we need to inject the reloader script again after copying
        if (filename === 'index.html'){
            injectReloader();
            console.log('Injected reloader script into index.html after copying.');
        }
    }
});
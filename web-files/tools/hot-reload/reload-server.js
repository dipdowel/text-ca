import { WebSocketServer } from "ws";

const hotReloadPort = process.env.HOT_RELOAD_SERVER_PORT || 35728;
const wss = new WebSocketServer({ port: hotReloadPort });

console.log(`Live reload WS running on ws://localhost:${hotReloadPort}`);

export function reload() {
    for (const client of wss.clients) {
        if (client.readyState === 1) {
            client.send("reload");
        }
    }
}

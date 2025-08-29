// server.js
import { WebSocketServer } from 'ws';
import net from 'net';
import dgram from 'dgram';
import { PORT, TCP_PORT_LOCAL, UDP_PORT_LOCAL, SHARED_KEY, AUTH_KEYS } from './config.js';
import { encrypt, decrypt, compress, decompress } from './cryptoUtil.js';

const wss = new WebSocketServer({ port: PORT });
console.log(`VPN Server running on ws://localhost:${PORT}`);
// Stocker les connexions WebSocket autorisées
const clients = new Map(); // ws -> { tcpSocket, udpSocket }

wss.on('connection', ws => {
    console.log('Nouvelle connexion VPN entrante');
    let authorized = false;

    let tcpSocket = null;
    let udpSocket = null;

    // TCP server dédié pour ce client
    const tcpServer = net.createServer(socket => {
        tcpSocket = socket;
        clients.set(ws, { tcpSocket, udpSocket });

        console.log('TCP client LAN A connecté');

        socket.on('data', data => {
            const encrypted = encrypt(data, SHARED_KEY);
            ws.send(compress(encrypted));
        });

        socket.on('close', () => {
            clients.delete(ws);
        });
    });

    tcpServer.listen(TCP_PORT_LOCAL, () => console.log(`TCP server listening on ${TCP_PORT_LOCAL}`));

    // UDP server dédié pour ce client
    udpSocket = dgram.createSocket('udp4');
    udpSocket.on('message', (msg) => {
        if (authorized) {
            const encrypted = encrypt(msg, SHARED_KEY);
            ws.send(compress(encrypted));
        }
    });
    udpSocket.bind(UDP_PORT_LOCAL, () => console.log(`UDP server listening on ${UDP_PORT_LOCAL}`));

    ws.on('message', raw => {
        const dataStr = decompress(raw);

        if (!authorized) {
            if (AUTH_KEYS.includes(dataStr.toString())) {
                authorized = true;
                ws.send('AUTH_OK');
                console.log('Client autorisé');
            } else {
                ws.send('AUTH_FAIL');
                ws.close();
            }
            return;
        }

        const buffer = decrypt(dataStr, SHARED_KEY);

        // Routage automatique selon protocole
        if (buffer.length < 1500) {
            if (udpSocket) udpSocket.send(buffer, 0, buffer.length, UDP_PORT_LOCAL, '127.0.0.1');
        } else {
            if (tcpSocket) tcpSocket.write(buffer);
        }
    });

    ws.on('close', () => {
        console.log('Client VPN déconnecté');
        if (tcpSocket) tcpSocket.destroy();
        if (udpSocket) udpSocket.close();
        clients.delete(ws);
    });
});

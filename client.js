// client.js
import WebSocket from 'ws';
import net from 'net';
import dgram from 'dgram';
import { VPN_SERVER, TCP_PORT_REMOTE, UDP_PORT_REMOTE, SHARED_KEY, AUTH_KEYS } from './config.js';
import { encrypt, decrypt, compress, decompress } from './cryptoUtil.js';

const CLIENT_KEY = AUTH_KEYS[0];
const ws = new WebSocket(VPN_SERVER);

// TCP vers LAN B
const tcpSocket = net.createConnection(TCP_PORT_REMOTE, '127.0.0.1', () => {
    console.log(`Connecté TCP vers LAN B:${TCP_PORT_REMOTE}`);
});

// UDP vers LAN B
const udpSocket = dgram.createSocket('udp4');

ws.on('open', () => {
    console.log('Connexion VPN établie');
    ws.send(compress(Buffer.from(CLIENT_KEY)));
});

// TCP + UDP LAN B -> tunnel VPN
tcpSocket.on('data', data => {
    const encrypted = encrypt(data, SHARED_KEY);
    ws.send(compress(encrypted));
});

udpSocket.on('message', msg => {
    const encrypted = encrypt(msg, SHARED_KEY);
    ws.send(compress(encrypted));
});

// Tunnel VPN -> LAN B avec routage automatique
ws.on('message', raw => {
    const buffer = decrypt(decompress(raw), SHARED_KEY);

    if (buffer.length < 1500) {
        udpSocket.send(buffer, 0, buffer.length, UDP_PORT_REMOTE, '127.0.0.1');
    } else {
        tcpSocket.write(buffer);
    }
});

ws.on('close', () => {
    tcpSocket.destroy();
    udpSocket.close();
    console.log('Connexion VPN fermée');
});

// config.js
export const VPN_SERVER = 'ws://localhost:3000'; // Adresse du serveur VPN
export const PORT = 3000;          // Port WebSocket VPN serveur
export const TCP_PORT_LOCAL = 4000; // TCP LAN A à rediriger
export const UDP_PORT_LOCAL = 4500; // UDP LAN A à rediriger
export const TCP_PORT_REMOTE = 5000; // TCP LAN B destination
export const UDP_PORT_REMOTE = 5500; // UDP LAN B destination
export const SHARED_KEY = 'sharedSessionKey';
export const AUTH_KEYS = ['clientBKey12345', 'clientCKey67890']; // Multi-clients autorisés

// Table de routage automatique
export const ROUTE_TABLE = [
  { subnet: '192.168.1.0/24', via: 'VPN' },
  { subnet: '10.0.0.0/24', via: 'VPN' }
];

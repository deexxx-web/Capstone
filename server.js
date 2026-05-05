const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 4000 });

wss.on('connection', (ws) => {
    console.log('Client connected');

    ws.send(JSON.stringify({ message: 'Welcome to WebSocket API' }));

    
    ws.on('message', (data) => {
        console.log('Received:', data.toString());


        ws.send(JSON.stringify({
            message: 'Message received',
            data: data.toString()
        }));
    });


    ws.on('close', () => {
        console.log('Client disconnected');
    });
});
console.log('WebSocket server running on ws://localhost:4000');


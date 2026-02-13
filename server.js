const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const pty = require('node-pty');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files (HTML/CSS/JS)
app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
    console.log('User connected');

    // Spawn a shell (bash for Linux/Render)
    const shell = pty.spawn('bash', [], {
        name: 'xterm-color',
        cols: 80,
        rows: 30,
        cwd: process.env.HOME,
        env: process.env
    });

    // Send shell output to the browser
    shell.onData((data) => {
        socket.emit('output', data);
    });

    // Receive keystrokes from the browser and write to the shell
    socket.on('input', (data) => {
        shell.write(data);
    });

    socket.on('disconnect', () => {
        shell.kill();
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Terminal running on port ${PORT}`));

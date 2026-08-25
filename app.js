const express = require('express');
const node_mailer = require('node-mailer');
const body_parser = require('body-parser');
const path = require('path');
const PORT = 8080;
const app = express();


app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`website ready on port: ${PORT}`);
});
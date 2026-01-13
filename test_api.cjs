const http = require('http');
const req = http.request({
    host: 'localhost',
    port: 3001,
    path: '/',
    method: 'GET'
}, res => {
    console.log('STATUS: ' + res.statusCode);
    res.on('data', chunk => {
        console.log('BODY: ' + chunk);
        process.exit(0);
    });
});
req.on('error', e => {
    console.log('ERROR: ' + e.message);
    process.exit(1);
});
req.end();

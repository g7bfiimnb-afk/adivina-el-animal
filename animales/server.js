// Servidor Express mínimo: sólo sirve archivos estáticos de /public
const express = require('express');
const path = require('path');
const app = express();

app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h' }));

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Servidor listo en http://localhost:${PORT}`));

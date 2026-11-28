'use strict';
const { crearServidor } = require('./app');
const port = process.env.PORT || 3000;
crearServidor().listen(port, () => console.log(`CampusAccesible escuchando en http://localhost:${port}`));

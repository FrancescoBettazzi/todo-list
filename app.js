const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// AGGIUNGI QUESTA RIGA: Serve i file statici (css, immagini, manifest)
app.use(express.static('public'));

// Configurazione Template Engine (EJS)
app.set('view engine', 'ejs');

// Middleware per leggere i dati dei form
app.use(bodyParser.urlencoded({ extended: true }));

// Configurazione Sessione
app.use(session({
    secret: 's3sBwX+D!!$=XWy8^kJDSWXhurzPM#S!VKnXy8zh8QU6=yn2jb5@sz=^BmbN=8Y', // In produzione usa una stringa casuale lunga
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 3600000 } // La sessione dura 1 ora
}));

// Collegamento delle rotte
app.use('/', authRoutes);

// Avvio server
app.listen(PORT, () => {
    console.log(`Server attivo su http://localhost:${PORT}`);
});
const express = require('express');
const router = express.Router();
const db = require('../db'); // Importiamo la connessione al DB
const bcrypt = require('bcrypt'); // <--- NUOVO

// --- MIDDLEWARE PER CONTROLLARE SE E' ADMIN ---
function requireAdmin(req, res, next) {
    if (req.session.userId && req.session.username === 'admin') {
        return next();
    }
    res.status(403).send("Accesso negato: Area riservata agli amministratori.");
}

// 1. Pagina di Login (GET)
router.get('/', (req, res) => {
    // Se l'utente è già loggato, mandalo alla dashboard
    if (req.session.userId) {
        return res.redirect('/dashboard');
    }
    res.render('login');
});

// 2. Processo di Login (POST)
router.post('/login', async (req, res) => {
    var { username, password } = req.body;
    username = username.toLowerCase().trim();

    try {
        // Cerchiamo l'utente nel DB
        const result = await db.query('SELECT * FROM users WHERE username = $1', [username]);
        
        if (result.rows.length > 0) {
            const user = result.rows[0];

            // CONFRONTO HASH
            const match = await bcrypt.compare(password, user.password);

            // Controllo password (semplice comparazione stringhe per ora)
            if (match) {
                // LOGIN RIUSCITO: Salviamo l'ID utente nella sessione
                req.session.userId = user.id;
                req.session.username = user.username;
                return res.redirect('/dashboard');
            }
        }
        
        // Se arriviamo qui, login fallito
        res.render('login', { username: username, password: password, error: 'Credenziali non valide' });

    } catch (err) {
        console.error(err);
        res.send("Errore del server");
    }
});

// 3. Dashboard (GET) - Protetta
router.get('/dashboard', (req, res) => {
    // Middleware "inline" per proteggere la rotta
    if (!req.session.userId) return res.redirect('/');
    
    res.render('dashboard', { 
        user: req.session.username,
        isAdmin: req.session.username === 'admin' // true se è admin
    });
});

// 4. Logout
router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// --- NUOVE ROTTE ADMIN (CRUD UTENTI) ---

// 1. Visualizza lista utenti e form (READ)
router.get('/admin/users', requireAdmin, async (req, res) => {
    try {
        const result = await db.query('SELECT id, username FROM users ORDER BY id ASC');
        res.render('admin_users', { users: result.rows });
    } catch (err) {
        console.error(err);
        res.send("Errore database");
    }
});

// 2. Inserisci nuovo utente (CREATE)
router.post('/admin/users/add', requireAdmin, async (req, res) => {
    var { newUsername, newPassword } = req.body;
    newUsername = newUsername.toLowerCase().trim();

    try {
        // HASHING DELLA PASSWORD
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

        await db.query('INSERT INTO users (username, password) VALUES ($1, $2)', [newUsername, hashedPassword]);
        res.redirect('/admin/users');
    } catch (err) {
        console.error(err);
        res.send("Errore: forse lo username esiste già?");
    }
});

// 3. Cancella utente (DELETE)
router.post('/admin/users/delete/:id', requireAdmin, async (req, res) => {
    try {
        // Impediamo di cancellare se stessi (admin)
        if (req.params.id == req.session.userId) {
            return res.send("Non puoi cancellare te stesso!");
        }
        await db.query('DELETE FROM users WHERE id = $1', [req.params.id]);
        res.redirect('/admin/users');
    } catch (err) {
        console.error(err);
        res.send("Errore eliminazione");
    }
});

// 4. Modifica Password Utente (UPDATE)
router.post('/admin/users/update-pass', requireAdmin, async (req, res) => {
    const { userId, newPassword } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await db.query('UPDATE users SET password = $1 WHERE id = $2', [hashedPassword, userId]);
        res.redirect('/admin/users');
    } catch (err) {
        console.error(err);
        res.send("Errore aggiornamento");
    }
});

// ROTTA TEMPORANEA SETUP (Da cancellare dopo l'uso)
/*router.get('/setup-admin', async (req, res) => {
    const hashedPassword = await bcrypt.hash('admin', 10);
    try {
        await db.query("INSERT INTO users (username, password) VALUES ('admin', $1)", [hashedPassword]);
        res.send("Utente admin creato! Ora vai su /login");
    } catch (e) { res.send("Errore: " + e.message); }
});*/

module.exports = router;
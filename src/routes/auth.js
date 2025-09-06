const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const router = express.Router();

const dbPath = path.join(__dirname, '..', '..', 'database', 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// REGISTRO de usuario
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, acceptTerms } = req.body;

        // Validar que aceptó los términos
        if (!acceptTerms) {
            return res.status(400).json({ 
                success: false,
                message: 'Debes aceptar los términos y condiciones' 
            });
        }

        // Verificar si el usuario ya existe
        db.get('SELECT id FROM users WHERE email = ?', [email], async (err, row) => {
            if (err) {
                return res.status(500).json({ 
                    success: false,
                    message: 'Error del servidor' 
                });
            }

            if (row) {
                return res.status(400).json({ 
                    success: false,
                    message: 'El usuario ya existe' 
                });
            }

            try {
                // Encriptar contraseña
                const passwordHash = await bcrypt.hash(password, 10);
                
                // Insertar nuevo usuario
                db.run(
                    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
                    [name, email, passwordHash, 'user'],
                    function(err) {
                        if (err) {
                            return res.status(500).json({ 
                                success: false,
                                message: 'Error creando usuario' 
                            });
                        }
                        
                        // Crear token JWT
                        const token = jwt.sign(
                            { id: this.lastID, email: email },
                            'secreto_super_seguro',
                            { expiresIn: '24h' }
                        );

                        res.status(201).json({
                            success: true,
                            message: 'Usuario creado exitosamente',
                            token: token,
                            user: {
                                id: this.lastID,
                                name: name,
                                email: email,
                                role: 'user'
                            }
                        });
                    }
                );
            } catch (hashError) {
                res.status(500).json({ 
                    success: false,
                    message: 'Error encriptando contraseña' 
                });
            }
        });
    } catch (error) {
        res.status(500).json({ 
            success: false,
            message: 'Error del servidor' 
        });
    }
});

// LOGIN de usuario
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Buscar usuario en la base de datos
        db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
            if (err) {
                return res.status(500).json({ 
                    success: false,
                    message: 'Error del servidor' 
                });
            }

            if (!user) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Credenciales inválidas' 
                });
            }

            try {
                // Verificar contraseña
                const validPassword = await bcrypt.compare(password, user.password_hash);
                if (!validPassword) {
                    return res.status(400).json({ 
                        success: false,
                        message: 'Credenciales inválidas' 
                    });
                }

                // Crear token JWT
                const token = jwt.sign(
                    { id: user.id, email: user.email },
                    'secreto_super_seguro',
                    { expiresIn: '24h' }
                );

                res.json({
                    success: true,
                    message: 'Login exitoso',
                    token: token,
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role
                    }
                });

            } catch (compareError) {
                res.status(500).json({ 
                    success: false,
                    message: 'Error verificando contraseña' 
                });
            }
        });
    } catch (error) {
        res.status(500).json({ 
            success: false,
            message: 'Error del servidor' 
        });
    }
});

// Ruta para OLVIDÉ MI CONTRASEÑA (simulada)
router.post('/forgot-password', (req, res) => {
    const { email } = req.body;
    
    // Simulación: siempre decimos que se envió el correo
    res.json({
        success: true,
        message: 'Si el email existe, se ha enviado un enlace de recuperación'
    });
});

// Verificar token (para el frontend)
router.get('/verify', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
        return res.status(401).json({ 
            success: false,
            message: 'Token no proporcionado' 
        });
    }

    try {
        const decoded = jwt.verify(token, 'secreto_super_seguro');
        res.json({ 
            success: true,
            user: decoded 
        });
    } catch (error) {
        res.status(401).json({ 
            success: false,
            message: 'Token inválido' 
        });
    }
});

module.exports = router;
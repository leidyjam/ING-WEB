const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const pdf = require('html-pdf');

const app = express();
const port = 3000;

// Middleware
app.use(express.json());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(express.static('public'));

// Base de datos
const db = new sqlite3.Database('./database/database.sqlite', (err) => {
    if (err) {
        console.error('Error conectando a la base de datos:', err.message);
    } else {
        console.log('✅ Conectado a la base de datos SQLite');
    }
});

// Crear tablas
db.serialize(() => {
    // Tabla de usuarios
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabla de inspecciones
    db.run(`CREATE TABLE IF NOT EXISTS inspections (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        url_analyzed TEXT,
        performance_score INTEGER,
        seo_score INTEGER,
        best_practices_score INTEGER,
        accessibility_score INTEGER,
        load_time REAL,
        page_size REAL,
        total_requests INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);
});

// RUTAS DE AUTH - VERSIÓN SIMPLIFICADA
app.post('/api/auth/login', async (req, res) => {
    console.log('✅ Login recibido!', req.body);
    
    // Simulación exitosa
    res.json({ 
        success: true, 
        message: 'Login exitoso',
        token: 'token-simulado-123456',
        user: {
            id: 1,
            name: 'Usuario Test',
            email: req.body.email,
            role: 'user'
        }
    });
});

app.post('/api/auth/register', async (req, res) => {
    console.log('✅ Registro recibido!', req.body);
    
    // Validar términos
    if (!req.body.acceptTerms) {
        return res.status(400).json({
            success: false,
            message: 'Debes aceptar los términos y condiciones'
        });
    }
    
    // Simulación exitosa
    res.status(201).json({ 
        success: true, 
        message: 'Usuario creado exitosamente',
        token: 'token-simulado-123456',
        user: {
            id: 1,
            name: req.body.name,
            email: req.body.email,
            role: 'user'
        }
    });
});

app.post('/api/auth/forgot-password', (req, res) => {
    console.log('✅ Olvidé contraseña recibido!', req.body);
    res.json({
        success: true,
        message: 'Email de recuperación enviado'
    });
});

// Ruta para generar PDF con html-pdf (MÁS ESTABLE)
app.post('/api/generate-pdf', (req, res) => {
    console.log('📝 Solicitando generación de PDF...');
    
    const { htmlContent, fileName = 'reporte-inspectia.pdf' } = req.body;
    
    if (!htmlContent) {
        return res.status(400).json({ 
            success: false, 
            message: 'No se proporcionó contenido HTML para el PDF' 
        });
    }
    
    const options = {
        format: 'A4',
        border: {
            top: '50px',
            right: '50px',
            bottom: '50px',
            left: '50px'
        },
        timeout: 30000
    };
    
    // Crear PDF a partir del HTML
    pdf.create(htmlContent, options).toBuffer((err, buffer) => {
        if (err) {
            console.error('❌ Error generando PDF:', err);
            return res.status(500).json({ 
                success: false, 
                message: 'Error al generar el PDF: ' + err.message 
            });
        }
        
        // Configurar headers para descarga
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
        res.setHeader('Content-Length', buffer.length);
        
        // Enviar el PDF
        res.send(buffer);
        console.log('✅ PDF generado y enviado correctamente');
    });
});

// Routes estáticas
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/register.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

app.get('/dashboard.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// API de análisis (simulación IA mejorada)
app.post('/api/analyze', (req, res) => {
    const { url } = req.body;
    
    try {
        const domain = new URL(url).hostname;
        let baseScore = 70;
        
        if (domain.includes('google')) baseScore = 90;
        if (domain.includes('github')) baseScore = 85;
        if (domain.includes('netflix')) baseScore = 88;
        if (domain.includes('amazon')) baseScore = 87;
        
        const scores = {
            performance: Math.max(40, Math.min(100, baseScore + Math.floor(Math.random() * 20) - 10)),
            seo: Math.max(45, Math.min(100, baseScore + Math.floor(Math.random() * 15) - 8)),
            bestPractices: Math.max(50, Math.min(100, baseScore + Math.floor(Math.random() * 18) - 9)),
            accessibility: Math.max(35, Math.min(100, baseScore + Math.floor(Math.random() * 25) - 12)),
            loadTime: (1 + Math.random() * 4).toFixed(2),
            pageSize: (0.5 + Math.random() * 3.5).toFixed(2),
            totalRequests: Math.floor(30 + Math.random() * 70)
        };
        
        res.json(scores);
        
    } catch (error) {
        const scores = {
            performance: Math.floor(Math.random() * 100),
            seo: Math.floor(Math.random() * 100),
            bestPractices: Math.floor(Math.random() * 100),
            accessibility: Math.floor(Math.random() * 100),
            loadTime: (1 + Math.random() * 5).toFixed(2),
            pageSize: (0.5 + Math.random() * 4.5).toFixed(2),
            totalRequests: Math.floor(20 + Math.random() * 80)
        };
        res.json(scores);
    }
});

// API para obtener historial
app.get('/api/history', (req, res) => {
    const history = [
        {
            id: 1,
            url: 'https://google.com',
            date: '2024-01-15',
            performance: 95,
            seo: 92,
            bestPractices: 88,
            accessibility: 85
        },
        {
            id: 2,
            url: 'https://github.com',
            date: '2024-01-14',
            performance: 87,
            seo: 85,
            bestPractices: 91,
            accessibility: 78
        }
    ];
    
    res.json(history);
});

// Manejo de errores
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Error interno del servidor' });
});

// Ruta no encontrada
app.use((req, res) => {
    res.status(404).json({ message: 'Ruta no encontrada: ' + req.url });
});

// Iniciar servidor
app.listen(port, () => {
    console.log(`🚀 Servidor INSPECTIA-WEB funcionando en: http://localhost:${port}`);
    console.log(`📊 Dashboard: http://localhost:${port}/dashboard.html`);
    console.log(`🔐 Login: http://localhost:${port}/login.html`);
    console.log(`📝 Registro: http://localhost:${port}/register.html`);
    console.log('✅ Rutas de auth cargadas correctamente');
    console.log(`📄 Ruta de PDF: POST http://localhost:${port}/api/generate-pdf`);
});
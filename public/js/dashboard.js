document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    loadUserData();
    loadAnalysisHistory();
    
    const analyzeForm = document.getElementById('analyze-form');
    const logoutBtn = document.getElementById('logout-btn');

    if (analyzeForm) {
        analyzeForm.addEventListener('submit', handleAnalysis);
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
});

function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/login.html';
    }
}

function loadUserData() {
    const userData = localStorage.getItem('user');
    if (userData) {
        const user = JSON.parse(userData);
        document.getElementById('user-name').textContent = user.name;
    }
}

async function loadAnalysisHistory() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/history', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const history = await response.json();
            displayHistory(history);
        }
    } catch (error) {
        console.log('Error cargando historial:', error);
    }
}

async function handleAnalysis(e) {
    e.preventDefault();
    
    const urlInput = document.getElementById('url-input');
    const loadingElement = document.getElementById('loading');
    const resultsElement = document.getElementById('results');

    loadingElement.classList.remove('hidden');
    resultsElement.classList.add('hidden');

    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ url: urlInput.value })
        });

        const data = await response.json();

        if (response.ok) {
            displayResults(data);
            loadAnalysisHistory(); // Recargar historial
        } else {
            alert(data.message || 'Error en el análisis');
        }
    } catch (error) {
        alert('Error de conexión: ' + error.message);
    } finally {
        loadingElement.classList.add('hidden');
    }
}

function displayResults(data) {
    const resultsElement = document.getElementById('results');
    resultsElement.innerHTML = `
        <div class="metrics-grid">
            <div class="metric-card">
                <h3>Rendimiento</h3>
                <div class="metric-value score-${getScoreClass(data.performance)}">
                    ${data.performance}
                </div>
                <div class="metric-label">Puntuación</div>
            </div>
            <div class="metric-card">
                <h3>SEO</h3>
                <div class="metric-value score-${getScoreClass(data.seo)}">
                    ${data.seo}
                </div>
                <div class="metric-label">Puntuación</div>
            </div>
            <div class="metric-card">
                <h3>Buenas Prácticas</h3>
                <div class="metric-value score-${getScoreClass(data.bestPractices)}">
                    ${data.bestPractices}
                </div>
                <div class="metric-label">Puntuación</div>
            </div>
            <div class="metric-card">
                <h3>Accesibilidad</h3>
                <div class="metric-value score-${getScoreClass(data.accessibility)}">
                    ${data.accessibility}
                </div>
                <div class="metric-label">Puntuación</div>
            </div>
        </div>
        
        <div class="technical-metrics">
            <h4>Métricas Técnicas</h4>
            <div class="tech-grid">
                <div class="tech-metric">
                    <span class="tech-label">Tiempo de carga:</span>
                    <span class="tech-value">${data.loadTime}s</span>
                </div>
                <div class="tech-metric">
                    <span class="tech-label">Tamaño de página:</span>
                    <span class="tech-value">${data.pageSize}MB</span>
                </div>
                <div class="tech-metric">
                    <span class="tech-label">Solicitudes:</span>
                    <span class="tech-value">${data.totalRequests}</span>
                </div>
            </div>
        </div>
        
        <button class="download-btn">
            <i class="fas fa-download"></i>
            Descargar Reporte PDF
        </button>
    `;
    resultsElement.classList.remove('hidden');
}

function displayHistory(history) {
    const historyContent = document.getElementById('history-content');
    const historyLoading = document.getElementById('history-loading');
    
    if (history.length === 0) {
        historyContent.innerHTML = '<p class="no-data">No hay análisis previos</p>';
    } else {
        historyContent.innerHTML = `
            <div class="history-list">
                ${history.map(item => `
                    <div class="history-item">
                        <div class="history-url">${item.url}</div>
                        <div class="history-date">${item.date}</div>
                        <div class="history-scores">
                            <span class="score performance">Perf: ${item.performance}</span>
                            <span class="score seo">SEO: ${item.seo}</span>
                            <span class="score practices">BP: ${item.bestPractices}</span>
                            <span class="score accessibility">Acc: ${item.accessibility}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    historyContent.classList.remove('hidden');
    historyLoading.classList.add('hidden');
}

function getScoreClass(score) {
    if (score >= 90) return 'excellent';
    if (score >= 50) return 'medium';
    return 'low';
}

function handleLogout() {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login.html';
    }
}
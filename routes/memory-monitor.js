const express = require("express");
const router = express.Router();
const memoryManager = require("../utils/memoryManager");
const gcOptimizer = require("../utils/gcOptimizer");
const logger = require("../logger");

/**
 * Routes pour le monitoring de la mémoire et la gestion du GC
 */

/**
 * GET /memory-monitor/stats
 * Obtenir les statistiques de mémoire détaillées
 */
router.get("/stats", (req, res) => {
  try {
    const memoryStats = memoryManager.getMemoryStats();
    const gcStats = gcOptimizer.getGCStats();

    const response = {
      timestamp: new Date().toISOString(),
      memory: memoryStats,
      gc: gcStats,
      system: {
        uptime: process.uptime(),
        platform: process.platform,
        arch: process.arch,
        nodeVersion: process.version,
      },
    };

    res.json(response);
  } catch (error) {
    logger.error("Erreur lors de la récupération des stats mémoire:", error);
    res.status(500).json({ error: "Impossible de récupérer les statistiques" });
  }
});

/**
 * GET /memory-monitor/health
 * Vérifier l'état de santé de la mémoire
 */
router.get("/health", (req, res) => {
  try {
    const currentStats = memoryManager.checkMemoryUsage();
    const recommendations = gcOptimizer.getOptimizationRecommendations();

    // Déterminer le statut de santé
    let status = "healthy";
    let level = "info";

    if (currentStats.systemMemoryUsage >= 85) {
      status = "critical";
      level = "error";
    } else if (currentStats.systemMemoryUsage >= 70) {
      status = "warning";
      level = "warn";
    }

    const response = {
      status,
      level,
      memory: currentStats,
      recommendations,
      alerts: [],
      timestamp: new Date().toISOString(),
    };

    // Ajouter des alertes spécifiques
    if (currentStats.systemMemoryUsage >= 85) {
      response.alerts.push({
        type: "memory_critical",
        message: "Utilisation mémoire critique",
        value: `${currentStats.systemMemoryUsage}%`,
      });
    }

    if (currentStats.heapUsed > currentStats.heapTotal * 0.9) {
      response.alerts.push({
        type: "heap_full",
        message: "Heap presque plein",
        value: `${currentStats.heapUsed}MB/${currentStats.heapTotal}MB`,
      });
    }

    res.json(response);
  } catch (error) {
    logger.error("Erreur lors de la vérification de santé mémoire:", error);
    res.status(500).json({
      status: "error",
      error: "Impossible de vérifier l'état de santé",
    });
  }
});

/**
 * POST /memory-monitor/gc/force
 * Forcer le garbage collection
 */
router.post("/gc/force", (req, res) => {
  try {
    const beforeGc = process.memoryUsage();
    const success = gcOptimizer.forceGC();

    if (success) {
      const afterGc = process.memoryUsage();
      const memoryFreed = beforeGc.heapUsed - afterGc.heapUsed;

      logger.info(
        `🗑️ GC forcé manuellement: ${Math.round(
          memoryFreed / 1024 / 1024
        )}MB libérés`
      );

      res.json({
        success: true,
        memoryFreed: Math.round(memoryFreed / 1024 / 1024),
        beforeGc: {
          heapUsed: Math.round(beforeGc.heapUsed / 1024 / 1024),
          heapTotal: Math.round(beforeGc.heapTotal / 1024 / 1024),
          rss: Math.round(beforeGc.rss / 1024 / 1024),
        },
        afterGc: {
          heapUsed: Math.round(afterGc.heapUsed / 1024 / 1024),
          heapTotal: Math.round(afterGc.heapTotal / 1024 / 1024),
          rss: Math.round(afterGc.rss / 1024 / 1024),
        },
      });
    } else {
      res.status(400).json({
        success: false,
        error: "GC non disponible. Démarrez avec --expose-gc",
      });
    }
  } catch (error) {
    logger.error("Erreur lors du GC forcé:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors du garbage collection",
    });
  }
});

/**
 * POST /memory-monitor/cache/clear
 * Vider tous les caches
 */
router.post("/cache/clear", (req, res) => {
  try {
    memoryManager.triggerEmergencyCleanup();

    logger.info("🧹 Nettoyage des caches déclenché manuellement");

    res.json({
      success: true,
      message: "Caches vidés avec succès",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error("Erreur lors du vidage des caches:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors du vidage des caches",
    });
  }
});

/**
 * GET /memory-monitor/dashboard
 * Page de tableau de bord simplifiée pour le monitoring
 */
router.get("/dashboard", (req, res) => {
  const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>XKorin - Monitoring Mémoire</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        .container { 
            max-width: 1200px; 
            margin: 0 auto; 
            background: white;
            border-radius: 16px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(90deg, #4f46e5, #7c3aed);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .header h1 { font-size: 2.5em; margin-bottom: 10px; }
        .header p { opacity: 0.9; font-size: 1.1em; }
        .main-content { padding: 30px; }
        .stats-grid { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); 
            gap: 20px; 
            margin-bottom: 30px;
        }
        .stat-card { 
            background: #f8fafc; 
            padding: 25px; 
            border-radius: 12px; 
            text-align: center;
            border: 1px solid #e2e8f0;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        .stat-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(0,0,0,0.1);
        }
        .stat-value { 
            font-size: 2.5em; 
            font-weight: bold; 
            margin-bottom: 8px; 
            color: #1e293b;
        }
        .stat-label { 
            color: #64748b; 
            font-weight: 500;
            text-transform: uppercase;
            font-size: 0.9em;
            letter-spacing: 0.5px;
        }
        .status-healthy { color: #059669; }
        .status-warning { color: #d97706; }
        .status-critical { color: #dc2626; }
        .controls { 
            display: flex; 
            gap: 15px; 
            justify-content: center;
            flex-wrap: wrap;
            margin: 30px 0;
        }
        .btn { 
            padding: 12px 24px; 
            border: none; 
            border-radius: 8px; 
            cursor: pointer; 
            font-weight: 600;
            transition: all 0.2s;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            font-size: 0.9em;
        }
        .btn:hover { transform: translateY(-1px); }
        .btn-primary { background: #3b82f6; color: white; }
        .btn-primary:hover { background: #2563eb; }
        .btn-warning { background: #f59e0b; color: white; }
        .btn-warning:hover { background: #d97706; }
        .btn-danger { background: #ef4444; color: white; }
        .btn-danger:hover { background: #dc2626; }
        .logs { 
            background: #1e293b; 
            color: #10b981; 
            padding: 20px; 
            border-radius: 8px; 
            font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace; 
            height: 200px; 
            overflow-y: auto; 
            margin-top: 20px;
            font-size: 0.9em;
            line-height: 1.5;
        }
        .status-indicator {
            display: inline-block;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            margin-right: 8px;
            animation: pulse 2s infinite;
        }
        @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
        }
        .loading { 
            text-align: center; 
            color: #64748b; 
            padding: 40px;
            font-style: italic;
        }
        .error {
            background: #fef2f2;
            color: #dc2626;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
            border: 1px solid #fecaca;
        }
        @media (max-width: 768px) {
            .container { margin: 10px; border-radius: 12px; }
            .header { padding: 20px; }
            .header h1 { font-size: 2em; }
            .main-content { padding: 20px; }
            .stats-grid { grid-template-columns: 1fr; gap: 15px; }
            .controls { flex-direction: column; align-items: center; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 XKorin Memory Monitor</h1>
            <p>Surveillance en temps réel de la mémoire et optimisation GC</p>
        </div>
        
        <div class="main-content">
            <div id="status-section">
                <div class="loading">📊 Chargement des données de monitoring...</div>
            </div>

            <div class="controls">
                <button class="btn btn-primary" onclick="forceGC()">🗑️ Forcer GC</button>
                <button class="btn btn-warning" onclick="clearCaches()">🧹 Vider Caches</button>
                <button class="btn btn-danger" onclick="refreshData()">🔄 Actualiser</button>
            </div>

            <div class="logs" id="logs">
                [${new Date().toLocaleTimeString()}] 🚀 Dashboard de monitoring initialisé
            </div>
        </div>
    </div>

    <script>
        let isLoading = false;

        // Charger les données
        async function loadData() {
            if (isLoading) return;
            isLoading = true;
            
            try {
                addLog('📊 Récupération des données...');
                
                const [healthResponse, statsResponse] = await Promise.all([
                    fetch('./health'),
                    fetch('./stats')
                ]);

                if (!healthResponse.ok || !statsResponse.ok) {
                    throw new Error('Erreur de récupération des données');
                }

                const health = await healthResponse.json();
                const stats = await statsResponse.json();
                
                updateDisplay(health, stats);
                addLog('✅ Données mises à jour avec succès');

            } catch (error) {
                console.error('Erreur:', error);
                addLog('❌ Erreur: ' + error.message);
                showError('Impossible de charger les données. Vérifiez que le serveur fonctionne.');
            } finally {
                isLoading = false;
            }
        }

        function updateDisplay(health, stats) {
            const statusSection = document.getElementById('status-section');
            const memory = stats.memory.current;
            
            // Statut général
            const statusClass = 'status-' + (health.status === 'healthy' ? 'healthy' : 
                                           health.status === 'warning' ? 'warning' : 'critical');
            
            const statusIcon = health.status === 'healthy' ? '✅' : 
                              health.status === 'warning' ? '⚠️' : '🚨';

            statusSection.innerHTML = \`
                <div class="stat-card" style="grid-column: 1/-1; margin-bottom: 20px;">
                    <div class="\${statusClass}" style="font-size: 1.5em; margin-bottom: 10px;">
                        <span class="status-indicator \${statusClass}" style="background: currentColor;"></span>
                        \${statusIcon} Statut: \${health.status.toUpperCase()}
                    </div>
                    <p>Mémoire système: \${health.memory.systemMemoryUsage}% | Heap: \${health.memory.heapUsed}MB/\${health.memory.heapTotal}MB</p>
                </div>

                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-value">\${Math.round(memory.heapUsed / 1024 / 1024)}</div>
                        <div class="stat-label">Heap Utilisé (MB)</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">\${Math.round(memory.heapTotal / 1024 / 1024)}</div>
                        <div class="stat-label">Heap Total (MB)</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">\${Math.round(memory.rss / 1024 / 1024)}</div>
                        <div class="stat-label">RSS (MB)</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">\${Math.round(memory.external / 1024 / 1024)}</div>
                        <div class="stat-label">External (MB)</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">\${stats.gc.collections}</div>
                        <div class="stat-label">Collections GC</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">\${Math.round(stats.system.uptime)}</div>
                        <div class="stat-label">Uptime (sec)</div>
                    </div>
                </div>
            \`;
        }

        function showError(message) {
            const statusSection = document.getElementById('status-section');
            statusSection.innerHTML = \`<div class="error">❌ \${message}</div>\`;
        }

        function addLog(message) {
            const logsDiv = document.getElementById('logs');
            const timestamp = new Date().toLocaleTimeString();
            logsDiv.innerHTML += \`[\${timestamp}] \${message}\\n\`;
            logsDiv.scrollTop = logsDiv.scrollHeight;
        }

        async function forceGC() {
            try {
                addLog('🗑️ Déclenchement du garbage collection...');
                const response = await fetch('./gc/force', { method: 'POST' });
                const result = await response.json();
                
                if (result.success) {
                    addLog(\`✅ GC réussi: \${result.memoryFreed}MB libérés\`);
                } else {
                    addLog(\`❌ Échec GC: \${result.error}\`);
                }
                
                setTimeout(loadData, 1000);
            } catch (error) {
                addLog('❌ Erreur GC: ' + error.message);
            }
        }

        async function clearCaches() {
            try {
                addLog('🧹 Vidage des caches...');
                const response = await fetch('./cache/clear', { method: 'POST' });
                const result = await response.json();
                
                if (result.success) {
                    addLog('✅ Caches vidés avec succès');
                } else {
                    addLog(\`❌ Échec vidage: \${result.error}\`);
                }
                
                setTimeout(loadData, 1000);
            } catch (error) {
                addLog('❌ Erreur vidage: ' + error.message);
            }
        }

        function refreshData() {
            addLog('🔄 Actualisation manuelle...');
            loadData();
        }

        // Initialisation
        document.addEventListener('DOMContentLoaded', function() {
            loadData();
            
            // Actualisation automatique toutes les 15 secondes
            setInterval(loadData, 15000);
            
            addLog('🎯 Actualisation automatique configurée (15s)');
        });
    </script>
</body>
</html>
  `;

  res.send(html);
});

module.exports = router;

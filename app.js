/* ==========================================================================
   TourVibe - Core Logic & Analytics Engine (app.js)
   ========================================================================== */

// 1. State Management
let sales = [];

// Predefined selectors
const DOM = {
    // Form Elements
    form: document.getElementById('sales-form'),
    sellerInput: document.getElementById('seller-input'),
    tourCode: document.getElementById('tour-code'),
    tourName: document.getElementById('tour-name'),
    paxCount: document.getElementById('pax-count'),
    paxPrice: document.getElementById('pax-price'),
    paxMinus: document.getElementById('pax-minus'),
    paxPlus: document.getElementById('pax-plus'),
    calcPax: document.getElementById('calc-pax'),
    calcPrice: document.getElementById('calc-price'),
    calcTotalVal: document.getElementById('calc-total-val'),
    btnSubmit: document.getElementById('btn-submit'),
    
    // KPI Cards
    totalRevenue: document.getElementById('val-total-revenue'),
    totalPax: document.getElementById('val-total-pax'),
    topSeller: document.getElementById('val-top-seller'),
    topSellerSub: document.getElementById('val-top-seller-sub'),
    topTour: document.getElementById('val-top-tour'),
    topTourSub: document.getElementById('val-top-tour-sub'),
    
    // Season Progress
    valPctAlta: document.getElementById('val-pct-alta'),
    valPctMedia: document.getElementById('val-pct-media'),
    valPctBaja: document.getElementById('val-pct-baja'),
    barAlta: document.getElementById('bar-alta'),
    barMedia: document.getElementById('bar-media'),
    barBaja: document.getElementById('bar-baja'),
    
    // Table Elements
    tbody: document.getElementById('sales-tbody'),
    emptyState: document.getElementById('empty-state'),
    salesCountBadge: document.getElementById('sales-count-badge'),
    tableTotalsSummary: document.getElementById('table-totals-summary'),
    searchInput: document.getElementById('search-input'),
    filterSeason: document.getElementById('filter-season'),
    btnExport: document.getElementById('btn-export'),
    btnClear: document.getElementById('btn-clear'),
    
    // Utilities
    themeToggle: document.getElementById('theme-toggle'),
    dateDisplay: document.getElementById('date-display'),
    toast: document.getElementById('toast'),
    toastMessage: document.querySelector('.toast-message')
};

// 2. Initialization
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    // Set Current Date Display
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    DOM.dateDisplay.textContent = new Date().toLocaleDateString('es-ES', options);

    // Initialize Theme
    const savedTheme = localStorage.getItem('tourvibe-theme') || 'dark-theme';
    document.body.className = savedTheme;
    updateThemeIcon(savedTheme);

    // Load Data
    loadSalesFromStorage();
    
    // Set up Listeners
    setupEventListeners();
    
    // Refresh Panel UI
    updateUI();

    // Initialize Minecraft Canvas Background
    initMinecraftCanvas();
}

// 3. Event Listeners Setup
function setupEventListeners() {
    // Theme Toggle
    DOM.themeToggle.addEventListener('click', toggleTheme);

    // Steppers for PAX input
    DOM.paxMinus.addEventListener('click', () => {
        let val = parseInt(DOM.paxCount.value) || 1;
        if (val > 1) {
            DOM.paxCount.value = val - 1;
            updateFormCalculations();
        }
    });

    DOM.paxPlus.addEventListener('click', () => {
        let val = parseInt(DOM.paxCount.value) || 1;
        DOM.paxCount.value = val + 1;
        updateFormCalculations();
    });

    // Inputs updates calculation in real-time
    DOM.paxCount.addEventListener('input', updateFormCalculations);
    DOM.paxPrice.addEventListener('input', updateFormCalculations);

    // Form Submission
    DOM.form.addEventListener('submit', handleFormSubmit);

    // Search and Filter Listeners
    DOM.searchInput.addEventListener('input', filterAndRenderTable);
    DOM.filterSeason.addEventListener('change', filterAndRenderTable);

    // Footer actions
    DOM.btnExport.addEventListener('click', exportToCSV);
    DOM.btnClear.addEventListener('click', clearAllData);
    
    // Reset errors on input
    const inputs = [DOM.sellerInput, DOM.tourCode, DOM.tourName, DOM.paxPrice, DOM.paxCount];
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            const parent = input.closest('.form-group');
            if (parent) parent.classList.remove('has-error');
        });
    });
}

// 4. Real-time Cost Estimation inside Form
function updateFormCalculations() {
    const pax = parseInt(DOM.paxCount.value) || 0;
    const price = parseFloat(DOM.paxPrice.value) || 0;
    const total = pax * price;

    DOM.calcPax.textContent = pax;
    DOM.calcPrice.textContent = formatCurrency(price);
    DOM.calcTotalVal.textContent = formatCurrency(total);
}

// 5. Theme Toggle Logic
function toggleTheme() {
    if (document.body.classList.contains('dark-theme')) {
        document.body.classList.remove('dark-theme');
        document.body.classList.add('light-theme');
        localStorage.setItem('tourvibe-theme', 'light-theme');
        updateThemeIcon('light-theme');
    } else {
        document.body.classList.remove('light-theme');
        document.body.classList.add('dark-theme');
        localStorage.setItem('tourvibe-theme', 'dark-theme');
        updateThemeIcon('dark-theme');
    }
}

function updateThemeIcon(theme) {
    const icon = DOM.themeToggle.querySelector('i');
    if (theme === 'light-theme') {
        icon.className = 'fa-solid fa-sun';
    } else {
        icon.className = 'fa-solid fa-moon';
    }
}

// 6. Data Storage & Loading
function loadSalesFromStorage() {
    const stored = localStorage.getItem('tourvibe-sales');
    if (stored) {
        try {
            sales = JSON.parse(stored);
        } catch (e) {
            console.error("Error loading sales from localStorage:", e);
            sales = [];
        }
    } else {
        // Load mock data if storage is empty for a premium initial experience
        loadMockData();
    }
}

function saveSalesToStorage() {
    localStorage.setItem('tourvibe-sales', JSON.stringify(sales));
}

function loadMockData() {
    sales = [
        {
            id: 'mock-1',
            seller: 'Alejandro Vargas',
            tourCode: 'T-MACHU',
            tourName: 'Machu Picchu Premium',
            season: 'Alta',
            paxCount: 4,
            unitPrice: 350.00,
            totalPrice: 1400.00,
            date: new Date(Date.now() - 24 * 60 * 60 * 1000 * 2).toLocaleDateString()
        },
        {
            id: 'mock-2',
            seller: 'Beatriz Mendoza',
            tourCode: 'T-CANCUN',
            tourName: 'Crucero Riviera Maya',
            season: 'Alta',
            paxCount: 2,
            unitPrice: 420.00,
            totalPrice: 840.00,
            date: new Date(Date.now() - 24 * 60 * 60 * 1000).toLocaleDateString()
        },
        {
            id: 'mock-3',
            seller: 'Carlos Ruiz',
            tourCode: 'T-GALAP',
            tourName: 'Galápagos Expedition',
            season: 'Media',
            paxCount: 3,
            unitPrice: 650.00,
            totalPrice: 1950.00,
            date: new Date().toLocaleDateString()
        },
        {
            id: 'mock-4',
            seller: 'Diana Palacios',
            tourCode: 'T-SALAR',
            tourName: 'Salar de Uyuni Aventura',
            season: 'Baja',
            paxCount: 2,
            unitPrice: 190.00,
            totalPrice: 380.00,
            date: new Date().toLocaleDateString()
        }
    ];
    saveSalesToStorage();
}

// 7. Form Submission and Validation
function handleFormSubmit(e) {
    e.preventDefault();
    
    if (validateForm()) {
        const selectedSeason = DOM.form.querySelector('input[name="season"]:checked').value;
        const pax = parseInt(DOM.paxCount.value);
        const price = parseFloat(DOM.paxPrice.value);
        const total = pax * price;

        const newSale = {
            id: 'sale-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
            seller: DOM.sellerInput.value.trim(),
            tourCode: DOM.tourCode.value.trim().toUpperCase(),
            tourName: DOM.tourName.value.trim(),
            season: selectedSeason,
            paxCount: pax,
            unitPrice: price,
            totalPrice: total,
            date: new Date().toLocaleDateString()
        };

        sales.unshift(newSale); // Add at the beginning
        saveSalesToStorage();
        updateUI();
        
        // Trigger Minecraft Experience Orbs (XP) Explosion!
        triggerXpOrbsExplosion();
        
        // Show success animation
        showToast(`Venta registrada con éxito: ${newSale.tourCode}`);
        
        // Reset form and UI calculations
        DOM.form.reset();
        // Recalculate helper display after reset
        updateFormCalculations();
    } else {
        showToast('Por favor, corrija los campos marcados en rojo.', true);
    }
}

function validateForm() {
    let isValid = true;

    // Check Seller
    if (!DOM.sellerInput.value.trim()) {
        setError(DOM.sellerInput);
        isValid = false;
    } else {
        clearError(DOM.sellerInput);
    }

    // Check Tour Code
    if (!DOM.tourCode.value.trim()) {
        setError(DOM.tourCode);
        isValid = false;
    } else {
        clearError(DOM.tourCode);
    }

    // Check Tour Name
    if (!DOM.tourName.value.trim()) {
        setError(DOM.tourName);
        isValid = false;
    } else {
        clearError(DOM.tourName);
    }

    // Check PAX
    const paxVal = parseInt(DOM.paxCount.value);
    if (isNaN(paxVal) || paxVal < 1) {
        setError(DOM.paxCount);
        isValid = false;
    } else {
        clearError(DOM.paxCount);
    }

    // Check Price
    const priceVal = parseFloat(DOM.paxPrice.value);
    if (isNaN(priceVal) || priceVal <= 0) {
        setError(DOM.paxPrice);
        isValid = false;
    } else {
        clearError(DOM.paxPrice);
    }

    return isValid;
}

function setError(inputElement) {
    const formGroup = inputElement.closest('.form-group');
    if (formGroup) {
        formGroup.classList.add('has-error');
    }
}

function clearError(inputElement) {
    const formGroup = inputElement.closest('.form-group');
    if (formGroup) {
        formGroup.classList.remove('has-error');
    }
}

// 8. Calculations & Dashboard Metrics
function updateUI() {
    calculateAndRenderDashboard();
    filterAndRenderTable();
}

function calculateAndRenderDashboard() {
    let totalRevenue = 0;
    let totalPax = 0;
    
    // Aggregators for ranking
    const sellerRevenue = {};
    const tourPax = {};
    
    // Season breakdown
    const seasonRevenue = {
        Alta: 0,
        Media: 0,
        Baja: 0
    };

    sales.forEach(sale => {
        totalRevenue += sale.totalPrice;
        totalPax += sale.paxCount;
        
        // Sellers performance
        sellerRevenue[sale.seller] = (sellerRevenue[sale.seller] || 0) + sale.totalPrice;
        
        // Tours popularity
        tourPax[sale.tourName] = (tourPax[sale.tourName] || 0) + sale.paxCount;
        
        // Seasons share
        if (seasonRevenue.hasOwnProperty(sale.season)) {
            seasonRevenue[sale.season] += sale.totalPrice;
        }
    });

    // Write primary cards
    DOM.totalRevenue.textContent = formatCurrency(totalRevenue);
    DOM.totalPax.textContent = totalPax;

    // Determine Top Seller
    let bestSeller = '-';
    let maxSellerRev = 0;
    for (const seller in sellerRevenue) {
        if (sellerRevenue[seller] > maxSellerRev) {
            maxSellerRev = sellerRevenue[seller];
            bestSeller = seller;
        }
    }
    DOM.topSeller.textContent = bestSeller;
    DOM.topSellerSub.innerHTML = bestSeller !== '-' 
        ? `<i class="fa-solid fa-hand-holding-dollar"></i> Generó ${formatCurrency(maxSellerRev)}` 
        : 'Sin ventas registradas';

    // Determine Top Tour
    let bestTour = '-';
    let maxTourPax = 0;
    for (const tour in tourPax) {
        if (tourPax[tour] > maxTourPax) {
            maxTourPax = tourPax[tour];
            bestTour = tour;
        }
    }
    DOM.topTour.textContent = bestTour;
    DOM.topTourSub.innerHTML = bestTour !== '-' 
        ? `<i class="fa-solid fa-passport"></i> Vendió ${maxTourPax} PAX` 
        : 'Sin ventas registradas';

    // Update Season Distribution Bars
    updateSeasonAnalytics(seasonRevenue, totalRevenue);
}

function updateSeasonAnalytics(seasonData, grandTotal) {
    const seasons = ['Alta', 'Media', 'Baja'];
    
    seasons.forEach(season => {
        const revenue = seasonData[season] || 0;
        const percentage = grandTotal > 0 ? Math.round((revenue / grandTotal) * 100) : 0;
        
        const lowerCaseSeason = season.toLowerCase();
        const pctLabel = DOM[`valPct${season}`];
        const barFill = DOM[`bar${season}`];

        if (pctLabel && barFill) {
            pctLabel.textContent = `${percentage}% (${formatCurrency(revenue)})`;
            barFill.style.width = `${percentage}%`;
        }
    });
}

// 9. Table Render, Search and Filters
function filterAndRenderTable() {
    const query = DOM.searchInput.value.toLowerCase().trim();
    const seasonFilter = DOM.filterSeason.value;

    const filtered = sales.filter(sale => {
        // Search filter match
        const matchesSearch = 
            sale.seller.toLowerCase().includes(query) ||
            sale.tourCode.toLowerCase().includes(query) ||
            sale.tourName.toLowerCase().includes(query);
            
        // Season filter match
        const matchesSeason = (seasonFilter === 'All') || (sale.season === seasonFilter);

        return matchesSearch && matchesSeason;
    });

    renderTable(filtered);
}

function renderTable(dataList) {
    // Clear existing
    DOM.tbody.innerHTML = '';
    
    // Update Badge
    DOM.salesCountBadge.textContent = `${sales.length} ${sales.length === 1 ? 'registro' : 'registros'}`;
    
    // Toggle Empty State
    if (dataList.length === 0) {
        DOM.emptyState.style.display = 'flex';
        DOM.tableTotalsSummary.textContent = `Mostrando 0 de ${sales.length} registros`;
        return;
    } else {
        DOM.emptyState.style.display = 'none';
    }

    // Totals of displayed items
    let filteredRevenue = 0;
    let filteredPax = 0;

    dataList.forEach(sale => {
        filteredRevenue += sale.totalPrice;
        filteredPax += sale.paxCount;

        const row = document.createElement('tr');
        row.setAttribute('data-id', sale.id);
        
        // Define badge class
        let badgeClass = 'badge-alta';
        let seasonIcon = 'fa-sun';
        if (sale.season === 'Media') {
            badgeClass = 'badge-media';
            seasonIcon = 'fa-cloud-sun-rain';
        } else if (sale.season === 'Baja') {
            badgeClass = 'badge-baja';
            seasonIcon = 'fa-snowflake';
        }

        row.innerHTML = `
            <td><strong>${escapeHTML(sale.seller)}</strong></td>
            <td>
                <div class="tour-cell">
                    <span class="tour-name-text">${escapeHTML(sale.tourName)}</span>
                    <span class="tour-code-tag">${escapeHTML(sale.tourCode)}</span>
                </div>
            </td>
            <td>
                <span class="season-badge ${badgeClass}">
                    <i class="fa-solid ${seasonIcon}"></i> ${sale.season}
                </span>
            </td>
            <td class="text-right"><strong>${sale.paxCount}</strong></td>
            <td class="text-right">${formatCurrency(sale.unitPrice)}</td>
            <td class="text-right"><strong>${formatCurrency(sale.totalPrice)}</strong></td>
            <td class="text-center">
                <button class="btn-delete" title="Eliminar registro" onclick="deleteSale('${sale.id}')">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </td>
        `;

        DOM.tbody.appendChild(row);
    });

    // Update Totals Summary
    DOM.tableTotalsSummary.innerHTML = `Mostrando <strong>${dataList.length}</strong> de ${sales.length} registros &bull; Total Filtrado: <strong>${formatCurrency(filteredRevenue)}</strong> (${filteredPax} PAX)`;
}

// Global scope bindings for inline event triggers
window.deleteSale = function(id) {
    if (confirm('¿Estás seguro de que deseas eliminar este registro de venta?')) {
        const deletedIndex = sales.findIndex(s => s.id === id);
        if (deletedIndex !== -1) {
            const code = sales[deletedIndex].tourCode;
            sales.splice(deletedIndex, 1);
            saveSalesToStorage();
            updateUI();
            showToast(`Registro ${code} eliminado con éxito`, true);
        }
    }
};

// 10. Bulk Data Management (Export & Clear)
function exportToCSV() {
    if (sales.length === 0) {
        showToast('No hay registros de ventas para exportar', true);
        return;
    }

    // CSV Headers
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // Add BOM for Excel UTF-8 display
    csvContent += "Vendedor,Codigo Tour,Nombre Tour,Temporada,Cantidad PAX,Precio Unitario,Total Venta,Fecha\n";

    // Row mappings
    sales.forEach(sale => {
        const row = [
            `"${sale.seller.replace(/"/g, '""')}"`,
            `"${sale.tourCode.replace(/"/g, '""')}"`,
            `"${sale.tourName.replace(/"/g, '""')}"`,
            `"${sale.season}"`,
            sale.paxCount,
            sale.unitPrice,
            sale.totalPrice,
            `"${sale.date}"`
        ];
        csvContent += row.join(",") + "\n";
    });

    // Trigger Download link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ventas_tours_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Exportación CSV completada');
}

function clearAllData() {
    if (sales.length === 0) {
        showToast('No hay registros para limpiar.', true);
        return;
    }

    if (confirm('ADVERTENCIA: Esta acción eliminará permanentemente todos los registros guardados. ¿Deseas continuar?')) {
        sales = [];
        saveSalesToStorage();
        updateUI();
        showToast('Todos los registros fueron eliminados.', true);
    }
}

// 11. Helper Utilities
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2
    }).format(amount);
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

function showToast(message, isError = false) {
    DOM.toastMessage.textContent = message;
    
    if (isError) {
        DOM.toast.classList.add('error');
        DOM.toast.querySelector('.toast-icon').innerHTML = '<i class="fa-solid fa-circle-exclamation"></i>';
    } else {
        DOM.toast.classList.remove('error');
        DOM.toast.querySelector('.toast-icon').innerHTML = '<i class="fa-solid fa-check"></i>';
    }

    DOM.toast.classList.add('show');

    // Automatically remove after 3.5 seconds
    setTimeout(() => {
        DOM.toast.classList.remove('show');
    }, 3500);
}

// ==========================================================================
// 12. Minecraft Interactive Canvas Background Engine
// ==========================================================================
let mcCanvas, mcCtx;
let fgCanvas, fgCtx;
let mcBlocks = [];
let mcParticles = [];
let mcMobs = [];
let mcXpOrbs = [];
let mcClouds = [];
let mcStars = [];
let mcFloorY = 0;
const MC_GRID_SIZE = 60;
let mouseX = 0;
let mouseY = 0;

const MC_BLOCK_COLORS = {
    grass: { primary: '#5c8e32', accents: ['#4d7529', '#3d5c20', '#866043', '#5c402b'] },
    dirt: { primary: '#866043', accents: ['#735138', '#5c402b', '#483222', '#352418'] },
    stone: { primary: '#737373', accents: ['#666666', '#595959', '#4d4d4d', '#404040'] },
    diamond: { primary: '#737373', accents: ['#666666', '#4d4d4d', '#2ccdb1', '#1f917d'] }, // Cyan diamonds
    gold: { primary: '#737373', accents: ['#666666', '#4d4d4d', '#f1c40f', '#f39c12'] }, // Yellow gold
    coal: { primary: '#737373', accents: ['#666666', '#4d4d4d', '#2c3e50', '#1a252f'] }, // Black coal
    wood: { primary: '#a0522d', accents: ['#8b4513', '#72380f', '#cd853f', '#5c2d0c'] }
};

function initMinecraftCanvas() {
    mcCanvas = document.getElementById('minecraft-canvas');
    fgCanvas = document.getElementById('foreground-canvas');
    
    if (!mcCanvas || !fgCanvas) return;
    
    mcCtx = mcCanvas.getContext('2d');
    fgCtx = fgCanvas.getContext('2d');
    
    // Resize handler
    resizeMinecraftCanvas();
    window.addEventListener('resize', resizeMinecraftCanvas);
    
    // Setup mouse triggers
    window.addEventListener('mousedown', handleMinecraftClick);
    window.addEventListener('mousemove', handleMinecraftMouseMove);

    // Initial environment setup
    setupMinecraftEnvironment();

    // Start Game Loop
    requestAnimationFrame(minecraftGameLoop);
}

function resizeMinecraftCanvas() {
    mcCanvas.width = window.innerWidth;
    mcCanvas.height = window.innerHeight;
    
    fgCanvas.width = window.innerWidth;
    fgCanvas.height = window.innerHeight;
    
    // Grid floor Y position: aligned to grid at bottom
    mcFloorY = Math.floor((mcCanvas.height - 120) / MC_GRID_SIZE) * MC_GRID_SIZE;
    
    // Re-generate terrain if empty or layout changed
    generateMinecraftTerrain();
}

function setupMinecraftEnvironment() {
    // Generate floating clouds
    mcClouds = [];
    for (let i = 0; i < 5; i++) {
        mcClouds.push({
            x: Math.random() * mcCanvas.width,
            y: Math.random() * 200 + 50,
            speed: Math.random() * 0.15 + 0.05,
            width: Math.random() * 120 + 80,
            height: Math.random() * 30 + 20
        });
    }

    // Generate stars for night sky
    mcStars = [];
    for (let i = 0; i < 60; i++) {
        mcStars.push({
            x: Math.random() * 2000,
            y: Math.random() * 1000,
            size: Math.random() * 2 + 1,
            blinkSpeed: Math.random() * 0.05 + 0.01,
            alpha: Math.random()
        });
    }

    // Spawn initial animals and monsters (mobs)
    spawnMobs();
}

function generateMinecraftTerrain() {
    // Keep existing custom blocks that are NOT floor blocks
    const customBlocks = mcBlocks.filter(b => b.y < mcFloorY);
    mcBlocks = [...customBlocks];

    // Generate horizontal floor
    const cols = Math.ceil(mcCanvas.width / MC_GRID_SIZE) + 1;
    for (let col = 0; col < cols; col++) {
        const x = col * MC_GRID_SIZE;
        
        // Grass layer
        mcBlocks.push(createBlock('grass', x, mcFloorY));
        
        // Dirt layers below
        mcBlocks.push(createBlock('dirt', x, mcFloorY + MC_GRID_SIZE));
        mcBlocks.push(createBlock('dirt', x, mcFloorY + MC_GRID_SIZE * 2));
    }
}

function spawnMobs() {
    mcMobs = [];
    
    // Animals
    mcMobs.push(createMob('pig', mcCanvas.width * 0.2, mcFloorY - 32));
    mcMobs.push(createMob('sheep', mcCanvas.width * 0.4, mcFloorY - 36));
    mcMobs.push(createMob('chicken', mcCanvas.width * 0.55, mcFloorY - 26));

    // Monsters
    mcMobs.push(createMob('zombie', mcCanvas.width * 0.7, mcFloorY - 48));
    mcMobs.push(createMob('creeper', mcCanvas.width * 0.85, mcFloorY - 48));
    mcMobs.push(createMob('enderman', mcCanvas.width * 0.1, mcFloorY - 64));
}

function createMob(type, x, y) {
    const mob = {
        type,
        x,
        y,
        vx: 0,
        vy: 0,
        width: 32,
        height: 48,
        direction: Math.random() < 0.5 ? 1 : -1,
        isJumping: false,
        tintRedDuration: 0,
        animFrame: Math.random() * 100
    };

    // Specialize parameters per mob type
    if (type === 'pig') {
        mob.width = 48;
        mob.height = 32;
        mob.vx = mob.direction * 0.45;
    } else if (type === 'sheep') {
        mob.width = 48;
        mob.height = 36;
        mob.vx = mob.direction * 0.35;
    } else if (type === 'chicken') {
        mob.width = 26;
        mob.height = 26;
        mob.vx = mob.direction * 0.3;
    } else if (type === 'zombie') {
        mob.width = 28;
        mob.height = 48;
        mob.vx = mob.direction * 0.22;
    } else if (type === 'creeper') {
        mob.width = 24;
        mob.height = 48;
        mob.vx = mob.direction * 0.38;
        mob.isFuseActive = false;
        mob.fuseTimer = 0;
        mob.maxFuse = 45; // frames until explosion
    } else if (type === 'enderman') {
        mob.width = 18;
        mob.height = 64;
        mob.vx = mob.direction * 0.35;
        mob.teleportCooldown = 0;
    }

    return mob;
}

function createBlock(type, x, y) {
    // Generate a fixed visual pixel seed for each block so it renders identically
    const seed = [];
    for (let i = 0; i < 64; i++) {
        seed.push(Math.floor(Math.random() * 5));
    }
    return {
        type,
        x,
        y,
        cracks: 0,
        seed
    };
}

// 13. Canvas Physics & Mechanics Update
function handleMinecraftMouseMove(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Check if mouse is near Enderman to trigger teleport
    mcMobs.forEach(mob => {
        if (mob.type === 'enderman' && mob.teleportCooldown <= 0) {
            const centerX = mob.x + mob.width / 2;
            const centerY = mob.y + mob.height / 2;
            const dist = Math.hypot(mouseX - centerX, mouseY - centerY);
            
            if (dist < 40) {
                teleportEnderman(mob);
            }
        }
    });
}

function handleMinecraftClick(e) {
    const clickX = e.clientX;
    const clickY = e.clientY;
    
    // 1. Check if clicked a mob
    for (let i = 0; i < mcMobs.length; i++) {
        const mob = mcMobs[i];
        if (clickX >= mob.x && clickX <= mob.x + mob.width &&
            clickY >= mob.y && clickY <= mob.y + mob.height) {
            
            // Damage tint red
            mob.tintRedDuration = 20;

            if (mob.type === 'creeper') {
                // Trigger Creeper fuse
                mob.isFuseActive = true;
                mob.vx = 0; // stop moving
                spawnHitParticles(mob.x + mob.width/2, mob.y, '#e74c3c', 8);
            } else if (mob.type === 'enderman') {
                // Enderman teleports away immediately when clicked
                teleportEnderman(mob);
            } else {
                // Normal hit jump reaction
                mob.vy = -5.5;
                mob.isJumping = true;
                const particleColor = mob.type === 'zombie' ? '#2e7d32' : '#e74c3c';
                spawnHitParticles(mob.x + mob.width / 2, mob.y, particleColor, 8);
            }
            return;
        }
    }

    // 2. Check if clicked a block
    const gridX = Math.floor(clickX / MC_GRID_SIZE) * MC_GRID_SIZE;
    const gridY = Math.floor(clickY / MC_GRID_SIZE) * MC_GRID_SIZE;
    
    const blockIndex = mcBlocks.findIndex(b => b.x === gridX && b.y === gridY);
    
    if (blockIndex !== -1) {
        const block = mcBlocks[blockIndex];
        block.cracks++;
        
        // Spawn mining crumbs particles
        const particleColor = MC_BLOCK_COLORS[block.type].primary;
        spawnHitParticles(clickX, clickY, particleColor, 6);
        
        if (block.cracks >= 4) {
            // Destroy block
            mcBlocks.splice(blockIndex, 1);
            
            // Explosion particles
            spawnHitParticles(gridX + MC_GRID_SIZE/2, gridY + MC_GRID_SIZE/2, particleColor, 20);
            
            // Release 1-3 XP orbs!
            const count = Math.floor(Math.random() * 3) + 1;
            for(let j = 0; j < count; j++) {
                spawnXpOrb(gridX + MC_GRID_SIZE/2, gridY + MC_GRID_SIZE/2);
            }
        }
    } else {
        // Place a block if clicking the sky/background area above ground
        if (gridY < mcFloorY) {
            const types = ['grass', 'dirt', 'stone', 'diamond', 'gold', 'coal', 'wood'];
            const randomType = types[Math.floor(Math.random() * types.length)];
            mcBlocks.push(createBlock(randomType, gridX, gridY));
            
            // Spawn puff of white placing dust
            spawnHitParticles(gridX + MC_GRID_SIZE/2, gridY + MC_GRID_SIZE/2, '#ffffff', 8);
        }
    }
}

function teleportEnderman(enderman) {
    // Spawn purple particles at origin
    spawnHitParticles(enderman.x + enderman.width / 2, enderman.y + enderman.height / 2, '#9b59b6', 15);
    
    // Choose a random grid cell Y on screen width
    const cols = Math.floor(mcCanvas.width / MC_GRID_SIZE);
    const targetCol = Math.floor(Math.random() * (cols - 2)) + 1;
    const targetX = targetCol * MC_GRID_SIZE;
    
    // Find highest block at targetX column
    const blocksInCol = mcBlocks.filter(b => b.x === targetX);
    let targetY = mcFloorY;
    if (blocksInCol.length > 0) {
        const topBlockY = Math.min(...blocksInCol.map(b => b.y));
        targetY = topBlockY;
    }
    
    // Teleport Enderman
    enderman.x = targetX + (MC_GRID_SIZE - enderman.width) / 2;
    enderman.y = targetY - enderman.height;
    enderman.vy = 0;
    enderman.isJumping = false;
    enderman.teleportCooldown = 60; // cooldown of 1 second before next teleport
    
    // Spawn purple particles at destination
    spawnHitParticles(enderman.x + enderman.width / 2, enderman.y + enderman.height / 2, '#9b59b6', 15);
}

function triggerCreeperExplosion(creeper) {
    const cx = creeper.x + creeper.width / 2;
    const cy = creeper.y + creeper.height / 2;
    
    // 1. Particle shockwave
    spawnHitParticles(cx, cy, '#d5dbdb', 30); // smoke
    spawnHitParticles(cx, cy, '#e67e22', 20); // fire orange
    spawnHitParticles(cx, cy, '#52be80', 10); // creeper green crumbs
    
    // 2. Destroy surrounding blocks in a radius of 110px
    const radius = 110;
    for (let i = mcBlocks.length - 1; i >= 0; i--) {
        const b = mcBlocks[i];
        const bx = b.x + MC_GRID_SIZE / 2;
        const by = b.y + MC_GRID_SIZE / 2;
        const dist = Math.hypot(bx - cx, by - cy);
        
        if (dist <= radius) {
            // Destroy block, spawn crumbs
            spawnHitParticles(bx, by, MC_BLOCK_COLORS[b.type].primary, 5);
            mcBlocks.splice(i, 1);
        }
    }
    
    // 3. Drop 5-8 green XP orbs
    const count = Math.floor(Math.random() * 4) + 5;
    for (let j = 0; j < count; j++) {
        spawnXpOrb(cx, cy);
    }
    
    // 4. Remove Creeper
    const idx = mcMobs.indexOf(creeper);
    if (idx !== -1) {
        mcMobs.splice(idx, 1);
    }
    
    // Respawn a new Creeper somewhere else after 6 seconds
    setTimeout(() => {
        mcMobs.push(createMob('creeper', Math.random() * mcCanvas.width, mcFloorY - 48));
    }, 6000);
}

function spawnHitParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
        mcParticles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6 - 2.5,
            size: Math.random() * 4 + 3,
            color,
            life: 1.0,
            decay: Math.random() * 0.04 + 0.02
        });
    }
}

function spawnXpOrb(x, y) {
    mcXpOrbs.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 6,
        vy: -Math.random() * 4 - 3.5,
        size: Math.random() * 3 + 6, // Radius
        pulseAge: Math.random() * 100,
        state: 'bouncing',
        timer: 90, // Frames before attracted
        targetX: 0,
        targetY: 0
    });
}

function triggerXpOrbsExplosion() {
    // Find the submit button position
    const btnRect = DOM.btnSubmit.getBoundingClientRect();
    const startX = btnRect.left + btnRect.width / 2;
    const startY = btnRect.top + btnRect.height / 2;

    // Target the Revenue KPI Card
    const revRect = DOM.totalRevenue.getBoundingClientRect();
    const targetX = revRect.left + revRect.width / 2;
    const targetY = revRect.top + revRect.height / 2;

    // Spawn 18 green XP orbs
    const count = 18;
    for (let i = 0; i < count; i++) {
        setTimeout(() => {
            const orb = {
                x: startX,
                y: startY,
                vx: (Math.random() - 0.5) * 12,
                vy: -Math.random() * 8 - 5,
                size: Math.random() * 4 + 7,
                pulseAge: Math.random() * 100,
                state: 'bouncing',
                timer: 70, // Frames to bounce around before homing
                targetX,
                targetY
            };
            mcXpOrbs.push(orb);
        }, i * 35);
    }
}

// 14. platform Collision Engine for Mobs
function updateMobPlatformCollisions(mob) {
    // Apply gravity
    mob.vy += 0.25;
    
    // Apply vertical physics movement
    mob.y += mob.vy;
    
    const mobBottomY = mob.y + mob.height;
    
    // Lowest floor limit check
    if (mobBottomY >= mcFloorY) {
        mob.y = mcFloorY - mob.height;
        mob.vy = 0;
        mob.isJumping = false;
    } else {
        // Check collision with custom placed blocks
        let standingBlock = null;
        let highestBlockY = mcCanvas.height;
        
        mcBlocks.forEach(b => {
            // Check if block overlaps horizontally with mob width
            if (b.x < mob.x + mob.width - 2 && b.x + MC_GRID_SIZE > mob.x + 2) {
                // Check if Y is underneath mob's feet
                if (mobBottomY >= b.y && mob.y + mob.height - mob.vy <= b.y + 12) {
                    if (b.y < highestBlockY) {
                        highestBlockY = b.y;
                        standingBlock = b;
                    }
                }
            }
        });
        
        if (standingBlock) {
            mob.y = standingBlock.y - mob.height;
            mob.vy = 0;
            mob.isJumping = false;
        }
    }

    // Apply horizontal walking movement
    mob.x += mob.vx;
    
    // Check horizontal collisions with blocks (obstacles to jump over)
    let isBlocked = false;
    mcBlocks.forEach(b => {
        // If block sits at the same Y level as the mob's body
        if (b.y < mob.y + mob.height - 5 && b.y + MC_GRID_SIZE > mob.y + 5) {
            // If block is directly in path of the mob
            if (mob.vx > 0) {
                // Moving right, block is to the right
                if (mob.x + mob.width >= b.x && mob.x + mob.width - mob.vx <= b.x + 10) {
                    isBlocked = true;
                }
            } else if (mob.vx < 0) {
                // Moving left, block is to the left
                if (mob.x <= b.x + MC_GRID_SIZE && mob.x - mob.vx >= b.x + MC_GRID_SIZE - 10) {
                    isBlocked = true;
                }
            }
        }
    });

    if (isBlocked) {
        // Jump over block obstacle!
        if (!mob.isJumping) {
            mob.vy = -5.8;
            mob.isJumping = true;
        } else {
            // If already jumping and still blocked, turn around
            mob.vx = -mob.vx;
            mob.direction = -mob.direction;
        }
    }
}

// 15. Game Render Loop & Drawer Functions
function minecraftGameLoop() {
    updateMinecraftState();
    renderMinecraftGraphics();
    requestAnimationFrame(minecraftGameLoop);
}

function updateMinecraftState() {
    // 1. Update Clouds
    mcClouds.forEach(cloud => {
        cloud.x += cloud.speed;
        if (cloud.x > mcCanvas.width) {
            cloud.x = -cloud.width;
            cloud.y = Math.random() * 200 + 50;
        }
    });

    // 2. Update Stars blinking
    const isDark = document.body.classList.contains('dark-theme');
    if (isDark) {
        mcStars.forEach(star => {
            star.alpha += star.blinkSpeed;
            if (star.alpha > 1 || star.alpha < 0.2) {
                star.blinkSpeed = -star.blinkSpeed;
            }
        });
    }

    // 3. Update Debris Particles
    for (let i = mcParticles.length - 1; i >= 0; i--) {
        const p = mcParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15; // Gravity
        p.life -= p.decay;
        
        if (p.life <= 0) {
            mcParticles.splice(i, 1);
        }
    }

    // 4. Update Animals & Monsters (Mobs)
    mcMobs.forEach(mob => {
        // Update teleport cooldown for Enderman
        if (mob.type === 'enderman' && mob.teleportCooldown > 0) {
            mob.teleportCooldown--;
        }

        // Handle Creeper explosive fuse
        if (mob.type === 'creeper' && mob.isFuseActive) {
            mob.fuseTimer++;
            if (mob.fuseTimer >= mob.maxFuse) {
                triggerCreeperExplosion(mob);
                return; // exit early
            }
        }

        // Apply platform gravity, collisions, and walking
        updateMobPlatformCollisions(mob);
        
        // Boundaries checks
        if (mob.x < 10) {
            mob.x = 10;
            mob.vx = Math.abs(mob.vx);
            mob.direction = 1;
        } else if (mob.x > mcCanvas.width - mob.width - 10) {
            mob.x = mcCanvas.width - mob.width - 10;
            mob.vx = -Math.abs(mob.vx);
            mob.direction = -1;
        }

        // Leg wiggling animation frame
        mob.animFrame += 0.08;

        // Damage color timer
        if (mob.tintRedDuration > 0) {
            mob.tintRedDuration--;
        }
    });

    // 5. Update XP Orbs Physics
    for (let i = mcXpOrbs.length - 1; i >= 0; i--) {
        const orb = mcXpOrbs[i];
        orb.pulseAge += 0.3;

        if (orb.state === 'bouncing') {
            orb.x += orb.vx;
            orb.y += orb.vy;
            orb.vy += 0.2; // gravity
            orb.vx *= 0.98; // air friction
            
            // Bounce on terrain blocks
            let standingBlockY = mcFloorY;
            mcBlocks.forEach(b => {
                if (orb.x >= b.x && orb.x <= b.x + MC_GRID_SIZE) {
                    if (orb.y + orb.size >= b.y && orb.y - orb.vy <= b.y + 10) {
                        if (b.y < standingBlockY) standingBlockY = b.y;
                    }
                }
            });

            if (orb.y > standingBlockY - orb.size) {
                orb.y = standingBlockY - orb.size;
                orb.vy = -orb.vy * 0.5; // bounce bounce
                orb.vx *= 0.8;
            }

            // Screen boundaries bounce
            if (orb.x < orb.size || orb.x > mcCanvas.width - orb.size) {
                orb.vx = -orb.vx * 0.6;
            }

            // Count down to start homing
            orb.timer--;
            if (orb.timer <= 0) {
                orb.state = 'attracted';
            }
        } else {
            // Homing to Revenue Metric Card
            // Recalculate target constantly in case of page scroll
            const revRect = DOM.totalRevenue.getBoundingClientRect();
            orb.targetX = revRect.left + revRect.width / 2;
            orb.targetY = revRect.top + revRect.height / 2;

            const dx = orb.targetX - orb.x;
            const dy = orb.targetY - orb.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 15) {
                // Orb absorbed! Flash metric
                mcXpOrbs.splice(i, 1);
                
                // Triggers visual feedback
                const parentCard = DOM.totalRevenue.closest('.kpi-card');
                if (parentCard) {
                    parentCard.style.boxShadow = '0 0 35px hsl(142, 70%, 45%)';
                    parentCard.style.borderColor = 'hsl(142, 70%, 45%)';
                    setTimeout(() => {
                        parentCard.style.boxShadow = '';
                        parentCard.style.borderColor = '';
                    }, 250);
                }
            } else {
                // Magnetic acceleration towards KPI
                const speed = 11;
                orb.x += (dx / distance) * speed;
                orb.y += (dy / distance) * speed;
            }
        }
    }
}

function renderMinecraftGraphics() {
    // --------------------------------------------------
    // RENDER BACKGROUND CANVAS (Behind panels)
    // --------------------------------------------------
    mcCtx.clearRect(0, 0, mcCanvas.width, mcCanvas.height);
    
    const isDark = document.body.classList.contains('dark-theme');
    
    // 1. Sky Color gradient
    const skyGrad = mcCtx.createLinearGradient(0, 0, 0, mcCanvas.height);
    if (isDark) {
        skyGrad.addColorStop(0, '#0a0d16');
        skyGrad.addColorStop(1, '#1b2238');
    } else {
        skyGrad.addColorStop(0, '#75bbfd');
        skyGrad.addColorStop(1, '#a6d8fc');
    }
    mcCtx.fillStyle = skyGrad;
    mcCtx.fillRect(0, 0, mcCanvas.width, mcCanvas.height);

    // 2. Draw Stars (Dark Theme Only)
    if (isDark) {
        mcCtx.fillStyle = '#ffffff';
        mcStars.forEach(star => {
            mcCtx.globalAlpha = star.alpha;
            mcCtx.fillRect(star.x, star.y, star.size, star.size); // pixel stars
        });
        mcCtx.globalAlpha = 1.0;
    }

    // 3. Draw Celestial Body
    mcCtx.fillStyle = isDark ? '#f6f6f6' : '#f1c40f';
    const celSize = 45;
    const celX = mcCanvas.width * 0.15;
    const celY = 60;
    mcCtx.fillRect(celX, celY, celSize, celSize); // Pixel Sun/Moon
    
    // Faint celestial outer glow
    mcCtx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(241, 196, 15, 0.1)';
    mcCtx.fillRect(celX - 10, celY - 10, celSize + 20, celSize + 20);

    // 4. Draw Clouds
    mcCtx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.75)';
    mcClouds.forEach(cloud => {
        mcCtx.fillRect(cloud.x, cloud.y, cloud.width, cloud.height);
        mcCtx.fillRect(cloud.x + 10, cloud.y - 6, cloud.width - 20, 6);
    });

    // 5. Draw Blocks
    mcBlocks.forEach(block => {
        renderMinecraftBlock(block);
    });

    // 6. Draw Animals & Monsters (Mobs)
    mcMobs.forEach(mob => {
        renderMinecraftMob(mob);
    });

    // --------------------------------------------------
    // RENDER FOREGROUND CANVAS (In front of panels)
    // --------------------------------------------------
    fgCtx.clearRect(0, 0, fgCanvas.width, fgCanvas.height);

    // 7. Draw Debris Particles in foreground
    mcParticles.forEach(p => {
        fgCtx.fillStyle = p.color;
        fgCtx.globalAlpha = p.life;
        fgCtx.fillRect(p.x, p.y, p.size, p.size);
    });
    fgCtx.globalAlpha = 1.0;

    // 8. Draw XP Orbs in foreground (glowing over texts)
    mcXpOrbs.forEach(orb => {
        fgCtx.save();
        
        // Alternating green / yellow Minecraft colors
        const colorSeed = Math.floor(orb.pulseAge) % 2;
        const colorPrimary = colorSeed === 0 ? '#55ff55' : '#ffff55';
        const colorInner = colorSeed === 0 ? '#00aa00' : '#ffaa00';
        
        const radius = orb.size + Math.sin(orb.pulseAge) * 1.5;
        
        // Glow effect
        fgCtx.shadowBlur = 12;
        fgCtx.shadowColor = colorPrimary;
        
        // Outer layer
        fgCtx.fillStyle = colorPrimary;
        fgCtx.beginPath();
        fgCtx.arc(orb.x, orb.y, radius, 0, Math.PI * 2);
        fgCtx.fill();
        
        // Inner core
        fgCtx.shadowBlur = 0;
        fgCtx.fillStyle = colorInner;
        fgCtx.beginPath();
        fgCtx.arc(orb.x, orb.y, radius * 0.6, 0, Math.PI * 2);
        fgCtx.fill();

        // White nucleus center
        fgCtx.fillStyle = '#ffffff';
        fgCtx.beginPath();
        fgCtx.arc(orb.x - radius * 0.15, orb.y - radius * 0.15, radius * 0.25, 0, Math.PI * 2);
        fgCtx.fill();
        
        fgCtx.restore();
    });
}

function renderMinecraftBlock(block) {
    const size = MC_GRID_SIZE;
    const colors = MC_BLOCK_COLORS[block.type];
    
    // Draw base color
    mcCtx.fillStyle = colors.primary;
    mcCtx.fillRect(block.x, block.y, size, size);

    // Draw pseudo-pixel detail grid
    const pixelSize = size / 8;
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const seedVal = block.seed[row * 8 + col];
            const pxX = block.x + col * pixelSize;
            const pxY = block.y + row * pixelSize;
            
            if (block.type === 'grass') {
                if (row < 2 || (row === 2 && seedVal > 2)) {
                    mcCtx.fillStyle = seedVal > 2 ? colors.accents[0] : colors.accents[1];
                    mcCtx.fillRect(pxX, pxY, pixelSize, pixelSize);
                } else if (seedVal === 4) {
                    mcCtx.fillStyle = colors.accents[4];
                    mcCtx.fillRect(pxX, pxY, pixelSize, pixelSize);
                }
            } else if (block.type === 'dirt') {
                if (seedVal > 3) {
                    mcCtx.fillStyle = colors.accents[seedVal - 2];
                    mcCtx.fillRect(pxX, pxY, pixelSize, pixelSize);
                }
            } else if (block.type === 'stone') {
                if (seedVal > 2) {
                    mcCtx.fillStyle = colors.accents[seedVal - 2];
                    mcCtx.fillRect(pxX, pxY, pixelSize, pixelSize);
                }
            } else if (['diamond', 'gold', 'coal'].includes(block.type)) {
                if ((row === 2 && col === 2) || (row === 3 && col === 3) || 
                    (row === 5 && col === 1) || (row === 4 && col === 5) || 
                    (row === 6 && col === 6)) {
                    mcCtx.fillStyle = colors.accents[2];
                    mcCtx.fillRect(pxX, pxY, pixelSize, pixelSize);
                } else if ((row === 3 && col === 2) || (row === 5 && col === 6)) {
                    mcCtx.fillStyle = colors.accents[3];
                    mcCtx.fillRect(pxX, pxY, pixelSize, pixelSize);
                } else if (seedVal > 3) {
                    mcCtx.fillStyle = colors.accents[0];
                    mcCtx.fillRect(pxX, pxY, pixelSize, pixelSize);
                }
            } else if (block.type === 'wood') {
                if (col === 0 || col === 7 || row === 0 || row === 7) {
                    mcCtx.fillStyle = colors.accents[0];
                    mcCtx.fillRect(pxX, pxY, pixelSize, pixelSize);
                } else if (seedVal > 2) {
                    mcCtx.fillStyle = colors.accents[seedVal - 2];
                    mcCtx.fillRect(pxX, pxY, pixelSize, pixelSize);
                }
            }
        }
    }

    // Grid border
    mcCtx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
    mcCtx.lineWidth = 1;
    mcCtx.strokeRect(block.x, block.y, size, size);

    // Cracks
    if (block.cracks > 0) {
        mcCtx.strokeStyle = '#000000';
        mcCtx.lineWidth = 2.5;
        mcCtx.beginPath();
        
        if (block.cracks >= 1) {
            mcCtx.moveTo(block.x + 5, block.y + 5);
            mcCtx.lineTo(block.x + size - 5, block.y + size - 5);
        }
        if (block.cracks >= 2) {
            mcCtx.moveTo(block.x + size - 5, block.y + 5);
            mcCtx.lineTo(block.x + 5, block.y + size - 5);
        }
        if (block.cracks >= 3) {
            mcCtx.moveTo(block.x + size / 2, block.y + 3);
            mcCtx.lineTo(block.x + size / 2, block.y + size - 3);
            mcCtx.moveTo(block.x + 3, block.y + size / 2);
            mcCtx.lineTo(block.x + size - 3, block.y + size / 2);
        }
        if (block.cracks >= 4) {
            mcCtx.strokeRect(block.x + 15, block.y + 15, size - 30, size - 30);
        }
        mcCtx.stroke();
    }
}

function renderMinecraftMob(mob) {
    mcCtx.save();
    
    // Draw scale expansion for Creeper fuse
    let w = mob.width;
    let h = mob.height;
    
    if (mob.type === 'creeper' && mob.isFuseActive) {
        const pulse = 1.0 + (mob.fuseTimer / mob.maxFuse) * 0.25;
        mcCtx.translate(mob.x + mob.width/2, mob.y + mob.height);
        mcCtx.scale(mob.direction * pulse, pulse);
        mcCtx.translate(-mob.width/2, -mob.height);
    } else {
        if (mob.direction === -1) {
            mcCtx.translate(mob.x + mob.width, mob.y);
            mcCtx.scale(-1, 1);
        } else {
            mcCtx.translate(mob.x, mob.y);
        }
    }

    // Walking wiggles
    const wiggle = Math.sin(mob.animFrame * 2.5) * 4;

    if (mob.type === 'pig') {
        mcCtx.fillStyle = '#ff9ebb'; 
        mcCtx.fillRect(10, 8, 30, 20); // body
        mcCtx.fillStyle = '#ff85a8'; 
        mcCtx.fillRect(32, 2, 14, 14); // head
        mcCtx.fillStyle = '#ff5e8c'; 
        mcCtx.fillRect(42, 8, 5, 5); // snout
        
        mcCtx.fillStyle = '#ffffff';
        mcCtx.fillRect(38, 4, 3, 3);
        mcCtx.fillStyle = '#000000';
        mcCtx.fillRect(39, 4, 2, 3);

        mcCtx.fillStyle = '#ee7ea0'; // legs
        mcCtx.fillRect(12, 28, 4, 4);
        mcCtx.fillRect(18, 28, 4, 4);
        mcCtx.fillRect(28, 28, 4, 4);
        mcCtx.fillRect(34, 28, 4, 4);
    } 
    else if (mob.type === 'sheep') {
        mcCtx.fillStyle = '#f8dfc2'; 
        mcCtx.fillRect(30, 8, 10, 10); // face
        mcCtx.fillRect(8, 26, 3, 10);  
        mcCtx.fillRect(14, 26, 3, 10); 
        mcCtx.fillRect(22, 26, 3, 10); 
        mcCtx.fillRect(28, 26, 3, 10); 

        mcCtx.fillStyle = '#ffffff'; // body wool
        mcCtx.fillRect(4, 2, 30, 24); 
        mcCtx.fillRect(28, 0, 10, 8);  
        mcCtx.fillStyle = '#000000';
        mcCtx.fillRect(34, 10, 2, 2);
    } 
    else if (mob.type === 'chicken') {
        mcCtx.fillStyle = '#ffffff';
        mcCtx.fillRect(2, 8, 16, 12);  // body
        mcCtx.fillRect(10, 0, 8, 10);   // neck
        
        mcCtx.fillStyle = '#f39c12'; 
        mcCtx.fillRect(16, 2, 5, 3);   
        mcCtx.fillRect(6, 20, 2, 6);   
        mcCtx.fillRect(10, 20, 2, 6);  

        mcCtx.fillStyle = '#e74c3c'; 
        mcCtx.fillRect(12, 10, 3, 3);   
        mcCtx.fillRect(12, -3, 3, 3);   
        mcCtx.fillStyle = '#000000';
        mcCtx.fillRect(14, 2, 2, 2);
    }
    else if (mob.type === 'zombie') {
        // Blue shirt, green skin
        mcCtx.fillStyle = '#1b4f72'; // pants
        mcCtx.fillRect(6, 26, 16, 22);
        
        mcCtx.fillStyle = '#3498db'; // shirt
        mcCtx.fillRect(4, 10, 20, 16);
        
        mcCtx.fillStyle = '#27ae60'; // head
        mcCtx.fillRect(8, 0, 12, 10);
        
        // zombie arms reaching forward (right side)
        mcCtx.fillRect(22, 12, 12, 4);
        mcCtx.fillRect(22, 17, 12, 4);

        // Eyes
        mcCtx.fillStyle = '#000000';
        mcCtx.fillRect(16, 3, 2, 2);
    }
    else if (mob.type === 'creeper') {
        // Green tall body
        mcCtx.fillStyle = '#27ae60'; // main body
        mcCtx.fillRect(4, 12, 16, 24);
        
        mcCtx.fillStyle = '#1e8449'; // head
        mcCtx.fillRect(2, 0, 20, 12);
        
        mcCtx.fillStyle = '#196f3d'; // feet
        mcCtx.fillRect(1, 36, 10, 12);
        mcCtx.fillRect(13, 36, 10, 12);

        // Creeper Face details (black)
        mcCtx.fillStyle = '#17202a';
        mcCtx.fillRect(5, 3, 4, 3); // eye left
        mcCtx.fillRect(15, 3, 4, 3); // eye right
        mcCtx.fillRect(9, 6, 6, 4); // snout/mouth center
        mcCtx.fillRect(7, 8, 2, 4); // mouth edge left
        mcCtx.fillRect(15, 8, 2, 4); // mouth edge right
    }
    else if (mob.type === 'enderman') {
        // Tall black figure
        mcCtx.fillStyle = '#1c2833'; // base dark purple/black
        mcCtx.fillRect(5, 12, 8, 28); // slim body
        mcCtx.fillRect(4, 0, 10, 12); // head

        // Slim long limbs
        mcCtx.fillRect(1, 12, 3, 52); // arm left
        mcCtx.fillRect(14, 12, 3, 52); // arm right
        mcCtx.fillRect(5, 40, 3, 24); // leg left
        mcCtx.fillRect(10, 40, 3, 24); // leg right

        // Purple glowing eyes
        mcCtx.fillStyle = '#d35400'; // orange fallback? No, let's use purple!
        mcCtx.fillStyle = '#d7bde2'; // bright lavender
        mcCtx.fillRect(5, 5, 2, 1.5);
        mcCtx.fillRect(11, 5, 2, 1.5);
    }

    // Damage overlay red tint if hit
    if (mob.tintRedDuration > 0) {
        mcCtx.fillStyle = 'rgba(255, 0, 0, 0.45)';
        mcCtx.globalCompositeOperation = 'source-atop';
        mcCtx.fillRect(-10, -10, mob.width + 20, mob.height + 20);
    }

    // If Creeper is about to explode, flash white/red
    if (mob.type === 'creeper' && mob.isFuseActive) {
        const flashSeed = Math.floor(mob.fuseTimer / 4) % 2;
        if (flashSeed === 0) {
            mcCtx.fillStyle = 'rgba(255, 255, 255, 0.65)';
            mcCtx.globalCompositeOperation = 'source-atop';
            mcCtx.fillRect(-5, -5, mob.width + 10, mob.height + 10);
        }
    }

    mcCtx.restore();
}



/* ==========================================================================
   IceTrack JS Controller - Fluent Design UI Logic & API Layer
   ========================================================================== */

// --- Application State ---
let state = {
    collections: [],
    storageMode: 'server', // 'server' | 'local'
    activeTab: 'dashboard',
    activeCollectionId: null,
    viewMode: 'grid', // 'grid' | 'table'
    bindersSort: 'newest', // 'newest' | 'oldest'
    filters: {
        search: '',
        status: 'all', // 'all' | 'collected' | 'needed'
        category: 'all' // 'all' | 'Base' | 'Young Guns' | 'Insert' | 'Autograph' | 'Jersey/Patch' | 'Other'
    }
};

// --- DOM Cache ---
const DOM = {
    // Navigation & Tabs
    navButtons: document.querySelectorAll('.nav-btn'),
    tabContents: document.querySelectorAll('.tab-content'),
    viewTitle: document.getElementById('view-title'),
    systemTime: document.getElementById('system-time'),

    // Dashboard Widgets
    globalPercent: document.getElementById('global-percent'),
    globalProgressCircle: document.getElementById('global-progress-circle'),
    statCollected: document.getElementById('stat-collected'),
    statNeeded: document.getElementById('stat-needed'),
    statTotal: document.getElementById('stat-total'),
    dashboardBindersPreview: document.getElementById('dashboard-binders-preview'),
    viewAllBindersLink: document.getElementById('view-all-binders-link'),

    // Quick Actions
    quickCreateBtn: document.getElementById('quick-create-btn'),
    quickViewBtn: document.getElementById('quick-view-btn'),
    quickBackupBtn: document.getElementById('quick-backup-btn'),
    dashboardEmptyCreateBtn: document.getElementById('dashboard-empty-create-btn'),

    // Binders View
    bindersGridContainer: document.getElementById('binders-grid-container'),
    bindersSearch: document.getElementById('binders-search'),
    bindersSort: document.getElementById('binders-sort'),
    newCollectionBtn: document.getElementById('new-collection-btn'),

    // Collection Detail View
    detailBackBtn: document.getElementById('detail-back-btn'),
    detailTitle: document.getElementById('detail-title'),
    detailYear: document.getElementById('detail-year'),
    detailEditBtn: document.getElementById('detail-edit-btn'),
    detailDeleteBtn: document.getElementById('detail-delete-btn'),
    detailProgressText: document.getElementById('detail-progress-text'),
    detailProgressPercent: document.getElementById('detail-progress-percent'),
    detailProgressBar: document.getElementById('detail-progress-bar'),
    cardsSearch: document.getElementById('cards-search'),
    filterStatus: document.getElementById('filter-status'),
    filterCategory: document.getElementById('filter-category'),
    viewGridBtn: document.getElementById('view-grid-btn'),
    viewTableBtn: document.getElementById('view-table-btn'),
    addCardBtn: document.getElementById('add-card-btn'),
    cardsDisplayContainer: document.getElementById('cards-display-container'),

    // Collection Modal
    collectionModal: document.getElementById('collection-modal'),
    collectionForm: document.getElementById('collection-form'),
    modalCollectionTitle: document.getElementById('modal-collection-title'),
    modalCollectionId: document.getElementById('modal-collection-id'),
    collectionNameInput: document.getElementById('collection-name'),
    collectionYearInput: document.getElementById('collection-year'),
    newSetHelpers: document.getElementById('new-set-helpers'),
    setupRangeFields: document.getElementById('setup-range-fields'),
    setupBulkFields: document.getElementById('setup-bulk-fields'),
    setupRangeStart: document.getElementById('setup-range-start'),
    setupRangeEnd: document.getElementById('setup-range-end'),
    setupBulkText: document.getElementById('setup-bulk-text'),
    cancelCollectionModal: document.getElementById('cancel-collection-modal'),
    closeCollectionModal: document.getElementById('close-collection-modal'),
    saveCollectionBtn: document.getElementById('save-collection-btn'),

    // Card Modal
    cardModal: document.getElementById('card-modal'),
    cardForm: document.getElementById('card-form'),
    modalCardTitle: document.getElementById('modal-card-title'),
    modalCardId: document.getElementById('modal-card-id'),
    cardNumberInput: document.getElementById('card-number'),
    cardCategoryInput: document.getElementById('card-category'),
    cardNameInput: document.getElementById('card-name'),
    cardTeamInput: document.getElementById('card-team'),
    cancelCardModal: document.getElementById('cancel-card-modal'),
    closeCardModal: document.getElementById('close-card-modal'),

    // Delete Modal
    deleteModal: document.getElementById('delete-modal'),
    deleteCollectionName: document.getElementById('delete-collection-name'),
    confirmDeleteBtn: document.getElementById('confirm-delete-btn'),
    cancelDeleteModal: document.getElementById('cancel-delete-modal'),
    closeDeleteModal: document.getElementById('close-delete-modal'),

    // Settings
    exportBackupBtn: document.getElementById('export-backup-btn'),
    triggerImportBtn: document.getElementById('trigger-import-btn'),
    importFileInput: document.getElementById('import-file-input'),

    // Toasts
    toastContainer: document.getElementById('toast-container'),

    // UD Wizard Modal
    udWizardBtn: document.getElementById('ud-wizard-btn'),
    udWizardModal: document.getElementById('ud-wizard-modal'),
    udWizardForm: document.getElementById('ud-wizard-form'),
    closeUdWizardModal: document.getElementById('close-ud-wizard-modal'),
    cancelUdWizardModal: document.getElementById('cancel-ud-wizard-modal'),
    udStartYear: document.getElementById('ud-start-year'),
    udEndYear: document.getElementById('ud-end-year')
};

// --- Initialization & Setup ---
document.addEventListener('DOMContentLoaded', async () => {
    updateSystemTime();
    setInterval(updateSystemTime, 60000); // Update clock every minute

    // Initial Data Fetch
    await fetchCollections();

    // Register Main Navigation Tab Listeners
    DOM.navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            switchTab(tabName);
        });
    });

    // Binders Search Listener
    DOM.bindersSearch.addEventListener('input', (e) => {
        renderBinders(e.target.value);
    });

    // Binders Sort Listener
    DOM.bindersSort.addEventListener('change', (e) => {
        state.bindersSort = e.target.value;
        renderBinders(DOM.bindersSearch.value);
    });

    // Cards Detail Filters Listeners
    DOM.cardsSearch.addEventListener('input', (e) => {
        state.filters.search = e.target.value;
        renderCardsList();
    });
    DOM.filterStatus.addEventListener('change', (e) => {
        state.filters.status = e.target.value;
        renderCardsList();
    });
    DOM.filterCategory.addEventListener('change', (e) => {
        state.filters.category = e.target.value;
        renderCardsList();
    });

    // View Toggles
    DOM.viewGridBtn.addEventListener('click', () => {
        DOM.viewGridBtn.classList.add('active');
        DOM.viewTableBtn.classList.remove('active');
        state.viewMode = 'grid';
        renderCardsList();
    });
    DOM.viewTableBtn.addEventListener('click', () => {
        DOM.viewTableBtn.classList.add('active');
        DOM.viewGridBtn.classList.remove('active');
        state.viewMode = 'table';
        renderCardsList();
    });

    // Quick Action button hookups
    DOM.quickCreateBtn.addEventListener('click', () => openCollectionModal());
    DOM.dashboardEmptyCreateBtn.addEventListener('click', () => openCollectionModal());
    DOM.newCollectionBtn.addEventListener('click', () => openCollectionModal());
    DOM.quickViewBtn.addEventListener('click', () => switchTab('collections'));
    DOM.viewAllBindersLink.addEventListener('click', () => switchTab('collections'));
    DOM.quickBackupBtn.addEventListener('click', exportCollections);

    // Detail Action buttons hookups
    DOM.detailBackBtn.addEventListener('click', () => switchTab('collections'));
    DOM.detailEditBtn.addEventListener('click', () => {
        const activeSet = state.collections.find(c => c.id === state.activeCollectionId);
        if (activeSet) openCollectionModal(activeSet);
    });
    DOM.detailDeleteBtn.addEventListener('click', () => {
        const activeSet = state.collections.find(c => c.id === state.activeCollectionId);
        if (activeSet) openDeleteModal(activeSet);
    });
    DOM.addCardBtn.addEventListener('click', () => openCardModal());

    // Setup Method Radios for Wizard
    document.querySelectorAll('input[name="setup-method"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const val = e.target.value;
            DOM.setupRangeFields.classList.toggle('hidden', val !== 'range');
            DOM.setupBulkFields.classList.toggle('hidden', val !== 'bulk');
        });
    });

    // Modal Close Triggers
    // Binder Modal
    DOM.closeCollectionModal.addEventListener('click', () => closeCollectionModal());
    DOM.cancelCollectionModal.addEventListener('click', () => closeCollectionModal());
    DOM.collectionForm.addEventListener('submit', handleCollectionSubmit);

    // Card Modal
    DOM.closeCardModal.addEventListener('click', () => closeCardModal());
    DOM.cancelCardModal.addEventListener('click', () => closeCardModal());
    DOM.cardForm.addEventListener('submit', handleCardSubmit);

    // Delete Modal
    DOM.closeDeleteModal.addEventListener('click', () => closeDeleteModal());
    DOM.cancelDeleteModal.addEventListener('click', () => closeDeleteModal());
    DOM.confirmDeleteBtn.addEventListener('click', handleCollectionDelete);

    // Settings / Backup Hooks
    DOM.exportBackupBtn.addEventListener('click', exportCollections);
    DOM.triggerImportBtn.addEventListener('click', () => DOM.importFileInput.click());
    DOM.importFileInput.addEventListener('change', handleImportFileSelect);

    // UD Wizard hooks
    if (DOM.udWizardBtn) {
        DOM.udWizardBtn.addEventListener('click', openUdWizardModal);
    }
    if (DOM.closeUdWizardModal) {
        DOM.closeUdWizardModal.addEventListener('click', closeUdWizardModal);
    }
    if (DOM.cancelUdWizardModal) {
        DOM.cancelUdWizardModal.addEventListener('click', closeUdWizardModal);
    }
    if (DOM.udWizardForm) {
        DOM.udWizardForm.addEventListener('submit', handleUdWizardSubmit);
    }

    // Initialize Lucide Icons
    lucide.createIcons();
});

// --- Navigation & Header Operations ---
function switchTab(tabId) {
    state.activeTab = tabId;

    // Manage Active Nav Button States
    DOM.navButtons.forEach(btn => {
        const matches = btn.getAttribute('data-tab') === tabId;
        btn.classList.toggle('active', matches);
    });

    // Manage Active Section Content Visibility
    DOM.tabContents.forEach(section => {
        const sectId = section.getAttribute('id');
        if (sectId === `tab-${tabId}`) {
            section.classList.add('active');
        } else {
            section.classList.remove('active');
        }
    });

    // Title customization
    let title = "Dashboard";
    if (tabId === 'collections') title = "My Sets";
    if (tabId === 'settings') title = "Settings & Backups";
    if (tabId === 'collection-detail') {
        const activeCol = state.collections.find(c => c.id === state.activeCollectionId);
        title = activeCol ? activeCol.name : "Set Details";
    }
    DOM.viewTitle.textContent = title;

    // Trigger sub-view updates
    if (tabId === 'dashboard') {
        renderDashboard();
    } else if (tabId === 'collections') {
        renderBinders();
    } else if (tabId === 'collection-detail') {
        resetFilters();
        renderCollectionDetails();
    }
}

function updateSystemTime() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // standard hour "0" is "12"
    DOM.systemTime.textContent = `${hours}:${minutes} ${ampm}`;
}

function resetFilters() {
    state.filters.search = '';
    state.filters.status = 'all';
    state.filters.category = 'all';

    DOM.cardsSearch.value = '';
    DOM.filterStatus.value = 'all';
    DOM.filterCategory.value = 'all';
}

// --- API Transactions ---
async function fetchCollections() {
    try {
        const response = await fetch('/api/collections');
        if (!response.ok) throw new Error("Could not load local collections.");
        const data = await response.json();
        state.collections = data.collections || [];
        state.storageMode = 'server';
    } catch (error) {
        console.warn("Could not reach local Flask backend. Falling back to local offline storage.", error);
        state.storageMode = 'local';
        
        // Load from localStorage
        const localDataStr = localStorage.getItem('icetrack_collections');
        if (localDataStr) {
            try {
                const localData = JSON.parse(localDataStr);
                state.collections = localData.collections || [];
            } catch (parseErr) {
                console.error("Failed to parse local storage data:", parseErr);
                state.collections = [];
                showToast("Error loading local data. Start creating a new set!", 'warning');
            }
        } else {
            state.collections = [];
            showToast("Offline mode: Database initialized in browser storage.", 'info');
        }
    }
    
    updateStorageModeUI();
    renderDashboard();
}

async function apiSaveCollections() {
    if (state.storageMode === 'local') {
        try {
            localStorage.setItem('icetrack_collections', JSON.stringify({ collections: state.collections }));
            return true;
        } catch (error) {
            console.error("Failed to save to localStorage:", error);
            showToast("Failed to save changes to browser storage.", 'danger');
            return false;
        }
    }

    try {
        const response = await fetch('/api/collections', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ collections: state.collections })
        });
        if (!response.ok) throw new Error("Failed to save changes database file.");
        const res = await response.json();
        return res.status === 'success';
    } catch (error) {
        showToast("Server connection error. Failed to save changes.", 'danger');
        return false;
    }
}

function updateStorageModeUI() {
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');
    const headerBadge = document.getElementById('header-status-badge');

    if (state.storageMode === 'local') {
        if (statusDot) {
            statusDot.className = 'dot';
            statusDot.style.backgroundColor = '#3fa9ff';
            statusDot.style.boxShadow = '0 0 8px #3fa9ff';
        }
        if (statusText) {
            statusText.textContent = 'Local Database (Offline)';
        }
        if (headerBadge) {
            headerBadge.className = 'status-badge offline';
            headerBadge.innerHTML = '<i data-lucide="database"></i> <span>Local Storage</span>';
        }
    } else {
        if (statusDot) {
            statusDot.className = 'dot connected';
            statusDot.style.backgroundColor = '';
            statusDot.style.boxShadow = '';
        }
        if (statusText) {
            statusText.textContent = 'Cloud Database (Sync)';
        }
        if (headerBadge) {
            headerBadge.className = 'status-badge';
            headerBadge.innerHTML = '<i data-lucide="cloud"></i> <span>Online</span>';
        }
    }
    lucide.createIcons();
}

// --- View Renderers ---

// 1. Dashboard View
function renderDashboard() {
    // Compute total stats
    let totalCards = 0;
    let collectedCards = 0;
    
    state.collections.forEach(col => {
        totalCards += col.cards.length;
        collectedCards += col.cards.filter(c => c.status === 'collected').length;
    });

    const neededCards = totalCards - collectedCards;
    const progressPercent = totalCards > 0 ? Math.round((collectedCards / totalCards) * 100) : 0;

    // Update Counters
    DOM.statTotal.textContent = totalCards;
    DOM.statCollected.textContent = collectedCards;
    DOM.statNeeded.textContent = neededCards;
    DOM.globalPercent.textContent = `${progressPercent}%`;

    // Animate Progress Circle
    const radius = DOM.globalProgressCircle.r.baseVal.value;
    const circumference = 2 * Math.PI * radius; // 314.16
    const offset = circumference - (progressPercent / 100) * circumference;
    DOM.globalProgressCircle.style.strokeDashoffset = offset;

    // Render Recent Binders (top 3)
    DOM.dashboardBindersPreview.innerHTML = '';
    if (state.collections.length === 0) {
        DOM.dashboardBindersPreview.appendChild(createEmptyState());
        return;
    }

    // Sort by recent / order
    const previewList = state.collections.slice(0, 3);
    previewList.forEach(col => {
        DOM.dashboardBindersPreview.appendChild(createBinderCard(col));
    });

    lucide.createIcons();
}

// 2. Binders List View
function renderBinders(searchQuery = '') {
    DOM.bindersGridContainer.innerHTML = '';
    const query = searchQuery.toLowerCase().trim();

    const filtered = state.collections.filter(col => {
        return col.name.toLowerCase().includes(query) || col.year.toLowerCase().includes(query);
    });

    // Sort the filtered list
    filtered.sort((a, b) => {
        if (state.bindersSort === 'newest' || state.bindersSort === 'oldest') {
            const yearA = a.year || '';
            const yearB = b.year || '';
            const numA = parseInt(yearA.split('-')[0]) || 0;
            const numB = parseInt(yearB.split('-')[0]) || 0;
            
            if (numA !== numB) {
                return state.bindersSort === 'newest' ? numB - numA : numA - numB;
            }
            return a.name.localeCompare(b.name);
        } else if (state.bindersSort === 'az') {
            return a.name.localeCompare(b.name);
        } else if (state.bindersSort === 'za') {
            return b.name.localeCompare(a.name);
        }
        return 0;
    });

    if (filtered.length === 0) {
        const emptyNode = document.createElement('div');
        emptyNode.className = 'empty-state-card';
        emptyNode.innerHTML = `
            <i data-lucide="search" class="empty-icon"></i>
            <p>${searchQuery ? 'No sets match your search terms.' : 'No card collection sets created yet.'}</p>
        `;
        DOM.bindersGridContainer.appendChild(emptyNode);
        lucide.createIcons();
        return;
    }

    filtered.forEach(col => {
        DOM.bindersGridContainer.appendChild(createBinderCard(col));
    });

    lucide.createIcons();
}

// Helper to construct a Binder Covered Card
function createBinderCard(collection) {
    const wrapper = document.createElement('div');
    wrapper.className = 'binder-cover-wrapper';
    
    const colTotal = collection.cards.length;
    const colCollected = collection.cards.filter(c => c.status === 'collected').length;
    const colPercent = colTotal > 0 ? Math.round((colCollected / colTotal) * 100) : 0;
    const isComplete = colTotal > 0 && colCollected === colTotal;

    wrapper.innerHTML = `
        <div class="binder-cover ${isComplete ? 'complete' : ''}">
            ${isComplete ? '<span class="binder-complete-badge">100% Set</span>' : ''}
            <div class="binder-year">${collection.year}</div>
            <div class="binder-title-container">
                <h3 class="binder-title">${collection.name}</h3>
            </div>
            <div class="binder-stats-container">
                <div class="binder-progress-label">
                    <span>${colCollected} / ${colTotal} Cards</span>
                    <span>${colPercent}%</span>
                </div>
                <div class="binder-progress-bar-bg">
                    <div class="binder-progress-bar-fill" style="width: ${colPercent}%"></div>
                </div>
            </div>
        </div>
    `;

    // Click handler to open details
    wrapper.addEventListener('click', () => {
        state.activeCollectionId = collection.id;
        switchTab('collection-detail');
    });

    return wrapper;
}

function createEmptyState() {
    const emptyNode = document.createElement('div');
    emptyNode.className = 'empty-state-card';
    emptyNode.innerHTML = `
        <i data-lucide="archive" class="empty-icon"></i>
        <p>No hockey card collection sets loaded.</p>
        <button class="btn btn-primary" id="dashboard-empty-create-btn-2">Create Your First Set</button>
    `;
    setTimeout(() => {
        const btn = document.getElementById('dashboard-empty-create-btn-2');
        if (btn) btn.addEventListener('click', () => openCollectionModal());
    }, 50);
    return emptyNode;
}

// 3. Collection Details view
function renderCollectionDetails() {
    const collection = state.collections.find(c => c.id === state.activeCollectionId);
    if (!collection) {
        switchTab('collections');
        return;
    }

    // Set header contents
    DOM.detailTitle.textContent = collection.name;
    DOM.detailYear.textContent = collection.year;

    // Progress bar and labels
    const total = collection.cards.length;
    const collected = collection.cards.filter(c => c.status === 'collected').length;
    const percent = total > 0 ? Math.round((collected / total) * 100) : 0;

    DOM.detailProgressText.textContent = `${collected} / ${total} Cards Collected`;
    DOM.detailProgressPercent.textContent = `${percent}% Complete`;
    DOM.detailProgressBar.style.width = `${percent}%`;

    renderCardsList();
}

// Natural sort logic for card numbers (handles mixed alphanumeric strings like '1', '10', 'YG-5', 'UD-2')
function naturalCompare(a, b) {
    return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

// Render the actual list of cards inside the current collection details view
function renderCardsList() {
    const collection = state.collections.find(c => c.id === state.activeCollectionId);
    if (!collection) return;

    DOM.cardsDisplayContainer.innerHTML = '';

    // Apply filters
    const searchVal = state.filters.search.toLowerCase().trim();
    let filteredCards = collection.cards.filter(card => {
        // Search text matching
        const matchSearch = card.name.toLowerCase().includes(searchVal) || 
                            card.number.toLowerCase().includes(searchVal) || 
                            card.team.toLowerCase().includes(searchVal);
        
        // Status matching
        const matchStatus = state.filters.status === 'all' || card.status === state.filters.status;

        // Category matching
        const matchCategory = state.filters.category === 'all' || card.category === state.filters.category;

        return matchSearch && matchStatus && matchCategory;
    });

    // Sort by Card Number naturally
    filteredCards.sort((a, b) => naturalCompare(a.number, b.number));

    if (filteredCards.length === 0) {
        const emptyNode = document.createElement('div');
        emptyNode.className = 'empty-state-card';
        emptyNode.innerHTML = `
            <i data-lucide="search" class="empty-icon"></i>
            <p>No cards match your filter criteria.</p>
        `;
        DOM.cardsDisplayContainer.appendChild(emptyNode);
        lucide.createIcons();
        return;
    }

    if (state.viewMode === 'grid') {
        // GRID VIEW RENDERING
        const grid = document.createElement('div');
        grid.className = 'cards-grid';
        
        filteredCards.forEach(card => {
            const cardWrapper = document.createElement('div');
            cardWrapper.className = 'card-item-wrapper';

            const catClassMap = {
                'Young Guns': 'young-guns',
                'Autograph': 'autograph',
                'Jersey/Patch': 'jersey-patch'
            };
            const catBadgeClass = catClassMap[card.category] || '';

            cardWrapper.innerHTML = `
                <div class="card-item ${card.status === 'collected' ? 'collected' : 'needed'}" data-card-id="${card.id}">
                    <div class="card-edit-overlay">
                        <button class="card-overlay-btn edit" title="Edit Card" data-card-id="${card.id}">
                            <i data-lucide="edit-3"></i>
                        </button>
                        <button class="card-overlay-btn delete" title="Delete Card" data-card-id="${card.id}">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </div>
                    <div class="card-item-header">
                        <span class="card-number-badge">#${card.number}</span>
                        <span class="card-cat-badge ${catBadgeClass}">${card.category}</span>
                    </div>
                    <div class="card-player-info">
                        <div class="card-player-name">${card.name}</div>
                        <div class="card-team-name">${card.team}</div>
                    </div>
                    <div class="card-status-footer">
                        <span class="status-text">${card.status}</span>
                        <i data-lucide="${card.status === 'collected' ? 'check-circle-2' : 'circle'}" class="status-indicator-icon"></i>
                    </div>
                </div>
            `;

            // Card Click Event for status toggling
            const cardInner = cardWrapper.querySelector('.card-item');
            cardInner.addEventListener('click', (e) => {
                // If user clicks edit/delete overlay button, don't toggle collected state
                if (e.target.closest('.card-overlay-btn')) return;
                toggleCardStatus(card.id);
            });

            // Edit Overlay Hookups
            cardWrapper.querySelector('.card-overlay-btn.edit').addEventListener('click', () => {
                openCardModal(card);
            });

            // Delete Overlay Hookups
            cardWrapper.querySelector('.card-overlay-btn.delete').addEventListener('click', () => {
                deleteCard(card.id);
            });

            grid.appendChild(cardWrapper);
        });

        DOM.cardsDisplayContainer.appendChild(grid);
    } else {
        // TABLE VIEW RENDERING
        const tableWrapper = document.createElement('div');
        tableWrapper.className = 'table-view-container';

        let tbodyRows = filteredCards.map(card => {
            return `
                <tr class="${card.status === 'collected' ? 'collected-row' : ''}" data-card-id="${card.id}">
                    <td class="checkbox-cell">
                        <input type="checkbox" class="fluent-checkbox" ${card.status === 'collected' ? 'checked' : ''} data-card-id="${card.id}">
                    </td>
                    <td><strong>#${card.number}</strong></td>
                    <td>${card.name}</td>
                    <td>${card.team}</td>
                    <td><span class="badge badge-secondary">${card.category}</span></td>
                    <td class="text-center">
                        <button class="card-overlay-btn edit inline-btn" title="Edit" data-card-id="${card.id}"><i data-lucide="edit-3"></i></button>
                        <button class="card-overlay-btn delete inline-btn" title="Delete" data-card-id="${card.id}"><i data-lucide="trash-2"></i></button>
                    </td>
                </tr>
            `;
        }).join('');

        tableWrapper.innerHTML = `
            <table class="fluent-table">
                <thead>
                    <tr>
                        <th class="text-center" style="width: 50px;">Got it</th>
                        <th style="width: 80px;">Card #</th>
                        <th>Player Name</th>
                        <th>Team Name</th>
                        <th style="width: 120px;">Category</th>
                        <th class="text-center" style="width: 90px;">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${tbodyRows}
                </tbody>
            </table>
        `;

        // Event Delegations for Checkbox Toggle
        tableWrapper.querySelectorAll('.fluent-checkbox').forEach(chk => {
            chk.addEventListener('change', () => {
                toggleCardStatus(chk.getAttribute('data-card-id'));
            });
        });

        tableWrapper.querySelectorAll('tbody tr').forEach(row => {
            row.addEventListener('click', (e) => {
                if (e.target.closest('.card-overlay-btn') || e.target.closest('.fluent-checkbox')) return;
                toggleCardStatus(row.getAttribute('data-card-id'));
            });
        });

        tableWrapper.querySelectorAll('.card-overlay-btn.edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const cardId = btn.getAttribute('data-card-id');
                const card = collection.cards.find(c => c.id === cardId);
                if (card) openCardModal(card);
            });
        });

        tableWrapper.querySelectorAll('.card-overlay-btn.delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const cardId = btn.getAttribute('data-card-id');
                deleteCard(cardId);
            });
        });

        DOM.cardsDisplayContainer.appendChild(tableWrapper);
    }

    lucide.createIcons();
}

// Dynamic state operations: Toggle "Collected" vs "Needed"
async function toggleCardStatus(cardId) {
    const collection = state.collections.find(c => c.id === state.activeCollectionId);
    if (!collection) return;

    const card = collection.cards.find(c => c.id === cardId);
    if (!card) return;

    const oldStatus = card.status;
    card.status = oldStatus === 'collected' ? 'needed' : 'collected';

    // Optimistically update UI
    renderCollectionDetails();

    // Persist to server
    const ok = await apiSaveCollections();
    if (!ok) {
        // Rollback on fail
        card.status = oldStatus;
        renderCollectionDetails();
    }
}

// --- Binder (Collection) Creating / Modifying Dialogs ---
function openCollectionModal(editingSet = null) {
    DOM.collectionForm.reset();
    
    if (editingSet) {
        // Edit Binder Mode
        DOM.modalCollectionTitle.textContent = "Rename Collection Set";
        DOM.modalCollectionId.value = editingSet.id;
        DOM.collectionNameInput.value = editingSet.name;
        DOM.collectionYearInput.value = editingSet.year;
        DOM.newSetHelpers.classList.add('hidden'); // Hide auto-generator when editing
        DOM.saveCollectionBtn.textContent = "Save Changes";
    } else {
        // Create New Mode
        DOM.modalCollectionTitle.textContent = "Create New Collection Set";
        DOM.modalCollectionId.value = "";
        DOM.newSetHelpers.classList.remove('hidden');
        DOM.setupRangeFields.classList.add('hidden');
        DOM.setupBulkFields.classList.add('hidden');
        DOM.saveCollectionBtn.textContent = "Create Set";
    }

    DOM.collectionModal.classList.add('active');
}

function closeCollectionModal() {
    DOM.collectionModal.classList.remove('active');
}

async function handleCollectionSubmit(e) {
    e.preventDefault();

    const id = DOM.modalCollectionId.value;
    const name = DOM.collectionNameInput.value.trim();
    const year = DOM.collectionYearInput.value.trim();
    
    if (!name || !year) return;

    if (id) {
        // EDIT MODE
        const binder = state.collections.find(c => c.id === id);
        if (binder) {
            binder.name = name;
            binder.year = year;
            showToast(`Renamed set to "${name}"`, 'success');
        }
    } else {
        // CREATE NEW BINDER MODE
        const setupMethod = document.querySelector('input[name="setup-method"]:checked').value;
        let cardsList = [];

        if (setupMethod === 'range') {
            const startNum = parseInt(DOM.setupRangeStart.value) || 1;
            const endNum = parseInt(DOM.setupRangeEnd.value) || 250;
            
            if (endNum < startNum) {
                showToast("End range card cannot be lower than start card.", "warning");
                return;
            }

            for (let i = startNum; i <= endNum; i++) {
                cardsList.push({
                    id: generateUUID(),
                    number: i.toString(),
                    name: `Card #${i}`,
                    team: "TBD",
                    category: "Base",
                    status: "needed"
                });
            }
        } else if (setupMethod === 'bulk') {
            const listText = DOM.setupBulkText.value.trim();
            if (listText.length > 0) {
                const lines = listText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
                let defaultCounter = 1;

                lines.forEach(line => {
                    let cardNumber = defaultCounter.toString();
                    let playerName = line;
                    let teamName = "TBD";

                    // Regex check if line starts with a number (e.g. "1. Connor Bedard" or "101 Connor Bedard")
                    const numMatch = line.match(/^(\d+)[\.\s]+(.*)$/);
                    let remainder = line;
                    if (numMatch) {
                        cardNumber = numMatch[1];
                        remainder = numMatch[2].trim();
                    } else {
                        defaultCounter++;
                    }

                    // Split players and team by hyphen or commas
                    const teamParts = remainder.split(/[-–—,]/);
                    if (teamParts.length > 1) {
                        playerName = teamParts[0].trim();
                        teamName = teamParts.slice(1).join('-').trim();
                    } else {
                        playerName = remainder.trim();
                    }

                    cardsList.push({
                        id: generateUUID(),
                        number: cardNumber,
                        name: playerName,
                        team: teamName,
                        category: "Base",
                        status: "needed"
                    });
                });
            }
        }

        const newBinder = {
            id: generateUUID(),
            name: name,
            year: year,
            cards: cardsList
        };

        state.collections.unshift(newBinder); // Add to beginning
        showToast(`Created set "${name}" with ${cardsList.length} cards`, 'success');
        
        // Auto navigate to new set detail
        state.activeCollectionId = newBinder.id;
    }

    closeCollectionModal();

    // Persist and Refresh
    const ok = await apiSaveCollections();
    if (ok) {
        if (id) {
            // Edit refresh
            if (state.activeTab === 'collection-detail') {
                renderCollectionDetails();
            } else {
                renderBinders();
            }
        } else {
            // Created direct navigation
            switchTab('collection-detail');
        }
    } else {
        await fetchCollections(); // Reload original
    }
}

// Delete Set confirmation dialog
function openDeleteModal(collection) {
    DOM.deleteCollectionName.textContent = `${collection.year} ${collection.name}`;
    DOM.deleteModal.classList.add('active');
}

function closeDeleteModal() {
    DOM.deleteModal.classList.remove('active');
}

async function handleCollectionDelete() {
    if (!state.activeCollectionId) return;

    const index = state.collections.findIndex(c => c.id === state.activeCollectionId);
    if (index !== -1) {
        const deletedName = state.collections[index].name;
        state.collections.splice(index, 1);
        
        closeDeleteModal();
        showToast(`Set "${deletedName}" has been deleted.`, 'success');

        const ok = await apiSaveCollections();
        if (ok) {
            switchTab('collections');
        } else {
            await fetchCollections();
        }
    }
}

// --- Card Add / Edit Dialogs ---
function openCardModal(editingCard = null) {
    DOM.cardForm.reset();

    if (editingCard) {
        DOM.modalCardTitle.textContent = "Edit Card Details";
        DOM.modalCardId.value = editingCard.id;
        DOM.cardNumberInput.value = editingCard.number;
        DOM.cardCategoryInput.value = editingCard.category;
        DOM.cardNameInput.value = editingCard.name;
        DOM.cardTeamInput.value = editingCard.team;
        
        const radioStatus = DOM.cardForm.querySelector(`input[name="card-status"][value="${editingCard.status}"]`);
        if (radioStatus) radioStatus.checked = true;
    } else {
        DOM.modalCardTitle.textContent = "Add Card to Set";
        DOM.modalCardId.value = "";
        
        // Pick next card number automatically as smart helper
        const activeCol = state.collections.find(c => c.id === state.activeCollectionId);
        if (activeCol && activeCol.cards.length > 0) {
            const numbers = activeCol.cards.map(c => parseInt(c.number)).filter(n => !isNaN(n));
            if (numbers.length > 0) {
                DOM.cardNumberInput.value = (Math.max(...numbers) + 1).toString();
            }
        }
    }

    DOM.cardModal.classList.add('active');
}

function closeCardModal() {
    DOM.cardModal.classList.remove('active');
}

async function handleCardSubmit(e) {
    e.preventDefault();

    const activeCol = state.collections.find(c => c.id === state.activeCollectionId);
    if (!activeCol) return;

    const id = DOM.modalCardId.value;
    const number = DOM.cardNumberInput.value.trim();
    const category = DOM.cardCategoryInput.value;
    const name = DOM.cardNameInput.value.trim();
    const team = DOM.cardTeamInput.value.trim();
    const status = DOM.cardForm.querySelector('input[name="card-status"]:checked').value;

    if (!number || !name || !team) return;

    if (id) {
        // EDIT EXISTING CARD
        const card = activeCol.cards.find(c => c.id === id);
        if (card) {
            card.number = number;
            card.category = category;
            card.name = name;
            card.team = team;
            card.status = status;
            showToast(`Card #${number} detail updated.`, 'success');
        }
    } else {
        // ADD NEW CARD
        const newCard = {
            id: generateUUID(),
            number: number,
            category: category,
            name: name,
            team: team,
            status: status
        };
        activeCol.cards.push(newCard);
        showToast(`Added card #${number} ("${name}") to set.`, 'success');
    }

    closeCardModal();

    // Optimistically update UI
    renderCollectionDetails();

    const ok = await apiSaveCollections();
    if (!ok) {
        await fetchCollections(); // Rollback if error
        if (state.activeTab === 'collection-detail') renderCollectionDetails();
    }
}

// Delete Card (quick execution with confirmation check to prevent accidental taps on mobile)
async function deleteCard(cardId) {
    const activeCol = state.collections.find(c => c.id === state.activeCollectionId);
    if (!activeCol) return;

    const index = activeCol.cards.findIndex(c => c.id === cardId);
    if (index !== -1) {
        const deletedNumber = activeCol.cards[index].number;
        const deletedName = activeCol.cards[index].name;
        
        // Confirm before deletion to prevent accidental taps
        if (!confirm(`Are you sure you want to delete Card #${deletedNumber} (${deletedName}) from this set?`)) {
            return;
        }

        activeCol.cards.splice(index, 1);
        
        showToast(`Card #${deletedNumber} deleted from set.`, 'success');
        
        renderCollectionDetails();

        const ok = await apiSaveCollections();
        if (!ok) {
            await fetchCollections();
            if (state.activeTab === 'collection-detail') renderCollectionDetails();
        }
    }
}

// --- Import / Export Backup Data operations ---
function exportCollections() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ collections: state.collections }, null, 4));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `IceTrack_Backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    showToast("Database backup downloaded successfully", 'success');
}

async function handleImportFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async function(event) {
        try {
            const data = JSON.parse(event.target.result);
            if (!data.collections || !Array.isArray(data.collections)) {
                throw new Error("Invalid database format. Must contain a 'collections' array.");
            }

            if (state.storageMode === 'local') {
                localStorage.setItem('icetrack_collections', JSON.stringify(data));
                state.collections = data.collections || [];
                showToast("Database imported successfully to local storage!", 'success');
                renderDashboard();
                switchTab('dashboard');
            } else {
                // POST to import endpoint
                const response = await fetch('/api/import', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                if (!response.ok) throw new Error("Server failed to import the file.");
                
                const res = await response.json();
                showToast(res.message || "Database imported successfully!", 'success');
                
                // Reload and return to dashboard
                await fetchCollections();
                switchTab('dashboard');
            }

        } catch (error) {
            showToast("Import failed: " + error.message, 'danger');
        }
        
        // Reset file input
        DOM.importFileInput.value = '';
    };
    reader.readAsText(file);
}

// --- Toast System UI helper ---
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle';
    if (type === 'warning') iconName = 'alert-triangle';
    if (type === 'danger') iconName = 'alert-octagon';

    toast.innerHTML = `
        <i data-lucide="${iconName}"></i>
        <span>${message}</span>
    `;

    DOM.toastContainer.appendChild(toast);
    lucide.createIcons();

    // Trigger fade-out
    setTimeout(() => {
        toast.classList.add('fadeOut');
        // Remove after animation finishes
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3500);
}

// --- Upper Deck Wizard Helpers ---
function openUdWizardModal() {
    DOM.udWizardForm.reset();
    DOM.udWizardModal.classList.add('active');
}

function closeUdWizardModal() {
    DOM.udWizardModal.classList.remove('active');
}

async function handleUdWizardSubmit(e) {
    e.preventDefault();

    const startYear = parseInt(DOM.udStartYear.value);
    const endYear = parseInt(DOM.udEndYear.value);
    const seriesSelect = DOM.udWizardForm.querySelector('input[name="ud-series-select"]:checked').value;

    if (endYear < startYear) {
        showToast("End year cannot be before start year.", "warning");
        return;
    }

    let setsCreatedCount = 0;
    let setsSkippedCount = 0;

    for (let y = startYear; y <= endYear; y++) {
        const nextYearShort = (y + 1).toString().slice(-2);
        const yearStr = `${y}-${nextYearShort}`;

        // Helper to check if a set already exists
        const exists = (name) => state.collections.some(c => c.name === name && c.year === yearStr);

        // Series 1
        if (seriesSelect === '1' || seriesSelect === 'both') {
            const setName = "Upper Deck Series 1";
            if (exists(setName)) {
                setsSkippedCount++;
            } else {
                const cards = [];
                for (let i = 1; i <= 250; i++) {
                    cards.push({
                        id: generateUUID(),
                        number: i.toString(),
                        name: `Card #${i}`,
                        team: "TBD",
                        category: (i >= 201 && i <= 250) ? "Young Guns" : "Base",
                        status: "needed"
                    });
                }
                state.collections.push({
                    id: generateUUID(),
                    name: setName,
                    year: yearStr,
                    cards: cards
                });
                setsCreatedCount++;
            }
        }

        // Series 2
        if (seriesSelect === '2' || seriesSelect === 'both') {
            const setName = "Upper Deck Series 2";
            if (exists(setName)) {
                setsSkippedCount++;
            } else {
                const cards = [];
                for (let i = 251; i <= 500; i++) {
                    cards.push({
                        id: generateUUID(),
                        number: i.toString(),
                        name: `Card #${i}`,
                        team: "TBD",
                        category: (i >= 451 && i <= 500) ? "Young Guns" : "Base",
                        status: "needed"
                    });
                }
                state.collections.push({
                    id: generateUUID(),
                    name: setName,
                    year: yearStr,
                    cards: cards
                });
                setsCreatedCount++;
            }
        }
    }

    closeUdWizardModal();

    if (setsCreatedCount > 0) {
        showToast(`Generated ${setsCreatedCount} Upper Deck set(s). Skipped ${setsSkippedCount} existing set(s).`, "success");
        
        // Persist to server
        const ok = await apiSaveCollections();
        if (ok) {
            renderDashboard();
            if (state.activeTab === 'collections') {
                renderBinders();
            }
        } else {
            await fetchCollections();
        }
    } else {
        showToast(`No new sets created. ${setsSkippedCount} set(s) already existed.`, "info");
    }
}

// --- Utils ---
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

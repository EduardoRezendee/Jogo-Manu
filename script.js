const regionsData = {
    "norte": {
        name: "Norte",
        cards: [
            { title: "Proteção da Amazônia", desc: "Fiscalização ambiental e combate ao desmatamento ilegal com tecnologia de satélite." },
            { title: "Saúde Ribeirinha", desc: "Barcos-hospitais para levar atendimento médico às comunidades isoladas." },
            { title: "Energia Solar Comunitária", desc: "Painéis solares em vilarejos sem acesso à rede elétrica." },
            { title: "Educação Indígena", desc: "Escolas bilíngues que respeitam a cultura dos povos originários." },
            { title: "Bioeconomia da Floresta", desc: "Incentivo a produtos sustentáveis como açaí, castanha e cupuaçu." },
        ]
    },
    "nordeste": {
        name: "Nordeste",
        cards: [
            { title: "Cisternas para Todos", desc: "Captação de água da chuva para famílias do semiárido." },
            { title: "Turismo Cultural", desc: "Valorização de festas populares, artesanato e gastronomia regional." },
            { title: "Energia Eólica", desc: "Ampliação dos parques de energia limpa no litoral nordestino." },
            { title: "Polo de Inovação", desc: "Hubs de tecnologia para formar jovens em programação e IA." },
            { title: "Agricultura Familiar", desc: "Crédito e assistência técnica para pequenos produtores." },
        ]
    },
    "centro-oeste": {
        name: "Centro-Oeste",
        cards: [
            { title: "Proteção do Cerrado", desc: "Preservar nascentes e a biodiversidade do berço das águas." },
            { title: "Agricultura Sustentável", desc: "Técnicas que aumentam a produção sem destruir o solo." },
            { title: "Mobilidade Urbana", desc: "Transporte público eficiente nas capitais em crescimento." },
            { title: "Pantanal Vivo", desc: "Brigadas de prevenção a incêndios e fomento ao ecoturismo." },
            { title: "Capital Conectada", desc: "Internet de alta velocidade em todos os municípios." },
        ]
    },
    "sudeste": {
        name: "Sudeste",
        cards: [
            { title: "Moradia Digna", desc: "Habitação popular em áreas urbanas com infraestrutura completa." },
            { title: "Mobilidade Limpa", desc: "Expansão do metrô e frota de ônibus elétricos." },
            { title: "Saneamento Universal", desc: "Coleta e tratamento de esgoto em 100% dos bairros." },
            { title: "Cultura nas Periferias", desc: "Centros culturais, bibliotecas e teatros nos bairros afastados." },
            { title: "Empregos Verdes", desc: "Capacitação para profissões da economia sustentável." },
        ]
    },
    "sul": {
        name: "Sul",
        cards: [
            { title: "Educação Integral", desc: "Escolas em tempo integral com esporte, arte e tecnologia." },
            { title: "Indústria 4.0", desc: "Modernização do parque industrial com automação e IA." },
            { title: "Prevenção a Enchentes", desc: "Obras de drenagem e alerta antecipado em áreas de risco." },
            { title: "Cooperativismo Forte", desc: "Apoio às cooperativas agrícolas e de pequenos produtores." },
            { title: "Saúde Mental", desc: "Rede pública de psicólogos e acolhimento nas escolas." },
        ]
    }
};

let currentRegion = null;
let revealedCount = 0;
let availableCards = [];
let isRevealing = false;

const REVEAL_LIMIT = 3;
let totalRevealed = 0; // Reset on refresh

// DOM Elements
const selectionScreen = document.getElementById('selection-screen');
const gameScreen = document.getElementById('game-screen');
const regionCards = document.querySelectorAll('.region-card');
const deckElement = document.getElementById('deck');
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-desc');
const modalTag = document.getElementById('modal-tag');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnBack = document.getElementById('btn-back');
const revealedStatus = document.getElementById('revealed-status');
const regionDisplayName = document.getElementById('region-display-name');
const totalStatusSelection = document.getElementById('total-status-selection');

// Initialize Region Selection
regionCards.forEach(card => {
    card.addEventListener('click', () => {
        const regionId = card.getAttribute('data-region');
        startRegionGame(regionId);
    });
});

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function startRegionGame(regionId) {
    currentRegion = regionsData[regionId];
    availableCards = shuffle([...currentRegion.cards]);
    revealedCount = 0;
    
    regionDisplayName.innerText = currentRegion.name;
    updateStatus();
    renderDeck();
    
    selectionScreen.style.display = 'none';
    gameScreen.classList.add('active');
}

function renderDeck() {
    deckElement.innerHTML = '';
    
    // We only show the top card and a few deco cards underneath
    const cardsToShow = availableCards.slice(0, 4);
    
    cardsToShow.forEach((card, index) => {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'deck-card';
        cardDiv.style.zIndex = 10 - index;
        
        // Structure for 3D flip
        const inner = document.createElement('div');
        inner.className = 'card-inner';
        
        // Front (revealed content)
        const front = document.createElement('div');
        front.className = 'card-face card-front';
        front.innerHTML = `
            <span class="card-tag">${currentRegion.name}</span>
            <h3 class="card-title">${card.title}</h3>
            <div class="card-footer">Toque para ler</div>
        `;
        
        // Back (hidden state)
        const back = document.createElement('div');
        back.className = 'card-face card-back';
        back.innerHTML = `
            <div class="pill-top"></div>
            <div class="center-icon">?</div>
            <div class="solucao-text">Solução</div>
            <div class="pill-bottom"></div>
        `;
        
        inner.appendChild(front);
        inner.appendChild(back);
        cardDiv.appendChild(inner);
        
        if (index === 0) {
            cardDiv.addEventListener('click', () => {
                if (!isRevealing) {
                    revealCard(card, cardDiv);
                }
            });
        } else {
            // Apply stack rotation/translation to non-top cards
            const rot = (index % 2 === 0) ? 2 : -2;
            cardDiv.style.transform = `translate(${index * 2}px, ${index * 4}px) rotate(${rot}deg)`;
            cardDiv.style.opacity = 1 - (index * 0.1);
        }
        
        deckElement.appendChild(cardDiv);
    });

    if (totalRevealed >= REVEAL_LIMIT) {
        deckElement.innerHTML = `
            <div class="limit-reached">
                <div class="limit-icon">⚠️</div>
                <h3>Limite Atingido</h3>
                <p>Você já descobriu as 3 soluções do seu futuro.</p>
            </div>
        `;
        return;
    }

    if (availableCards.length === 0) {
        deckElement.innerHTML = '<div class="card-status">Todas as cartas foram reveladas!</div>';
    }
}

function revealCard(card, cardElement) {
    isRevealing = true;
    
    // Add flipped class to trigger CSS animation
    cardElement.classList.add('flipped');
    
    // Wait for flip animation (0.8s) before showing modal
    setTimeout(() => {
        modalTag.innerText = currentRegion.name;
        modalTitle.innerText = card.title;
        modalDesc.innerText = card.desc;
        
        modal.classList.add('active');
        
        // Animation for the card flying off
        cardElement.style.transform = 'translateY(-150px) rotateY(180deg) scale(1.1)';
        cardElement.style.opacity = '0';
        
        isRevealing = false;
    }, 800);
}

function updateStatus() {
    const remaining = Math.max(0, REVEAL_LIMIT - totalRevealed);
    const statusText = totalRevealed >= REVEAL_LIMIT 
        ? `Limite de ${REVEAL_LIMIT} cartas atingido` 
        : `Você ainda pode revelar ${remaining} ${remaining === 1 ? 'carta' : 'cartas'}`;
    
    revealedStatus.innerText = totalRevealed >= REVEAL_LIMIT 
        ? statusText 
        : `${availableCards.length} cartas nesta região • ${statusText}`;
        
    if (totalStatusSelection) {
        totalStatusSelection.innerText = statusText;
        if (totalRevealed >= REVEAL_LIMIT) {
            totalStatusSelection.classList.add('limit-reached-text');
        }
    }
}

btnCloseModal.addEventListener('click', () => {
    modal.classList.remove('active');
    
    // Process next state
    availableCards.shift();
    revealedCount++;
    totalRevealed++;
    
    updateStatus();
    renderDeck();
});

btnBack.addEventListener('click', () => {
    gameScreen.classList.remove('active');
    selectionScreen.style.display = 'flex';
    updateStatus(); // Update selection screen status when going back
});

// Initial update
updateStatus();

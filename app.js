// ==========================================
// Chinese Flashcards - Spaced Repetition App
// ==========================================

// Default starter cards
const defaultCards = [
    { character: "你好", pinyin: "nǐ hǎo", meaning: "Hello", example: "你好，我叫Malcolm" },
    { character: "谢谢", pinyin: "xiè xiè", meaning: "Thank you", example: "谢谢你的帮助" },
    { character: "再见", pinyin: "zài jiàn", meaning: "Goodbye", example: "" },
    { character: "是", pinyin: "shì", meaning: "To be / Yes", example: "我是美国人" },
    { character: "不", pinyin: "bù", meaning: "No / Not", example: "我不知道" },
    { character: "我", pinyin: "wǒ", meaning: "I / Me", example: "" },
    { character: "你", pinyin: "nǐ", meaning: "You", example: "" },
    { character: "他", pinyin: "tā", meaning: "He / Him", example: "" },
    { character: "她", pinyin: "tā", meaning: "She / Her", example: "" },
    { character: "很", pinyin: "hěn", meaning: "Very", example: "很好！" },
    { character: "好", pinyin: "hǎo", meaning: "Good", example: "" },
    { character: "吃", pinyin: "chī", meaning: "To eat", example: "我想吃饭" },
    { character: "喝", pinyin: "hē", meaning: "To drink", example: "喝水" },
    { character: "水", pinyin: "shuǐ", meaning: "Water", example: "" },
    { character: "饭", pinyin: "fàn", meaning: "Rice / Food / Meal", example: "吃饭" },
    { character: "今天", pinyin: "jīn tiān", meaning: "Today", example: "今天很热" },
    { character: "明天", pinyin: "míng tiān", meaning: "Tomorrow", example: "" },
    { character: "昨天", pinyin: "zuó tiān", meaning: "Yesterday", example: "" },
    { character: "工作", pinyin: "gōng zuò", meaning: "Work / Job", example: "我在工作" },
    { character: "学习", pinyin: "xué xí", meaning: "To study / Learn", example: "学习中文" },
];

// Quick add suggestions
const quickAddWords = [
    { character: "什么", pinyin: "shén me", meaning: "What" },
    { character: "哪里", pinyin: "nǎ lǐ", meaning: "Where" },
    { character: "为什么", pinyin: "wèi shén me", meaning: "Why" },
    { character: "怎么", pinyin: "zěn me", meaning: "How" },
    { character: "多少", pinyin: "duō shǎo", meaning: "How much/many" },
    { character: "可以", pinyin: "kě yǐ", meaning: "Can / May" },
    { character: "想", pinyin: "xiǎng", meaning: "Want / Think" },
    { character: "知道", pinyin: "zhī dào", meaning: "To know" },
    { character: "喜欢", pinyin: "xǐ huān", meaning: "To like" },
    { character: "朋友", pinyin: "péng yǒu", meaning: "Friend" },
];

// State
let cards = [];
let currentCard = null;
let isFlipped = false;

// ==========================================
// Spaced Repetition Algorithm (SM-2 simplified)
// ==========================================

function initializeCard(cardData) {
    return {
        ...cardData,
        id: Date.now() + Math.random(),
        interval: 0,          // Days until next review
        repetitions: 0,       // Number of successful reviews
        easeFactor: 2.5,      // Difficulty multiplier
        nextReview: Date.now(), // When to show next
        lastReview: null
    };
}

function calculateNextReview(card, quality) {
    // Quality: 0=Again, 1=Hard, 2=Good, 3=Easy
    const now = Date.now();
    
    if (quality === 0) {
        // Reset - show again in 1 minute
        card.repetitions = 0;
        card.interval = 0;
        card.nextReview = now + (1 * 60 * 1000); // 1 min
    } else if (quality === 1) {
        // Hard - show in 10 minutes, don't advance much
        card.interval = Math.max(1, card.interval * 1.2);
        card.nextReview = now + (10 * 60 * 1000); // 10 min
        card.easeFactor = Math.max(1.3, card.easeFactor - 0.15);
    } else if (quality === 2) {
        // Good - standard progression
        card.repetitions++;
        if (card.repetitions === 1) {
            card.interval = 1; // 1 day
        } else if (card.repetitions === 2) {
            card.interval = 3; // 3 days
        } else {
            card.interval = Math.round(card.interval * card.easeFactor);
        }
        card.nextReview = now + (card.interval * 24 * 60 * 60 * 1000);
    } else if (quality === 3) {
        // Easy - accelerate
        card.repetitions++;
        card.easeFactor = Math.min(3.0, card.easeFactor + 0.15);
        if (card.repetitions === 1) {
            card.interval = 3;
        } else {
            card.interval = Math.round(card.interval * card.easeFactor * 1.3);
        }
        card.nextReview = now + (card.interval * 24 * 60 * 60 * 1000);
    }
    
    card.lastReview = now;
    return card;
}

function getDueCards() {
    const now = Date.now();
    return cards.filter(card => card.nextReview <= now);
}

// ==========================================
// UI Functions
// ==========================================

function showView(viewId) {
    // Hide all views
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    
    // Show selected view
    document.getElementById(viewId).classList.add('active');
    document.querySelector(`[data-view="${viewId}"]`).classList.add('active');
    
    // View-specific initialization
    if (viewId === 'studyView') {
        showNextCard();
    } else if (viewId === 'browseView') {
        renderCardList();
    }
}

function showNextCard() {
    const dueCards = getDueCards();
    const flashcard = document.getElementById('flashcard');
    const controls = document.getElementById('controls');
    const emptyState = document.getElementById('emptyState');
    
    // Reset flip state
    isFlipped = false;
    flashcard.classList.remove('flipped');
    controls.style.display = 'none';
    
    if (dueCards.length === 0) {
        flashcard.style.display = 'none';
        emptyState.style.display = 'block';
        currentCard = null;
    } else {
        flashcard.style.display = 'block';
        emptyState.style.display = 'none';
        
        // Pick random card from due cards
        currentCard = dueCards[Math.floor(Math.random() * dueCards.length)];
        
        // Update card display
        document.getElementById('character').textContent = currentCard.character;
        document.getElementById('pinyin').textContent = currentCard.pinyin;
        document.getElementById('meaning').textContent = currentCard.meaning;
        document.getElementById('example').textContent = currentCard.example || '';
    }
    
    updateStats();
}

function flipCard() {
    if (!currentCard) return;
    
    const flashcard = document.getElementById('flashcard');
    const controls = document.getElementById('controls');
    
    isFlipped = !isFlipped;
    
    if (isFlipped) {
        flashcard.classList.add('flipped');
        controls.style.display = 'block';
    } else {
        flashcard.classList.remove('flipped');
        controls.style.display = 'none';
    }
}

function rateCard(quality) {
    if (!currentCard) return;
    
    // Update card with new interval
    currentCard = calculateNextReview(currentCard, quality);
    
    // Save to cards array
    const index = cards.findIndex(c => c.id === currentCard.id);
    if (index !== -1) {
        cards[index] = currentCard;
    }
    
    // Update streak
    updateStreak();
    
    // Save and show next
    saveCards();
    showNextCard();
}

function speak() {
    if (!currentCard) return;
    
    // Use Web Speech API with Chinese voice
    const utterance = new SpeechSynthesisUtterance(currentCard.character);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.8;
    
    // Try to find a Chinese voice
    const voices = speechSynthesis.getVoices();
    const chineseVoice = voices.find(v => v.lang.includes('zh'));
    if (chineseVoice) {
        utterance.voice = chineseVoice;
    }
    
    speechSynthesis.speak(utterance);
}

function updateStats() {
    const dueCards = getDueCards();
    document.getElementById('dueCount').textContent = dueCards.length;
    document.getElementById('totalCount').textContent = cards.length;
    
    const streak = localStorage.getItem('flashcard_streak') || 0;
    document.getElementById('streakCount').textContent = streak;
}

function updateStreak() {
    const today = new Date().toDateString();
    const lastStudy = localStorage.getItem('flashcard_lastStudy');
    let streak = parseInt(localStorage.getItem('flashcard_streak') || '0');
    
    if (lastStudy !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastStudy === yesterday.toDateString()) {
            streak++;
        } else if (lastStudy !== today) {
            streak = 1;
        }
        
        localStorage.setItem('flashcard_lastStudy', today);
        localStorage.setItem('flashcard_streak', streak.toString());
    }
}

// ==========================================
// Card Management
// ==========================================

function addCard(event) {
    event.preventDefault();
    
    const character = document.getElementById('newCharacter').value.trim();
    const pinyin = document.getElementById('newPinyin').value.trim();
    const meaning = document.getElementById('newMeaning').value.trim();
    const example = document.getElementById('newExample').value.trim();
    
    // Check for duplicate
    if (cards.some(c => c.character === character)) {
        showToast('This character already exists!');
        return;
    }
    
    const newCard = initializeCard({ character, pinyin, meaning, example });
    cards.push(newCard);
    saveCards();
    
    // Clear form
    document.getElementById('addForm').reset();
    
    showToast(`Added: ${character}`);
    updateStats();
}

function quickAdd(word) {
    if (cards.some(c => c.character === word.character)) {
        showToast('Already in your deck!');
        return;
    }
    
    const newCard = initializeCard(word);
    cards.push(newCard);
    saveCards();
    
    showToast(`Added: ${word.character}`);
    updateStats();
    renderQuickButtons();
}

function deleteCard(id) {
    if (!confirm('Delete this card?')) return;
    
    cards = cards.filter(c => c.id !== id);
    saveCards();
    renderCardList();
    updateStats();
    showToast('Card deleted');
}

function renderCardList() {
    const list = document.getElementById('cardList');
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    const filtered = cards.filter(card => 
        card.character.includes(searchTerm) ||
        card.pinyin.toLowerCase().includes(searchTerm) ||
        card.meaning.toLowerCase().includes(searchTerm)
    );
    
    if (filtered.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: #888; padding: 2rem;">No cards found</p>';
        return;
    }
    
    list.innerHTML = filtered.map(card => `
        <div class="card-item">
            <div class="card-item-content">
                <div class="card-item-character">${card.character}</div>
                <div class="card-item-details">${card.pinyin} · ${card.meaning}</div>
            </div>
            <div class="card-item-actions">
                <button onclick="speakWord('${card.character}')">🔊</button>
                <button class="delete-btn" onclick="deleteCard(${card.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

function filterCards() {
    renderCardList();
}

function speakWord(character) {
    const utterance = new SpeechSynthesisUtterance(character);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.8;
    speechSynthesis.speak(utterance);
}

function renderQuickButtons() {
    const container = document.getElementById('quickButtons');
    const existingChars = cards.map(c => c.character);
    
    const available = quickAddWords.filter(w => !existingChars.includes(w.character));
    
    if (available.length === 0) {
        container.innerHTML = '<p style="color: #888; font-size: 0.85rem;">All common words added!</p>';
        return;
    }
    
    container.innerHTML = available.slice(0, 6).map(word => `
        <button class="quick-btn" onclick='quickAdd(${JSON.stringify(word)})'>
            ${word.character} (${word.meaning})
        </button>
    `).join('');
}

// ==========================================
// Storage
// ==========================================

function saveCards() {
    localStorage.setItem('flashcards', JSON.stringify(cards));
}

function loadCards() {
    const saved = localStorage.getItem('flashcards');
    
    if (saved) {
        cards = JSON.parse(saved);
    } else {
        // Initialize with default cards
        cards = defaultCards.map(c => initializeCard(c));
        saveCards();
    }
}

// ==========================================
// Toast Notification
// ==========================================

function showToast(message) {
    // Remove existing toast
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.remove(), 2500);
}

// ==========================================
// Initialize
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // Load voices for speech synthesis
    speechSynthesis.getVoices();
    
    loadCards();
    showView('studyView');
    renderQuickButtons();
    updateStats();
});

// Make functions globally available
window.flipCard = flipCard;
window.rateCard = rateCard;
window.speak = speak;
window.showView = showView;
window.addCard = addCard;
window.quickAdd = quickAdd;
window.deleteCard = deleteCard;
window.filterCards = filterCards;
window.speakWord = speakWord;

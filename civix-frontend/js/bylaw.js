/* ============================================================
   Civix – AI Assistant
   ============================================================ */

const BylawAssistant = (() => {
    const STORAGE_KEY = 'civix_bylaw_history';
    const FALLBACK_SUGGESTIONS = [
        'Can I renovate my balcony?',
        'Are pets allowed in common areas?',
        'What are visitor parking rules?',
        'What is the noise policy?'
    ];

    let suggestions = [...FALLBACK_SUGGESTIONS];
    let history = [];

    function readHistory() {
        try {
            const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(stored) ? stored : [];
        } catch {
            return [];
        }
    }

    function saveHistory() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 50)));
    }

    function formatConfidence(score) {
        const n = Number(score);
        return `${Math.round((Number.isFinite(n) ? n : 0) * 100)}%`;
    }

    function render() {
        renderThread();
        renderSuggestions();
        renderHistory();
    }

    function renderThread() {
        const thread = document.getElementById('bylawChatThread');
        if (!thread) return;

        if (!history.length) {
            thread.innerHTML = `
                <div class="empty-state" style="padding:40px 20px">
                    <div class="empty-icon"><i class="fa-solid fa-robot"></i></div>
                    <h3>Ask a bylaw question</h3>
                    <p>Get a direct answer, the relevant rule, the rule reference, and a confidence score.</p>
                </div>`;
            return;
        }

        thread.innerHTML = history.map(entry => `
            <div class="bylaw-message user">
                <div class="bylaw-bubble">
                    <h4>You</h4>
                    <p>${escHtml(entry.question)}</p>
                </div>
            </div>
            <div class="bylaw-message assistant">
                <div class="bylaw-bubble">
                    <h4>AI Assistant</h4>
                    <div class="bylaw-answer-grid">
                        <div class="bylaw-answer-card">
                            <strong>Direct Answer</strong>
                            <p>${escHtml(entry.directAnswer)}</p>
                        </div>
                        <div class="bylaw-answer-card">
                            <strong>Relevant Rule</strong>
                            <p>${escHtml(entry.relevantRule)}</p>
                        </div>
                        <div class="bylaw-answer-card">
                            <strong>Rule Reference</strong>
                            <p>${escHtml(entry.ruleReference)}</p>
                        </div>
                        <div class="bylaw-answer-card">
                            <strong>Confidence Score</strong>
                            <p>${formatConfidence(entry.confidenceScore)}</p>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        thread.scrollTop = thread.scrollHeight;
    }

    function renderSuggestions() {
        const el = document.getElementById('bylawSuggestions');
        if (!el) return;
        el.innerHTML = suggestions.map(q => `
            <button type="button" class="suggestion-chip" data-question="${escHtml(q)}">
                ${escHtml(q)}
            </button>
        `).join('');
        el.querySelectorAll('[data-question]').forEach(btn => {
            btn.addEventListener('click', () => fillQuestion(btn.dataset.question || ''));
        });
    }

    function renderHistory() {
        const el = document.getElementById('bylawHistoryList');
        if (!el) return;
        const filter = (document.getElementById('bylawHistoryFilter')?.value || '').trim().toLowerCase();
        const items = history
            .filter(item => !filter || item.question.toLowerCase().includes(filter))
            .slice()
            .reverse();

        if (!items.length) {
            el.innerHTML = '<div class="text-muted text-sm" style="margin-top:12px">No search history yet.</div>';
            return;
        }

        el.innerHTML = items.map(item => `
            <button type="button" class="history-item" data-question="${escHtml(item.question)}">
                ${escHtml(item.question)}
                <small>${escHtml(item.ruleReference)} · ${formatConfidence(item.confidenceScore)}</small>
            </button>
        `).join('');
        el.querySelectorAll('[data-question]').forEach(btn => {
            btn.addEventListener('click', () => fillQuestion(btn.dataset.question || ''));
        });
    }

    async function loadSuggestions() {
        try {
            const res = await Api.bylaw.suggestions();
            if (res && res.suggestedQuestions && Array.isArray(res.suggestedQuestions) && res.suggestedQuestions.length) {
                suggestions = res.suggestedQuestions;
            }
        } catch {
            suggestions = [...FALLBACK_SUGGESTIONS];
        }
    }

    async function ask(question) {
        const input = document.getElementById('bylawQuestionInput');
        const text = String(question || input?.value || '').trim();
        if (!text) {
            Toast.warning('Please enter a bylaw question.');
            return;
        }

        if (input) input.value = '';

        try {
            const res = await Api.bylaw.chat({ question: text });
            if (!res) {
                Toast.error('No response from the bylaw assistant.');
                return;
            }

            if (!res.success) {
                Toast.error(res.error || 'Something went wrong.');
                return;
            }

            const data = res.data || {};
            history.push({
                question: text,
                directAnswer: data.directAnswer || 'No answer available.',
                relevantRule: data.relevantRule || '—',
                ruleReference: data.ruleReference || '—',
                confidenceScore: data.confidenceScore ?? 0,
                createdAt: new Date().toISOString()
            });
            saveHistory();
            render();
        } catch {
            Toast.error('Failed to reach the bylaw assistant.');
        }
    }

    function clearHistory() {
        history = [];
        saveHistory();
        render();
    }

    function init() {
        history = readHistory();
        render();
        loadSuggestions().then(render);
    }

    function fillQuestion(question) {
        const input = document.getElementById('bylawQuestionInput');
        if (!input) return;
        input.value = question;
        input.focus();
        input.setSelectionRange(question.length, question.length);
    }

    return { init, ask, clearHistory, renderHistory, fillQuestion };
})();

function loadBylawAssistant() {
    BylawAssistant.init();
}

function submitBylawQuestion(e) {
    e.preventDefault();
    BylawAssistant.ask();
}

function askBylawSuggestion(question) {
    BylawAssistant.fillQuestion(question);
}

function renderBylawHistory() {
    BylawAssistant.renderHistory();
}

function fillBylawQuestion(question) {
    BylawAssistant.fillQuestion(question);
}

function clearBylawHistory() {
    if (!confirmAction('Clear bylaw search history?')) return;
    BylawAssistant.clearHistory();
}

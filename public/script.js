document.addEventListener('DOMContentLoaded', () => {
    const contentTypeSelect = document.getElementById('contentType');
    const promptInput = document.getElementById('promptInput');
    const charCount = document.getElementById('charCount');
    const generateBtn = document.getElementById('generate-btn');
    const btnText = generateBtn.querySelector('.btn-text');
    const errorMessage = document.getElementById('error-message');
    const outputCard = document.getElementById('outputCard');
    const copyBtn = document.getElementById('copyBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const historyList = document.getElementById('history-list');

    const MAX_CHARS = 500;
    let isGenerating = false;


    promptInput.addEventListener('input', () => {
        const currentLength = promptInput.value.length;
        charCount.textContent = currentLength;

        if (currentLength > MAX_CHARS) {
            promptInput.value = promptInput.value.substring(0, MAX_CHARS);
            charCount.textContent = MAX_CHARS;
            charCount.style.color = 'var(--error)';
        } else {
            charCount.style.color = 'var(--text-muted)';
        }
    });

    generateBtn.addEventListener('click', handleGenerate);

    copyBtn.addEventListener('click', async () => {
        const text = outputCard.innerText;
        if (!text || outputCard.classList.contains('empty')) return;

        try {
            await navigator.clipboard.writeText(text);
            const originalHTML = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';

            setTimeout(() => {
                copyBtn.innerHTML = originalHTML;
            }, 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    });

    downloadBtn.addEventListener('click', () => {
        const text = outputCard.innerText;
        if (!text || outputCard.classList.contains('empty')) return;

        const type = contentTypeSelect.options[contentTypeSelect.selectedIndex].text;
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type.replace(/\s+/g, '_').toLowerCase()}_${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    renderHistory();


    async function handleGenerate() {
        if (isGenerating) return;

        const type = contentTypeSelect.value;
        const prompt = promptInput.value.trim();

        if (!prompt) {
            showError('Please enter a prompt before generating.');
            return;
        }

        // Reset UI
        hideError();
        setLoading(true);
        outputCard.innerHTML = '<div class="loader"></div>';
        outputCard.classList.add('empty'); 

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ type, prompt })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Failed to generate content');
            }

            showOutput(data.content);
            addToHistory(type, prompt, data.content);

        } catch (error) {
            showError(error.message || 'Network error. Please check your connection.');
            outputCard.innerHTML = 'Generated content will appear here...';
        } finally {
            setLoading(false);
        }
    }

    function setLoading(loading) {
        isGenerating = loading;
        generateBtn.disabled = loading;
        if (loading) {
            btnText.textContent = 'Generating...';
        } else {
            btnText.textContent = 'Generate';
        }
    }

    function showOutput(content) {
        outputCard.innerHTML = `<pre>${content}</pre>`;
        outputCard.classList.remove('empty');
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.remove('hidden');
    }

    function hideError() {
        errorMessage.classList.add('hidden');
    }


    function addToHistory(type, prompt, result) {
        const history = getHistory();
        const newItem = {
            id: Date.now(),
            type,
            typeLabel: contentTypeSelect.options[contentTypeSelect.selectedIndex].text,
            prompt,
            result,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        history.unshift(newItem);
        if (history.length > 10) history.pop();

        localStorage.setItem('contentHistory', JSON.stringify(history));
        renderHistory();
    }

    function getHistory() {
        const stored = localStorage.getItem('contentHistory');
        return stored ? JSON.parse(stored) : [];
    }

    function renderHistory() {
        const history = getHistory();
        historyList.innerHTML = '';

        if (history.length === 0) {
            historyList.innerHTML = '<li style="justify-content:center; color:var(--text-muted);">No history yet</li>';
            return;
        }

        history.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="history-main">
                    <span class="history-type">${item.typeLabel}</span>
                    <span class="history-prompt">${item.prompt}</span>
                </div>
                <span class="history-time">${item.time}</span>
            `;

            li.addEventListener('click', () => {
                contentTypeSelect.value = item.type;
                promptInput.value = item.prompt;
                charCount.textContent = item.prompt.length;
                showOutput(item.result);
            });

            historyList.appendChild(li);
        });
    }
});

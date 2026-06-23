/* ==========================================================================
   Client-Side Application Logic: script.js
   Handles API integration, terminal emulation, and user interactions
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // State Variables
    let currentLanguage = null;
    let languagesList = {};
    let activeTerminalSequence = [];
    let isTerminalRunning = false;

    // DOM Elements
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Tab 1 Elements
    const langSelect = document.getElementById('lang-select');
    const codeOutput = document.getElementById('code-output');
    const langCreator = document.getElementById('lang-creator');
    const langBio = document.getElementById('lang-bio');
    const langPhilosophy = document.getElementById('lang-philosophy');
    const runBtn = document.getElementById('run-btn');
    const terminalScreen = document.getElementById('terminal-screen');
    const clearTerminalBtn = document.getElementById('clear-terminal');

    // Tab 2 Elements
    const greetingsGrid = document.getElementById('greetings-grid-container');
    const detailFlag = document.getElementById('detail-flag');
    const detailText = document.getElementById('detail-text');
    const detailPhonetic = document.getElementById('detail-phonetic');
    const detailLang = document.getElementById('detail-lang');
    const detailFactText = document.getElementById('detail-fact-text');
    const speakBtn = document.getElementById('speak-btn');
    const pronunciationBox = document.querySelector('.pronunciation-box');

    // Tab 3 Elements
    const dockerStepsContainer = document.getElementById('dockerfile-steps-container');
    const explainIcon = document.getElementById('explain-icon');
    const explainTitle = document.getElementById('explain-title');
    const explainDesc = document.getElementById('explain-desc');
    const footerDockerLink = document.getElementById('footer-docker-link');

    // ----------------------------------------------------
    // A. TAB SYSTEM
    // ----------------------------------------------------
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            // Toggle buttons
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Toggle tab windows
            tabContents.forEach(content => {
                if (content.id === targetTab) {
                    content.classList.add('active');
                } else {
                    content.classList.remove('active');
                }
            });
        });
    });

    // Make footer anchor link activate Tab 3
    if (footerDockerLink) {
        footerDockerLink.addEventListener('click', (e) => {
            e.preventDefault();
            const shipyardBtn = document.querySelector('[data-tab="docker-shipyard"]');
            if (shipyardBtn) shipyardBtn.click();
        });
    }

    // ----------------------------------------------------
    // B. CODE UNIVERSE (Tab 1 Backend API Integration)
    // ----------------------------------------------------
    
    // Fetch languages dropdown list
    async function initLanguages() {
        try {
            const response = await fetch('/api/languages');
            const data = await response.json();
            
            langSelect.innerHTML = '';
            data.forEach(lang => {
                const option = document.createElement('option');
                option.value = lang.id;
                option.textContent = lang.name;
                langSelect.appendChild(option);
            });

            // Set initial language to Python
            if (data.length > 0) {
                loadLanguageDetails('python');
            }
        } catch (error) {
            console.error('Error fetching languages list:', error);
            codeOutput.textContent = '// Failed to fetch language data from Flask backend.';
        }
    }

    // Fetch details for a specific language
    async function loadLanguageDetails(langKey) {
        console.log(`[Code Universe] Requesting details for: ${langKey}`);
        try {
            const response = await fetch(`/api/languages?lang=${langKey}`);
            const langData = await response.json();
            
            console.log(`[Code Universe] Successfully fetched data for ${langKey}:`, langData);
            currentLanguage = langData;
            
            // Update editor display
            codeOutput.textContent = langData.code;
            langCreator.textContent = langData.creator;
            langBio.textContent = langData.bio;
            langPhilosophy.textContent = langData.philosophy;
            
            // Save terminal sequence
            activeTerminalSequence = langData.terminal_sequence;
        } catch (error) {
            console.error(`[Code Universe] Error loading language ${langKey}:`, error);
        }
    }

    // Dropdown change event
    langSelect.addEventListener('change', (e) => {
        const selectedValue = e.target.value;
        console.log(`[Dropdown] Selected value changed to: ${selectedValue}`);
        loadLanguageDetails(selectedValue);
    });

    // Retro Terminal Simulator
    async function runTerminalSimulation() {
        if (isTerminalRunning || !currentLanguage) return;
        isTerminalRunning = true;
        
        // Disable Run Button UI
        runBtn.disabled = true;
        runBtn.innerHTML = `<span class="icon">⌛</span> Running...`;
        
        // Reset Terminal screen with clean slate
        terminalScreen.innerHTML = '';
        
        // Create dynamic command line output
        const cmdRow = document.createElement('div');
        cmdRow.className = 'terminal-row prompt-row';
        cmdRow.innerHTML = `<span class="prompt-symbol">$</span><span class="cmd-text"></span><span class="cursor"></span>`;
        terminalScreen.appendChild(cmdRow);
        
        const cmdTextEl = cmdRow.querySelector('.cmd-text');
        const cmdTargetText = activeTerminalSequence[0].text; // The input command e.g. "python main.py"
        
        // 1. Simulating Keypress Typing for Command
        for (let i = 0; i < cmdTargetText.length; i++) {
            await delay(50 + Math.random() * 50); // randomized keypress intervals
            cmdTextEl.textContent += cmdTargetText[i];
            terminalScreen.scrollTop = terminalScreen.scrollHeight;
        }
        
        // Remove cursor blinking on command line after typing finishes
        cmdRow.querySelector('.cursor').remove();
        
        // 2. Play out the rest of the compilation & execution logs
        for (let i = 1; i < activeTerminalSequence.length; i++) {
            const log = activeTerminalSequence[i];
            
            // Add slight wait times to simulate real processing delays
            if (log.type === 'info') {
                await delay(300 + Math.random() * 300);
            } else if (log.type === 'success') {
                await delay(400);
            } else {
                await delay(200);
            }
            
            const logRow = document.createElement('div');
            logRow.className = `terminal-row ${log.type}`;
            logRow.textContent = log.text;
            terminalScreen.appendChild(logRow);
            
            terminalScreen.scrollTop = terminalScreen.scrollHeight;
        }
        
        // Add final input prompt with blinking cursor back
        const endPromptRow = document.createElement('div');
        endPromptRow.className = 'terminal-row prompt-row';
        endPromptRow.innerHTML = `<span class="prompt-symbol">$</span><span class="cursor"></span>`;
        terminalScreen.appendChild(endPromptRow);
        terminalScreen.scrollTop = terminalScreen.scrollHeight;
        
        // Re-enable Run Button
        runBtn.disabled = false;
        runBtn.innerHTML = `<span class="icon">▶</span> Run Code`;
        isTerminalRunning = false;
    }

    // Click handler for Run Code
    runBtn.addEventListener('click', runTerminalSimulation);

    // Clear Terminal button handler
    clearTerminalBtn.addEventListener('click', () => {
        if (isTerminalRunning) return;
        terminalScreen.innerHTML = `
            <div class="terminal-row system-msg">Terminal reset. Ready for execution.</div>
            <div class="terminal-row prompt-row"><span class="prompt-symbol">$</span><span class="cursor"></span></div>
        `;
    });

    // Helper Delay function (Promises)
    function delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // ----------------------------------------------------
    // C. GLOBAL GREETINGS (Tab 2 Backend API Integration)
    // ----------------------------------------------------
    let greetingsList = [];

    async function initGreetings() {
        try {
            const response = await fetch('/api/greetings');
            greetingsList = await response.json();
            
            greetingsGrid.innerHTML = '';
            greetingsList.forEach((greet, index) => {
                const tile = document.createElement('div');
                tile.className = `greeting-tile ${index === 0 ? 'active' : ''}`;
                tile.innerHTML = `
                    <div class="tile-flag">${greet.flag}</div>
                    <div class="tile-lang">${greet.lang}</div>
                `;
                
                tile.addEventListener('click', () => {
                    // Update active tile design
                    document.querySelectorAll('.greeting-tile').forEach(t => t.classList.remove('active'));
                    tile.classList.add('active');
                    
                    // Display detail elements
                    updateGreetingDetail(greet);
                });
                
                greetingsGrid.appendChild(tile);
            });
            
            // Set initial display
            if (greetingsList.length > 0) {
                updateGreetingDetail(greetingsList[0]);
            }
        } catch (error) {
            console.error('Error fetching greetings list:', error);
        }
    }

    function updateGreetingDetail(greet) {
        detailFlag.textContent = greet.flag;
        detailText.textContent = greet.text;
        detailPhonetic.textContent = greet.phonetic;
        detailLang.textContent = greet.lang;
        detailFactText.textContent = greet.fact;
        
        // Keep tracking the current active text for audio narration
        pronunciationBox.dataset.text = greet.text;
        pronunciationBox.dataset.lang = greet.lang;
    }

    // Speech synthesis voice narration trigger
    function speakGreeting() {
        const text = pronunciationBox.dataset.text;
        const langName = pronunciationBox.dataset.lang;
        
        if (!text || !window.speechSynthesis) {
            alert("Speech synthesis is not supported on this browser context.");
            return;
        }

        // Stop any currently speaking voices
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Map language name to standard speech locale tags
        const localeMapping = {
            "English": "en-US",
            "Spanish": "es-ES",
            "Japanese": "ja-JP",
            "Hindi": "hi-IN",
            "French": "fr-FR",
            "Arabic": "ar-SA"
        };
        
        const selectedLang = localeMapping[langName] || 'en-US';
        utterance.lang = selectedLang;
        
        // Try to locate a suitable voice registered on the local computer system
        const voices = window.speechSynthesis.getVoices();
        const matchingVoice = voices.find(v => v.lang.startsWith(selectedLang));
        if (matchingVoice) {
            utterance.voice = matchingVoice;
        }
        
        // Visual indicator on audio icon
        speakBtn.style.transform = "scale(1.2)";
        speakBtn.style.color = "var(--neon-green)";
        
        utterance.onend = () => {
            speakBtn.style.transform = "none";
            speakBtn.style.color = "var(--neon-cyan)";
        };
        
        utterance.onerror = () => {
            speakBtn.style.transform = "none";
            speakBtn.style.color = "var(--neon-cyan)";
        };

        window.speechSynthesis.speak(utterance);
    }

    // Add audio click handlers
    speakBtn.addEventListener('click', speakGreeting);
    pronunciationBox.addEventListener('click', speakGreeting);
    
    // Required to trigger loading voices on Chrome browsers
    if (window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => {};
    }

    // ----------------------------------------------------
    // D. DOCKER SHIPYARD (Tab 3 Backend API Integration)
    // ----------------------------------------------------
    async function initDockerShipyard() {
        try {
            const response = await fetch('/api/docker-steps');
            const steps = await response.json();
            
            dockerStepsContainer.innerHTML = '';
            steps.forEach((step, index) => {
                const row = document.createElement('div');
                row.className = `docker-step-row ${index === 0 ? 'active' : ''}`;
                
                // Construct formatted code view with highlighted instruction verbs
                const codeLines = step.instruction.split('\n');
                let formattedCodeHtml = '';
                
                codeLines.forEach((line, lIndex) => {
                    const firstWordMatch = line.match(/^([A-Z]+)\s(.*)/);
                    if (firstWordMatch) {
                        const keyword = firstWordMatch[1];
                        const remainder = firstWordMatch[2];
                        formattedCodeHtml += `<span class="instruction-keyword">${keyword}</span> ${escapeHtml(remainder)}`;
                    } else {
                        formattedCodeHtml += escapeHtml(line);
                    }
                    if (lIndex < codeLines.length - 1) formattedCodeHtml += '\n';
                });

                row.innerHTML = `
                    <div class="step-num-col">${index + 1}</div>
                    <div class="step-code-col">${formattedCodeHtml}</div>
                `;
                
                row.addEventListener('click', () => {
                    // Update rows styling
                    document.querySelectorAll('.docker-step-row').forEach(r => r.classList.remove('active'));
                    row.classList.add('active');
                    
                    // Update explainer contents
                    explainIcon.textContent = step.icon;
                    explainTitle.textContent = step.title;
                    explainDesc.textContent = step.desc;
                });
                
                dockerStepsContainer.appendChild(row);
                
                // Set initial step detail display
                if (index === 0) {
                    explainIcon.textContent = step.icon;
                    explainTitle.textContent = step.title;
                    explainDesc.textContent = step.desc;
                }
            });
        } catch (error) {
            console.error('Error fetching Docker steps:', error);
        }
    }

    // Helper utility to safely escape HTML special characters
    function escapeHtml(unsafe) {
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }

    // ----------------------------------------------------
    // E. INITS ON PAGE LOAD
    // ----------------------------------------------------
    initLanguages();
    initGreetings();
    initDockerShipyard();
});

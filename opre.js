let isRun = false;
let input;

// ================= CONFIG =================
const DEEPSEEK_API_KEY = "Ide ird a DEEPSEAK api kulcsod"; 
// ==========================================

function run() {
    if (document.getElementById("searchInput")) return;

    input = document.createElement("input");
    input.setAttribute("type", "text");
    input.setAttribute("id", "searchInput");
    input.style.width = "100%";
    input.style.padding = "8px";
    input.style.fontSize = "16px";
    input.style.zIndex = "999999";
    input.style.background = "#fff";
    input.style.color = "#000";
    input.style.boxSizing = "border-box"; // Hogy a padding ne növelje meg a 100% szélességet
    input.style.display = "none"; // Kicserélve: alapértelmezetten ne foglaljon helyet!

    // Enter gomb figyelése az input mezőben (2-es módhoz)
    input.addEventListener("keydown", function(e) {
        if (e.key === "Enter") {
            e.preventDefault();
            if (input.value.trim()) {
                askDeepSeek(input.value);
            }
        }
    });

    const submitBtns = document.getElementsByClassName("submitbtns");
    if (submitBtns.length > 0) {
        submitBtns[0].appendChild(input);
    } else {
        input.style.position = "fixed";
        input.style.top = "0";
        input.style.left = "0";
        document.body.prepend(input);
    }
}

// Fő billentyűzet figyelő
document.addEventListener("keydown", function(event) {
    
    // 0 -> Kikapcsol mindent
    if (event.key === "0") {
        isRun = false;
        if (input) {
            input.style.display = "none"; // visibility helyett display
            input.value = "";
        }
        return;
    }

    // 1 -> Bekapcsolja a működést, de semmi sem jelenik meg
    if (event.key === "1") {
        isRun = true;
        if (!document.getElementById("searchInput")) {
            run();
        }
        if (input) {
            input.style.display = "none"; // visibility helyett display
        }
        return;
    }

    // Ha nincs bekapcsolva az 1-essel, a többi gomb ne csináljon semmit
    if (!isRun) return;

    // 2 -> Megjeleníti az inputot, lehet írni neki, Enterrel küldi
    if (event.key === "2") {
        if (!document.getElementById("searchInput")) {
            run();
        }
        input.style.display = "block"; // visibility helyett display
        input.focus();
    } 
    
    // 3 -> Nem hoz be semmit, háttérben megjelöli a választ vagy beírja a szövegmezőbe
    else if (event.key === "3") {
        if (input) input.style.display = "none"; // visibility helyett display
        
        const qtextElements = document.querySelectorAll('.qtext');
        if (qtextElements.length > 0) {
            const currentQue = qtextElements[qtextElements.length - 1].closest('.que');
            const question = qtextElements[qtextElements.length - 1].textContent.trim();
            
            let optionsText = "";
            let answerNodes = [];
            let textInputs = [];

            if (currentQue) {
                // Rádiógombok / checkboxok keresése
                answerNodes = currentQue.querySelectorAll('.answer div, .answer label, .answer r0, .answer r1');
                if (answerNodes.length === 0) {
                    answerNodes = currentQue.querySelectorAll('.answer input[type="radio"], .answer input[type="checkbox"]');
                }

                answerNodes.forEach((node, index) => {
                    const text = node.textContent.trim();
                    if (text) {
                        optionsText += `\n${index + 1}. ${text}`;
                    }
                });

                // Szöveges beviteli mezők keresése
                textInputs = currentQue.querySelectorAll('input[type="text"], textarea');
            }

            const promptText = question + optionsText;
            askDeepSeekSilent(promptText, answerNodes, textInputs);
        }
    }
});

// DeepSeek hívás a 2-es gombhoz (kiírja az input mezőbe)
function askDeepSeek(promptText) {
    input.value = "Keresés DeepSeek-nél...";
    callAPI(promptText, (aiAnswer) => {
        input.value = "AI válasz: " + aiAnswer;
    });
}

// Csendes DeepSeek hívás a 3-as gombhoz
function askDeepSeekSilent(promptText, answerNodes, textInputs) {
    callAPI(promptText, (aiAnswer) => {
        if (answerNodes && answerNodes.length > 0) {
            autoSelectAnswer(aiAnswer, answerNodes);
        }
        if (textInputs && textInputs.length > 0) {
            textInputs.forEach(inputField => {
                inputField.value = aiAnswer;
                inputField.dispatchEvent(new Event('input', { bubbles: true }));
                inputField.dispatchEvent(new Event('change', { bubbles: true }));
            });
        }
    });
}

// Közös API kezelő
function callAPI(promptText, callback) {
    const data = {
        model: "deepseek-chat",
        messages: [
            {
                role: "system", 
                content: "Te egy tesztkitöltő asszisztens vagy. Kapsz egy kérdést és opciókat (ha vannak). A feladatod kiválasztani vagy megadni a helyes választ. Ha opciók vannak, add vissza a sorszámot vagy a pontos szöveget. Ha szöveges válasz kell, add vissza magát a választ. KIZÁRÓLAG a választ add vissza, semmi magyarázatot!"
            },
            {
                role: "user", 
                content: promptText
            }
        ],
        stream: false
    };

    fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${DEEPSEEK_API_KEY}`
        },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(data => {
        if (data.choices && data.choices.length > 0) {
            const aiAnswer = data.choices[0].message.content.trim();
            callback(aiAnswer);
        } else {
            if (input && input.style.display === "block") {
                input.value = "Hiba: Nem érkezett válasz.";
            }
        }
    })
    .catch(error => {
        console.error("API Hiba:", error);
        if (input && input.style.display === "block") {
            input.value = "Hiba történt a hívás során.";
        }
    });
}

// Automatikus kijelölő rádiógombokhoz/checkboxokhoz
function autoSelectAnswer(aiText, answerNodes) {
    const cleanAiText = aiText.toLowerCase().trim();

    answerNodes.forEach((node, index) => {
        const nodeText = node.textContent.toLowerCase().trim();
        const optionNumber = (index + 1).toString();

        if (
            nodeText.includes(cleanAiText) || 
            cleanAiText.includes(nodeText) || 
            cleanAiText === optionNumber
        ) {
            const radioOrCheckbox = node.querySelector('input[type="radio"], input[type="checkbox"]') 
                                 || node.closest('div, li, label')?.querySelector('input[type="radio"], input[type="checkbox"]');
            
            if (radioOrCheckbox) {
                radioOrCheckbox.click();
            } else {
                node.click();
            }
        }
    });
}
const CUSTOM_MESSAGE = "Dziękuję za wszystkie wspólne chwile ♡";
const QUIZ_QUESTIONS = [
    {
        question: "Kiedy zaczęła się nasza wspólna historia?",
        answers: [
            "11 października 2026",
            "11 listopada 2026",
            "1 października 2026"
        ],
        correct: 0
    },
    {
        question: "Co sprawia, że każdy dzień jest lepszy?",
        answers: [
         "Ulubiona gra",
         "Wspólny czas",
         "Dużo snu"
],
correct: 1
    },
    {
       question: "Co nigdy nam się nie znudzi?",
answers: [
    "Spędzanie razem czasu",
    "Rozmowy o wszystkim i o niczym",
    "Obie rzeczy"
],
correct: 2
    },
    {
       question: "Gdzie bym chiała ciągle być?",
     answers: [
    "W domu",
    "W szkole",
    "Przy tobie"
],
correct: 2
    },
    {
        question: "Co dopiero przed nami?",
        answers: [
            "Więcej wspomnień",
            "Koniec ",
            "Brak przyszłości"
        ],
        correct: 0
    }
];

// ==========================================
// ZMIENNE GLOBALNE
// ==========================================

const $ = (id) => document.getElementById(id);

const screens = [...document.querySelectorAll(".screen")];

let totalScore = 0;

let heartScore = 0;
let seconds = 20;

let heartInterval = null;
let timerInterval = null;

let quizIndex = 0;
let quizScore = 0;

let memoryFirst = null;
let memoryLock = false;
let matchedPairs = 0;

// ==========================================
// ZMIANA EKRANÓW
// ==========================================

function showScreen(id) {

    screens.forEach(screen => {
        screen.classList.toggle(
            "active",
            screen.id === id
        );
    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// ==========================================
// PUNKTACJA
// ==========================================

function addPoints(points) {

    totalScore += points;

    $("menuScore").textContent = totalScore;

    $("finalScore").textContent = totalScore;
}

// ==========================================
// MENU GŁÓWNE
// ==========================================

$("startBtn").addEventListener("click", () => {
    showScreen("menu");
});

document.querySelectorAll(".back-menu").forEach(button => {

    button.addEventListener("click", () => {
        showScreen("menu");
    });

});

document.querySelector(".back-home").addEventListener("click", () => {
    showScreen("home");
});

// ==========================================
// WYBIERANIE POZIOMÓW
// ==========================================

document.querySelectorAll(".level-card").forEach(button => {

    button.addEventListener("click", () => {

        const level = button.dataset.level;

        showScreen(level);

        if (level === "quiz") {
            startQuiz();
        }

        if (level === "memory") {
            resetMemory();
        }

    });

});

// ==========================================
// MINI GRA 1 — ŁAPANIE SERC
// ==========================================




function addPoints(points) {

    totalScore += points;

    // Aktualizacja punktów wyświetlanych na górze
    $("menuScore").textContent = totalScore;

    // Aktualizacja wyniku na ekranie końcowym
    $("finalScore").textContent = totalScore;

}


// Uruchamianie gry

$("heartStart").addEventListener("click", startHeartRound);


function startHeartRound() {

    clearInterval(heartInterval);
    clearInterval(timerInterval);

    heartScore = 0;
    seconds = 20;

    $("heartScore").textContent = "0";
    $("timer").textContent = seconds;
    $("heartFeedback").textContent = "Złap je!!!";
    $("heartField").innerHTML = "";

    $("heartStart").disabled = true;


    // Pojawianie się serduszek

    heartInterval = setInterval(() => {

        const field = $("heartField");
        const heart = document.createElement("button");

        heart.className = "catch-heart";
        heart.type = "button";
        heart.textContent = Math.random() > 0.25 ? "♥" : "♡";

        heart.setAttribute("aria-label", "Złap serce");

        heart.style.left = `${4 + Math.random() * 88}%`;
        heart.style.top = `${5 + Math.random() * 78}%`;

        heart.addEventListener("click", () => {

            if (!heart.isConnected) return;

            heartScore++;

            $("heartScore").textContent = heartScore;

            heart.remove();

        });

        field.appendChild(heart);

        setTimeout(() => {
            heart.remove();
        }, 1150);

    }, 420);


    // Odliczanie czasu

    timerInterval = setInterval(() => {

        seconds--;

        $("timer").textContent = seconds;

        if (seconds <= 0) {

            clearInterval(heartInterval);
            clearInterval(timerInterval);

            $("heartStart").disabled = false;


            // 1 serce = 2 punkty

            const points = heartScore * 2;


            // Aktualizacja najlepszego wyniku złapanych serc

            const previousBest =
                Number($("heartBest").textContent) || 0;

            if (heartScore > previousBest) {
                $("heartBest").textContent = heartScore;
            }


            // Dodanie zdobytych punktów

            addPoints(points);


            // Komunikat po zakończeniu rundy

            $("heartField").innerHTML =
                '<p class="field-hint">Runda skończona! ♡</p>';

            $("heartFeedback").textContent =
                `Złapano ${heartScore} serc! Zdobyto ${points} punktów. ♡`;

        }

    }, 1000);

}




// ==========================================
// MINI GRA 2 — QUIZ
// ==========================================


function startQuiz() {
    quizIndex = 0;
    quizScore = 0;
    renderQuestion();
}

function renderQuestion() {
    const q = QUIZ_QUESTIONS[quizIndex];

    $("questionCount").textContent =
        `PYTANIE ${quizIndex + 1} / ${QUIZ_QUESTIONS.length}`;

    $("questionText").textContent = q.question;

    $("quizProgress").style.width =
        `${(quizIndex / QUIZ_QUESTIONS.length) * 100}%`;

    $("answers").innerHTML = "";
    $("quizFeedback").textContent = "";

    $("nextQuestion").classList.add("hidden");

    q.answers.forEach((answer, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "answer-btn";
        button.textContent = answer;

        button.addEventListener("click", () => {
            chooseAnswer(index);
        });

        $("answers").appendChild(button);
    });
}

function chooseAnswer(index) {
    const q = QUIZ_QUESTIONS[quizIndex];
    const buttons = [...$("answers").children];

    buttons.forEach((button, i) => {
        button.disabled = true;

        if (i === q.correct) {
            button.classList.add("correct");
        } else if (i === index) {
            button.classList.add("wrong");
        }
    });

    if (index === q.correct) {
        quizScore += 10;
        $("quizFeedback").textContent = "Prawidłowo! Jesteś super ♡";
    } else {
        $("quizFeedback").textContent = "Niestety nie, ale byłeś blisko";
    }

    $("nextQuestion").textContent =
        quizIndex === QUIZ_QUESTIONS.length - 1
            ? "ZAKOŃCZ QUIZ →"
            : "NASTĘPNE PYTANIE →";

    $("nextQuestion").classList.remove("hidden");
}

$("nextQuestion").addEventListener("click", () => {
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
        quizIndex++;
        renderQuestion();
        return;
    }

    addPoints(quizScore);

    $("quizProgress").style.width = "100%";
    $("questionCount").textContent = "QUIZ SKOŃCZONY ♡";

    $("questionText").textContent =
        `Osiągnałeś ${quizScore} / ${QUIZ_QUESTIONS.length * 10}! punktów`;

    $("answers").innerHTML = "";

    $("quizFeedback").textContent =
        "Dzieki za zagranie w quiz ♡";

    $("nextQuestion").classList.add("hidden");
});


// ==========================================
// MINI GRA 3 — MEMORY MATCH
// ==========================================

function resetMemory() {

    const symbols = [
        "♥",
        "✦",
        "☾",
        "★",
        "♡",
        "♬"
    ];

    const cards = [
        ...symbols,
        ...symbols
    ].sort(() => Math.random() - 0.5);

    memoryFirst = null;

    memoryLock = false;

    matchedPairs = 0;

    $("pairsFound").textContent = "0";

    $("memoryFeedback").textContent = "Wybierz dwie karty.";

    $("memoryGrid").innerHTML = "";

    cards.forEach((symbol, index) => {

        const button = document.createElement("button");

        button.className = "memory-card";

        button.textContent = "?";

        button.dataset.symbol = symbol;

        button.setAttribute(
            "aria-label",
            `Card ${index + 1}`
        );

        button.addEventListener("click", () => {
            flipCard(button);
        });

        $("memoryGrid").appendChild(button);

    });

}

function flipCard(card) {

    if (
        memoryLock ||
        card.classList.contains("flipped") ||
        card.classList.contains("matched")
    ) {
        return;
    }

    card.classList.add("flipped");

    card.textContent = card.dataset.symbol;

    if (!memoryFirst) {

        memoryFirst = card;
        return;
    }
    const first = memoryFirst;
    memoryFirst = null;
    if (first.dataset.symbol === card.dataset.symbol) {
        first.classList.add("matched");
        card.classList.add("matched");
        matchedPairs++;
        $("pairsFound").textContent = matchedPairs;
        if (matchedPairs === 6) {
            addPoints(60);
            $("memoryFeedback").textContent =
                "Wszystkie pary znalezione! +60 punktów ♡";
        } else {
            $("memoryFeedback").textContent =
                "Nie poddawaj sieeee.";
        }
    } else {
        memoryLock = true;
        $("memoryFeedback").textContent =
            "są różne :( spróbuj ponownie !";
        setTimeout(() => {
            first.classList.remove("flipped");
            card.classList.remove("flipped");
            first.textContent = "?";
            card.textContent = "?";
            memoryLock = false;
        }, 750);
    }
}

$("resetMemory").addEventListener("click", resetMemory);
// ==========================================

// ==========================================
// GALERIA ZDJĘĆ - ZAPIS NA SERWERZE
// ==========================================

// Wyświetlanie zdjęć
function displayPhotos(photos) {

    const grid = $("photoGrid");

    grid.innerHTML = "";

    if (!photos || photos.length === 0) {
        grid.innerHTML = `
            <div class="empty-gallery">
                Galeria jest jeszcze pusta ♡
            </div>
        `;
        return;
    }

    photos.forEach(photo => {

        const image = document.createElement("img");

        image.alt = "A memory";
        image.src = photo;

        grid.appendChild(image);

    });
}


// Pobieranie zdjęć po wejściu na stronę
async function loadPhotos() {

    try {

        const response = await fetch("photos.php");

        if (!response.ok) throw new Error("Błąd pobierania");

        const photos = await response.json();

        displayPhotos(photos);

    } catch (error) {

        console.error("Nie udało się pobrać galerii:", error);

    }

}


// Dodawanie zdjęć
$("photoInput").addEventListener("change", async (event) => {

    const files = [...event.target.files].filter(file =>
        file.type.startsWith("image/")
    );

    if (!files.length) return;

    const formData = new FormData();

    files.forEach(file => {
        formData.append("photos[]", file);
    });

    try {

        const response = await fetch("photos.php", {
            method: "POST",
            body: formData
        });

        if (!response.ok) throw new Error("Błąd wysyłania");

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.error || "Nie udało się zapisać zdjęć.");
        }

        displayPhotos(result.photos);

    } catch (error) {

        alert("Nie udało się zapisać zdjęć. Sprawdź serwer.");
        console.error(error);

    }

    event.target.value = "";

});


// Automatyczne ładowanie galerii
loadPhotos();


// ==========================================
// EKRAN KOŃCOWY
// ==========================================

$("customMessage").textContent = hej;

// ==========================================
// ZAPIS WYNIKU PRZEZ PHP
// ==========================================

$("saveScore").addEventListener("click", async () => {

    const status = $("saveStatus");

    try {

        const response = await fetch("save.php", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                player: "vxdka",

                partner: "varle",

                score: totalScore

            })

        });

        if (!response.ok) {
            throw new Error("Save endpoint unavailable");
        }

        const data = await response.json();

        status.textContent =
            data.message || "punkty zapisane!";

    } catch (error) {

        status.textContent =
            "PHP save is unavailable here. Your score is still shown above.";

    }

});

// ==========================================
// PONOWNA GRA
// ==========================================

$("playAgain").addEventListener("click", () => {

    totalScore = 0;

    $("menuScore").textContent = "0";

    $("finalScore").textContent = "0";

    $("heartScore").textContent = "0";

    $("heartFeedback").textContent = "";

    showScreen("menu");

});

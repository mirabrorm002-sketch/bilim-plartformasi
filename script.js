
/* =====================================
   BILIM PLATFORMASI
   PREZIDENT MAKTABIGA TAYYORGARLIK
   MASHQLAR VA TESTLAR TIZIMI
===================================== */

let exerciseActive = false;
let exerciseType = "Mashq";
let exerciseReturnScreen = "homeScreen";

let exerciseQuestions = [];
let currentQuestion = 0;
let score = 0;
let correctCount = 0;
let earnedXP = 0;

let selectedGrade = 1;
let selectedDifficulty = "Oson";
let selectedVariant = 1;

let answerLocked = false;


/* =====================================
   YORDAMCHI FUNKSIYALAR
===================================== */

function randomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = randomNumber(0, i);
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

function makeQuestion(question, answer, wrongAnswers, explanation) {
    const correct = String(answer);
    const options = new Set([correct]);

    wrongAnswers.forEach(item => {
        if (String(item) !== correct && options.size < 4) {
            options.add(String(item));
        }
    });

    let attempts = 0;

    while (options.size < 4 && attempts < 100) {
        attempts++;

        if (!isNaN(Number(answer))) {
            const wrong = Number(answer) + randomNumber(-10, 10);

            if (wrong >= 0 && wrong !== Number(answer)) {
                options.add(String(wrong));
            }
        } else {
            options.add("Aniqlab bo‘lmaydi");
        }
    }

    return {
        question,
        answer: correct,
        options: shuffleArray(Array.from(options)),
        explanation
    };
}


/* =====================================
   QIYINLIK SOZLAMALARI
===================================== */

function getDifficultyLevel() {
    if (selectedDifficulty === "Oson") return 1;
    if (selectedDifficulty === "Qiyin") return 3;
    return 2;
}


/* =====================================
   1. ARIFMETIK MASALALAR
===================================== */

function generateArithmeticQuestion() {
    const grade = Number(selectedGrade);
    const difficulty = getDifficultyLevel();

    let max = grade * 15 + difficulty * 10;

    if (grade === 1) max = 20 + difficulty * 5;
    if (grade === 2) max = 50 + difficulty * 15;
    if (grade === 3) max = 100 + difficulty * 30;
    if (grade === 4) max = 200 + difficulty * 100;

    let a = randomNumber(5, max);
    let b = randomNumber(2, Math.max(3, Math.floor(max / 2)));

    // 1-sinf
    if (grade === 1) {
        const operation = randomNumber(0, 1);

        if (operation === 0) {
            return makeQuestion(
                `${a} + ${b} = ?`,
                a + b,
                [a + b + 1, a + b - 1, a + b + 2],
                `${a} ga ${b} ni qo‘shamiz.`
            );
        }

        if (a < b) [a, b] = [b, a];

        return makeQuestion(
            `${a} - ${b} = ?`,
            a - b,
            [a - b + 1, a - b + 2, a - b - 1],
            `${a} dan ${b} ni ayiramiz.`
        );
    }

    // 2-sinf
    if (grade === 2) {
        const operation = randomNumber(0, 2);

        if (operation === 0) {
            return makeQuestion(
                `${a} + ${b} = ?`,
                a + b,
                [a + b + 2, a + b - 2, a + b + 5],
                `Yig‘indi ${a + b} ga teng.`
            );
        }

        if (operation === 1) {
            if (a < b) [a, b] = [b, a];

            return makeQuestion(
                `${a} - ${b} = ?`,
                a - b,
                [a - b + 2, a - b - 2, a - b + 5],
                `Ayirma ${a - b} ga teng.`
            );
        }

        a = randomNumber(2, 10);
        b = randomNumber(2, 10);

        return makeQuestion(
            `${a} × ${b} = ?`,
            a * b,
            [a * b + 2, a * b - 2, a * b + 5],
            `Ko‘paytma ${a * b} ga teng.`
        );
    }

    // 3-4-sinflar
    const operation = randomNumber(0, 3);

    if (operation === 0) {
        return makeQuestion(
            `${a} + ${b} = ?`,
            a + b,
            [a + b + 5, a + b - 5, a + b + 10],
            `Yig‘indi ${a + b} ga teng.`
        );
    }

    if (operation === 1) {
        if (a < b) [a, b] = [b, a];

        return makeQuestion(
            `${a} - ${b} = ?`,
            a - b,
            [a - b + 5, a - b - 5, a - b + 10],
            `Ayirma ${a - b} ga teng.`
        );
    }

    if (operation === 2) {
        a = randomNumber(3, grade * 5 + difficulty * 3);
        b = randomNumber(3, 12);

        return makeQuestion(
            `${a} × ${b} = ?`,
            a * b,
            [a * b + 5, a * b - 5, a * b + 10],
            `Ko‘paytma ${a * b} ga teng.`
        );
    }

    b = randomNumber(2, 12);
    const answer = randomNumber(2, grade * 10);
    a = b * answer;

    return makeQuestion(
        `${a} ÷ ${b} = ?`,
        answer,
        [answer + 2, answer - 2, answer + 5],
        `Bo‘lish natijasi ${answer} ga teng.`
    );
}


/* =====================================
   2. SONLI QONUNIYATLAR
===================================== */

function generateSequenceQuestion() {
    const grade = Number(selectedGrade);
    const difficulty = getDifficultyLevel();

    let start = randomNumber(1, grade * 5 + 5);
    let step = randomNumber(2, grade * 2 + difficulty * 2);

    let sequence = [];
    let answer;

    const type = randomNumber(0, grade >= 3 ? 2 : 1);

    if (type === 0) {
        for (let i = 0; i < 4; i++) {
            sequence.push(start + step * i);
        }

        answer = start + step * 4;

        return makeQuestion(
            `Ketma-ketlikni davom ettiring:\n${sequence.join(", ")}, ?`,
            answer,
            [answer + step, answer - step, answer + 2],
            `Har safar ${step} qo‘shilmoqda.`
        );
    }

    if (type === 1) {
        start = randomNumber(30, 100 + grade * 30);
        step = randomNumber(2, 10);

        for (let i = 0; i < 4; i++) {
            sequence.push(start - step * i);
        }

        answer = start - step * 4;

        return makeQuestion(
            `Qonuniyatni toping:\n${sequence.join(", ")}, ?`,
            answer,
            [answer - step, answer + step, answer - 2],
            `Har safar ${step} ayirilmoqda.`
        );
    }

    start = randomNumber(1, 5);
    const multiplier = randomNumber(2, 3);

    for (let i = 0; i < 4; i++) {
        sequence.push(start * Math.pow(multiplier, i));
    }

    answer = start * Math.pow(multiplier, 4);

    return makeQuestion(
        `Sonlar qatoridagi keyingi sonni toping:\n${sequence.join(", ")}, ?`,
        answer,
        [answer + multiplier, answer - multiplier, answer * 2],
        `Har bir son ${multiplier} ga ko‘paytirilmoqda.`
    );
}


/* =====================================
   3. MATNLI MASALALAR
===================================== */

function generateWordQuestion() {
    const grade = Number(selectedGrade);
    const difficulty = getDifficultyLevel();

    const names = ["Ali", "Vali", "Madina", "Aziza", "Jasur"];
    const name = names[randomNumber(0, names.length - 1)];

    if (grade === 1) {
        const first = randomNumber(3, 10);
        const second = randomNumber(2, 8);

        return makeQuestion(
            `${name}da ${first} ta qalam bor edi. Unga yana ${second} ta qalam berildi. Endi nechta qalami bor?`,
            first + second,
            [first + second + 1, first + second - 1, first + second + 2],
            `${first} + ${second} = ${first + second}.`
        );
    }

    if (grade === 2) {
        const total = randomNumber(20, 60);
        const given = randomNumber(5, total - 5);

        return makeQuestion(
            `Do‘konda ${total} ta daftar bor edi. ${given} tasi sotildi. Nechta daftar qoldi?`,
            total - given,
            [total - given + 2, total - given - 2, total - given + 5],
            `${total} - ${given} = ${total - given}.`
        );
    }

    if (grade === 3) {
        const boxes = randomNumber(3, 8);
        const each = randomNumber(4, 12);
        const extra = randomNumber(3, 15);

        return makeQuestion(
            `Har bir qutida ${each} tadan olma bor. ${boxes} ta quti bor. Yana ${extra} ta olma qo‘shildi. Jami nechta olma bo‘ldi?`,
            boxes * each + extra,
            [boxes * each + extra + 2, boxes * each - extra, boxes * each + extra - 2],
            `${boxes} × ${each} + ${extra} = ${boxes * each + extra}.`
        );
    }

    const students = randomNumber(20, 40);
    const boys = randomNumber(10, students - 5);
    const groups = randomNumber(2, 5);

    const answer = (students + boys) * groups;

    return makeQuestion(
        `Bir guruhda ${students} nafar o‘quvchi bor. Ikkinchi guruhda ulardan ${boys} nafarga ko‘p o‘quvchi bor. Ikkala guruhda jami nechta o‘quvchi bor?`,
        students + (students + boys),
        [
            students + boys,
            students + boys + 2,
            students + boys - 2
        ],
        `${students} + ${students + boys} = ${students + students + boys}.`
    );
}


/* =====================================
   4. MANTIQIY SAVOLLAR
===================================== */

function generateLogicQuestion() {
    const grade = Number(selectedGrade);
    const type = randomNumber(0, 2);

    if (type === 0) {
        const animals = randomNumber(3, 8);
        const legs = animals * 4;

        return makeQuestion(
            `Fermerda ${animals} ta quyon bor. Ularning jami nechta oyog‘i bor?`,
            legs,
            [legs + 2, legs - 2, legs + 4],
            `Har bir quyonning 4 ta oyog‘i bor: ${animals} × 4 = ${legs}.`
        );
    }

    if (type === 1) {
        const a = randomNumber(2, 10);
        const b = a + randomNumber(2, 5);
        const c = b + randomNumber(2, 5);

        return makeQuestion(
            `Ali Valiga qaraganda balandroq. Vali esa Jasurdan balandroq. Eng past bo‘yli kim?`,
            "Jasur",
            ["Ali", "Vali", "Aniqlab bo‘lmaydi"],
            `Ali > Vali > Jasur. Demak, eng pasti Jasur.`
        );
    }

    const apples = randomNumber(10, 30);
    const shared = randomNumber(2, 5);
    const remaining = apples - shared * 2;

    return makeQuestion(
        `Savatda ${apples} ta olma bor. ${shared} nafar bola 2 tadan olma oldi. Savatda nechta olma qoldi?`,
        remaining,
        [remaining + 2, remaining - 2, remaining + 4],
        `${apples} - (${shared} × 2) = ${remaining}.`
    );
}


/* =====================================
   5. GEOMETRIK SAVOLLAR
===================================== */

function generateGeometryQuestion() {
    const grade = Number(selectedGrade);

    if (grade === 1) {
        const sides = randomNumber(3, 5);

        return makeQuestion(
            `Uchburchakning nechta tomoni bor?`,
            3,
            [2, 4, 5],
            `Uchburchakning 3 ta tomoni bor.`
        );
    }

    if (grade === 2) {
        const sides = randomNumber(4, 8);

        return makeQuestion(
            `Kvadratning nechta burchagi bor?`,
            4,
            [3, 5, 6],
            `Kvadratning 4 ta burchagi bor.`
        );
    }

    if (grade === 3) {
        const side = randomNumber(3, 15);
        const perimeter = side * 4;

        return makeQuestion(
            `Kvadratning bir tomoni ${side} sm. Uning perimetri necha sm?`,
            perimeter,
            [perimeter + 2, perimeter - 2, perimeter + 4],
            `Perimetr = ${side} × 4 = ${perimeter} sm.`
        );
    }

    const length = randomNumber(5, 20);
    const width = randomNumber(3, 15);
    const perimeter = 2 * (length + width);

    return makeQuestion(
        `To‘g‘ri to‘rtburchakning uzunligi ${length} sm, eni ${width} sm. Perimetrini toping.`,
        perimeter,
        [perimeter + 2, perimeter - 2, perimeter + 4],
        `P = 2 × (${length} + ${width}) = ${perimeter} sm.`
    );
}


/* =====================================
   6. YASHIRIN SONNI TOPISH
===================================== */

function generateMissingNumberQuestion() {
    const grade = Number(selectedGrade);

    const a = randomNumber(5, grade * 10 + 10);
    const b = randomNumber(2, grade * 5 + 5);

    if (randomNumber(0, 1) === 0) {
        return makeQuestion(
            `${a} + ? = ${a + b}`,
            b,
            [b + 1, b + 2, b + 3],
            `${a + b} - ${a} = ${b}.`
        );
    }

    return makeQuestion(
        `? - ${b} = ${a}`,
        a + b,
        [a + b + 1, a + b - 1, a + b + 2],
        `${a} + ${b} = ${a + b}.`
    );
}


/* =====================================
   SAVOL TURINI TANLASH
===================================== */

function generateQuestion() {
    const grade = Number(selectedGrade);
    const difficulty = getDifficultyLevel();

    let types = [
        "arithmetic",
        "sequence",
        "word",
        "logic",
        "geometry",
        "missing"
    ];

    // Har bir sinfga mos murakkablik
    if (grade === 1) {
        types = [
            "arithmetic",
            "sequence",
            "word",
            "logic",
            "geometry"
        ];
    }

    if (grade === 2) {
        types = [
            "arithmetic",
            "sequence",
            "word",
            "logic",
            "geometry",
            "missing"
        ];
    }

    // Qiyin darajada mantiqiy savollar ko‘proq chiqadi.
    let selectedType;

    if (difficulty === 3) {
        selectedType = types[randomNumber(0, types.length - 1)];
    } else {
        selectedType = types[randomNumber(0, types.length - 1)];
    }

    if (selectedType === "arithmetic") {
        return generateArithmeticQuestion();
    }

    if (selectedType === "sequence") {
        return generateSequenceQuestion();
    }

    if (selectedType === "word") {
        return generateWordQuestion();
    }

    if (selectedType === "logic") {
        return generateLogicQuestion();
    }

    if (selectedType === "geometry") {
        return generateGeometryQuestion();
    }

    return generateMissingNumberQuestion();
}


/* =====================================
   SAVOLLAR RO‘YXATI
===================================== */

function createQuestions(count) {
    const questions = [];

    for (let i = 0; i < count; i++) {
        questions.push(generateQuestion());
    }

    return questions;
}


/* =====================================
   SAHIFA ALMASHTIRISH
===================================== */

function openSection(sectionId) {
    if (exerciseActive && sectionId !== "exercisePanel") {
        finishExercise(true);
        return;
    }

    document.querySelectorAll(".section").forEach(section => {
        section.classList.remove("active");
    });

    const target = document.getElementById(sectionId);

    if (target) {
        target.classList.add("active");
    }

    if (sectionId === "profileScreen") {
        if (typeof loadProfile === "function") {
            loadProfile();
        }

        updateXPDisplay();
    }

    if (sectionId === "leaderboardScreen") {
        loadLeaderboard();
    }

    if (sectionId === "resultsScreen") {
        showResults();
    }
}


/* =====================================
   XP VA DARAJALAR
===================================== */

function getTotalXP() {
    return Number(localStorage.getItem("bilimXP") || 0);
}

function getPlayerLevel() {
    return Math.floor(getTotalXP() / 100) + 1;
}

async function addXP(amount) {
    const profile = getProfile();

    if (!profile.studentId) return false;

    try {
        const response = await fetch("/api/xp", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: profile.studentId,
                amount: amount
            })
        });

        const data = await response.json();

        if (!response.ok) return false;

        localStorage.setItem("bilimXP", data.xp);
        updateXPDisplay();

        return true;

    } catch (error) {
        console.error("XP xatosi:", error);
        return false;
    }
}

function updateXPDisplay() {
    const profile = document.getElementById("profileScreen");

    if (!profile) return;

    let panel = document.getElementById("xpPanel");

    if (!panel) {
        panel = document.createElement("div");
        panel.id = "xpPanel";
        panel.className = "panel";
        profile.appendChild(panel);
    }

    const xp = getTotalXP();

    panel.innerHTML = `
        <h3>⭐ Mening XP ko‘rsatkichim</h3>
        <p>XP: ${xp}</p>
        <p>Daraja: ${getPlayerLevel()}</p>
        <p>Keyingi darajagacha: ${100 - (xp % 100)} XP</p>
    `;
}


/* =====================================
   PROFILNI TEKSHIRISH
===================================== */

function checkStudentProfile() {
    const profile = getProfile();

    if (!profile.name || !profile.studentId) {
        alert("Avval profilingizni to‘ldiring va saqlang.");
        openSection("profileScreen");
        return false;
    }

    return true;
}


/* =====================================
   MASHQNI BOSHLASH
===================================== */

function startPractice() {
    if (!checkStudentProfile()) return;

    exerciseType = "Mashq";

    selectedGrade = document.getElementById("practiceGrade").value;
    selectedDifficulty = document.getElementById("practiceDifficulty").value;
    selectedVariant = document.getElementById("practiceVariant").value;

    startExercise(10);
}


/* =====================================
   TESTNI BOSHLASH
===================================== */

function startTest() {
    if (!checkStudentProfile()) return;

    exerciseType = "Test";

    selectedGrade = document.getElementById("testGrade").value;
    selectedDifficulty = document.getElementById("testDifficulty").value;
    selectedVariant = document.getElementById("testVariant").value;

    startExercise(15);
}


/* =====================================
   MASHQNI ISHGA TUSHIRISH
===================================== */

function startExercise(count) {
    exerciseReturnScreen =
        exerciseType === "Mashq"
            ? "practiceScreen"
            : "testScreen";

    exerciseQuestions = createQuestions(count);

    currentQuestion = 0;
    score = 0;
    correctCount = 0;
    earnedXP = 0;

    answerLocked = false;
    exerciseActive = true;

    document.getElementById("exerciseTitle").textContent = exerciseType;

    document.getElementById("exerciseSettings").textContent =
        `${selectedGrade}-sinf | ${selectedDifficulty} | ${selectedVariant}-variant`;

    showQuestion();

    document.querySelectorAll(".section").forEach(section => {
        section.classList.remove("active");
    });

    document.getElementById("exercisePanel").classList.add("active");
}


/* =====================================
   SAVOLNI KO‘RSATISH
===================================== */

function showQuestion() {
    if (!exerciseActive) return;

    const question = exerciseQuestions[currentQuestion];

    answerLocked = false;

    document.getElementById("questionNumber").textContent =
        `Savol ${currentQuestion + 1} / ${exerciseQuestions.length}`;

    document.getElementById("questionText").textContent =
        question.question;

    document.getElementById("answerFeedback").textContent = "";

    document.getElementById("nextQuestionButton").classList.add("hidden");

    const optionsBox = document.getElementById("answerOptions");

    optionsBox.innerHTML = "";

    question.options.forEach(option => {
        const button = document.createElement("button");

        button.className = "answer";
        button.textContent = option;

        button.onclick = () => checkAnswer(option, button);

        optionsBox.appendChild(button);
    });
}


/* =====================================
   JAVOBNI TEKSHIRISH
===================================== */

async function checkAnswer(selectedAnswer, selectedButton) {
    if (answerLocked || !exerciseActive) return;

    answerLocked = true;

    const question = exerciseQuestions[currentQuestion];

    const buttons = document.querySelectorAll(".answer");

    buttons.forEach(button => {
        button.disabled = true;

        if (String(button.textContent) === question.answer) {
            button.classList.add("correct");
        }
    });

    if (String(selectedAnswer) === question.answer) {
        score += 10;
        correctCount++;

        const earned = await addXP(10);

        if (earned) {
            earnedXP += 10;
        }

        document.getElementById("answerFeedback").textContent =
            earned
                ? `✅ To‘g‘ri! +10 ball va +10 XP\n${question.explanation}`
                : `✅ To‘g‘ri! +10 ball.\n${question.explanation}`;

    } else {
        selectedButton.classList.add("wrong");

        document.getElementById("answerFeedback").textContent =
            `❌ Noto‘g‘ri. To‘g‘ri javob: ${question.answer}\n${question.explanation}`;
    }

    document.getElementById("nextQuestionButton")
        .classList.remove("hidden");
}


/* =====================================
   KEYINGI SAVOL
===================================== */

function nextQuestion() {
    if (!exerciseActive || !answerLocked) return;

    currentQuestion++;

    if (currentQuestion >= exerciseQuestions.length) {
        finishExercise(false);
        return;
    }

    showQuestion();
}


/* =====================================
   NATIJANI SAQLASH
===================================== */

function saveExerciseResult(completed) {
    let results = [];

    try {
        results = JSON.parse(
            localStorage.getItem("masalaResults") || "[]"
        );
    } catch (error) {}

    results.unshift({
        type: exerciseType,
        grade: selectedGrade,
        difficulty: selectedDifficulty,
        variant: selectedVariant,
        score: score,
        correct: correctCount,
        total: exerciseQuestions.length,
        xp: earnedXP,
        date: new Date().toLocaleString("uz-UZ"),
        completed: completed
    });

    localStorage.setItem(
        "masalaResults",
        JSON.stringify(results)
    );

    if (typeof updateProfileStats === "function") {
        updateProfileStats();
    }
}


/* =====================================
   MASHQNI YAKUNLASH
===================================== */

function finishExercise(exited) {
    if (!exerciseActive) return;

    exerciseActive = false;

    saveExerciseResult(!exited);

    if (exited) {
        openSection(exerciseReturnScreen);
        return;
    }

    document.getElementById("finalScore").textContent =
        `${score} / ${exerciseQuestions.length * 10} ball`;

    document.getElementById("finalMessage").textContent =
        `${correctCount} ta to‘g‘ri javob, ${exerciseQuestions.length - correctCount} ta noto‘g‘ri javob.`;

    document.getElementById("finalXP").textContent =
        `To‘plangan XP: ${earnedXP}`;

    document.querySelectorAll(".section").forEach(section => {
        section.classList.remove("active");
    });

    document.getElementById("exerciseResult").classList.add("active");

    updateXPDisplay();
}


/* =====================================
   NATIJALAR TARIXI
===================================== */

function showResults() {
    const resultsBox = document.getElementById("resultsList");

    let results = [];

    try {
        results = JSON.parse(
            localStorage.getItem("masalaResults") || "[]"
        );
    } catch (error) {}

    resultsBox.innerHTML = "";

    if (results.length === 0) {
        resultsBox.textContent = "Hozircha natijalar mavjud emas.";
        return;
    }

    results.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "panel";

        const title = document.createElement("h3");
        title.textContent = `${index + 1}. ${item.type}`;

        const details = document.createElement("p");
        details.textContent =
            `${item.grade}-sinf | ${item.difficulty} | ${item.variant}-variant`;

        const scoreText = document.createElement("p");
        scoreText.textContent =
            `Ball: ${item.score} | To‘g‘ri: ${item.correct}/${item.total}`;

        const xpText = document.createElement("p");
        xpText.textContent = `XP: ${item.xp}`;

        const dateText = document.createElement("p");
        dateText.textContent = item.date;

        const status = document.createElement("p");
        status.textContent = item.completed
            ? "✅ Yakunlangan"
            : "⚠️ Muddatidan oldin chiqilgan";

        card.append(title, details, scoreText, xpText, dateText, status);
        resultsBox.appendChild(card);
    });
}


/* =====================================
   MASALA YECHISH
===================================== */

async function solveProblem() {
    const problem =
        document.getElementById("problemInput").value.trim();

    const resultBox = document.getElementById("solverResult");

    if (!problem) {
        resultBox.classList.remove("hidden");
        resultBox.textContent = "Avval misol kiriting!";
        return;
    }

    resultBox.classList.remove("hidden");
    resultBox.textContent = "Hisoblanmoqda...";

    try {
        const response = await fetch("/solve", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ problem })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Xatolik yuz berdi.");
        }

        resultBox.textContent =
            `Javob: ${data.answer}\n${data.explanation}`;

    } catch (error) {
        resultBox.textContent = error.message;
    }
}


/* =====================================
   BOSHLANG‘ICH SOZLAMALAR
===================================== */

document.addEventListener("DOMContentLoaded", function() {
    updateXPDisplay();

    if (typeof loadProfile === "function") {
        loadProfile();
    }
});

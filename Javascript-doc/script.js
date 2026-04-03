//Quiz
const introScreen = document.getElementById("intro-screen");
const startBtn = document.getElementById("start-btn");

const quizScreen = document.getElementById("quiz-screen");
const questionText = document.getElementById("question-text");
const answersContainer = document.getElementById("answers-container");

const currentQuestionSpan = document.getElementById("current-question");
const totalQuestionsSpan = document.getElementById("total-questions");
const scoreSpan = document.getElementById("score");

const resultScreen = document.getElementById("result-screen");
const finalScoreSpan = document.getElementById("final-score");
const restartBtn = document.getElementById("restart-btn");
const maxScoreSpan = document.getElementById("max-score");
const scoreInterpretation = document.getElementById("score-interpretation");
const guest = document.getElementById("usersName");

window.addEventListener("DOMContentLoaded", () => {
  if (introScreen && quizScreen && resultScreen) {
    introScreen.style.display = "block";
    quizScreen.style.display = "none";
    resultScreen.style.display = "none";
  }
});

//Quiz code
if (startBtn) {
  startBtn.addEventListener("click", async () => {
    introScreen.style.display = "none";
    quizScreen.style.display = "block";
    resultScreen.style.display = "none";

    try {
      const response = await fetch("../pcosData.json");
      const data = await response.json();
      let userName = prompt("Hey girlll! What's your name?");

      if (!userName) {
        userName = "Guest";
      }

      if (guest) guest.textContent = `Hey ${userName}`;

      let currentQuestionIndex = 0;
      let score = 0;
      let answeredDisabled = false;

      const questions = data.quizQuestions;
      totalQuestionsSpan.textContent = questions.length;

      function startQuiz() {
        score = 0;
        currentQuestionIndex = 0;
        scoreSpan.textContent = 0;

        showQuestion();
      }
      startQuiz();

      function showQuestion() {
        const currentQuestion = questions[currentQuestionIndex];
        answeredDisabled = false;

        currentQuestionSpan.textContent = currentQuestionIndex + 1;
        questionText.textContent = `${currentQuestionIndex + 1}. ${currentQuestion.question}`;
        

        answersContainer.innerHTML = "";
        currentQuestion.options.forEach((option) => {
          const button = document.createElement("button");
          button.textContent = option;
          button.classList.add("answer-btn");
          
          button.dataset.correctAnswer = (
            option === currentQuestion.correctAnswer
          ).toString();
          button.addEventListener("click", selectAnswer);
          answersContainer.appendChild(button);
        });
      }

      function selectAnswer(event) {
        if (answeredDisabled) return;
        answeredDisabled = true;

        const selectedButton = event.target;
        const isCorrect = selectedButton.dataset.correctAnswer === "true";

        Array.from(answersContainer.children).forEach((button) => {
          if (button.dataset.correctAnswer === "true") {
            button.classList.add("correct");
          } else if (button === selectedButton) {
            button.classList.add("incorrect");
          }
        });

        if (isCorrect) {
          score++;
          scoreSpan.textContent = score;
        }

        setTimeout(() => {
          currentQuestionIndex++;
          if (currentQuestionIndex < questions.length) {
            showQuestion();
          } else {
            showResultScreen();
          }
        }, 1000);
      }

      function showResultScreen() {
        quizScreen.style.display = "none";
        resultScreen.style.display = "block";

        finalScoreSpan.textContent = score;
        guest.textContent = `Hey ${userName}`;
        maxScoreSpan.textContent = questions.length;
        const percentage =
          questions.length > 0 ? (score / questions.length) * 100 : 0;

        if (percentage === 100) {
          scoreInterpretation.textContent =
            "Excellent! You have a perfect score.";
        } else if (percentage >= 80) {
          scoreInterpretation.textContent =
            "Great job! You have a strong understanding.";
        } else if (percentage >= 50) {
          scoreInterpretation.textContent =
            "Good effort! Consider reviewing some topics.";
        } else {
          scoreInterpretation.textContent =
            "Keep trying! Practice makes perfect.";
        }
      }

      restartBtn.addEventListener("click", () => {
        resultScreen.style.display = "none";
        quizScreen.style.display = "none";
        introScreen.style.display = "block";

        score = 0;
        answeredDisabled = false;
        currentQuestionIndex = 0;
        scoreSpan.textContent = 0;
        currentQuestionSpan.textContent = 0;
        answersContainer.innerHTML = "";
      });
    }
    
    catch (error) {
      console.error(error.message);
    }
  });
}

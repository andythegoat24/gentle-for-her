import { messages } from "./data/messages.js";
import { reminders } from "./data/reminders.js";
import { questions } from "./data/questions.js";

// --- Global Data ---
const PHOTO_COUNT = 81;
const photos = Array.from({ length: PHOTO_COUNT }, (_, i) => `photos/us${i + 1}.jpg`);

// --- DOM Elements ---
const messageText = document.getElementById("messageText");
const reminderText = document.getElementById("reminderText");
const questionText = document.getElementById("questionText");
const answerInput = document.getElementById("answerInput");
const submitBtn = document.getElementById("submitBtn");
const feedbackText = document.getElementById("feedbackText");
const photo = document.getElementById("photo");

// --- Utils ---
function randomIndex(length) {
  return Math.floor(Math.random() * length);
}

function normalize(text) {
  return text.toLowerCase().replace(/\s+/g, "").trim();
}

// --- Date Logic ---
const today = new Date();
const todayKey = today.toISOString().split("T")[0];
const month = today.getMonth() + 1;
const day = today.getDate();
const isBirthday = month === 4 && day === 21;

// --- Daily Data Selection ---
let dailyData;

if (isBirthday) {
  dailyData = {
    message: "生日快樂 🤍 今天只要開心就好，其他都交給我。",
    reminder: "今天什麼都可以慢慢來。",
    question: {
      question: "今天誰最愛你？(英文名字)",
      answer: "Andy"
    },
    photoIndex: -1 // Special case for birthday
  };
} else {
  dailyData = JSON.parse(localStorage.getItem("dailyCombo"));

  // If no data or data is from yesterday, generate NEW daily set
  if (!dailyData || dailyData.date !== todayKey) {
    dailyData = {
      date: todayKey,
      messageIndex: randomIndex(messages.length),
      reminderIndex: randomIndex(reminders.length),
      questionIndex: randomIndex(questions.length),
      photoIndex: randomIndex(photos.length), // Fix: Pick the photo once per day here!
      isSolved: false // Track if the user already got it right
    };
    localStorage.setItem("dailyCombo", JSON.stringify(dailyData));
  }
}

// --- Initial Render ---
if (isBirthday) {
  messageText.textContent = dailyData.message;
  reminderText.textContent = dailyData.reminder;
  questionText.textContent = dailyData.question.question;
} else {
  messageText.textContent = messages[dailyData.messageIndex];
  reminderText.textContent = reminders[dailyData.reminderIndex];
  questionText.textContent = questions[dailyData.questionIndex].question;
  
  // If they already solved it today, show the photo immediately on page load
  if (dailyData.isSolved) {
    showLockedPhoto();
  }
}

// --- Event Listeners ---
submitBtn.addEventListener("click", () => {
  const userAnswer = answerInput.value;
  const correctAnswer = isBirthday
    ? dailyData.question.answer
    : questions[dailyData.questionIndex].answer;

  if (normalize(userAnswer) === normalize(correctAnswer)) {
    feedbackText.textContent = "答對了！🧡";
    
    // Save state so the photo stays visible even after refresh
    if (!isBirthday) {
        dailyData.isSolved = true;
        localStorage.setItem("dailyCombo", JSON.stringify(dailyData));
    }
    
    showLockedPhoto();
  } else {
    feedbackText.textContent = isBirthday
      ? "不對喔 😌 再想一下，今天很重要。"
      : "錯了 😌 快去打給寶，他會提示你。";
  }
});

// --- Photos Function ---
function showLockedPhoto() {
  if (isBirthday) {
    photo.src = "photos/birthday.jpg";
  } else {
    // Fix: Use the photoIndex we saved in dailyData
    photo.src = photos[dailyData.photoIndex];
  }
  
  photo.style.display = "block";
  
  // Disable input and button so they can't click again
  submitBtn.disabled = true;
  submitBtn.textContent = "已解鎖 ✨";
  answerInput.disabled = true;
  answerInput.placeholder = "明天見 🌙";
}
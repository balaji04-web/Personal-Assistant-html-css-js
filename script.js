let voices = [];
let num = 0;

// Load system voices
function loadVoices() {
  voices = window.speechSynthesis.getVoices();
  if (!voices.length) {
    setTimeout(loadVoices, 200);
    return;
  }
}

if (typeof speechSynthesis !== "undefined") {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

// Prefer female voice if available
function getMatchingVoice(lang) {
  if (!voices.length) voices = window.speechSynthesis.getVoices();
  const femaleKeywords = ["female", "zira", "susan", "samantha", "google", "siri", "eva", "linda"];
  const langVoices = voices.filter(v => v.lang === lang || v.lang.startsWith(lang.split("-")[0]));
  const femaleVoice = langVoices.find(v =>
    femaleKeywords.some(keyword => v.name.toLowerCase().includes(keyword))
  );
  return femaleVoice || langVoices[0];
}

function speakText(text, lang) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.volume = 1;
  utterance.rate = 1;
  utterance.pitch = 1;

  const matched = getMatchingVoice(lang);
  if (matched) utterance.voice = matched;

  window.speechSynthesis.speak(utterance);
}

async function speak() {
  let text = document.getElementById("text").value.trim();
  const lang = document.getElementById("language").value;
  const lowerText = text.toLowerCase();

  if (!text) {
    alert("Please enter some text");
    return;
  }

  if (lowerText === "open youtube" || lowerText === "யூடியூப் திற") {
    window.open("https://www.youtube.com", "_blank");
    return speakText("Opening YouTube", lang);
  }

  if (lowerText.endsWith("search on google") || lowerText.endsWith("கூகிளில் தேடு")) {
    const phrase = lang === "ta-IN" ? "கூகிளில் தேடு" : "search on google";
    const query = text.slice(0, lowerText.lastIndexOf(phrase)).trim();
    if (!query) {
      alert("Please specify what to search on Google.");
      return;
    }
    window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, "_blank");
    return speakText(`Searching Google for ${query}`, lang);
  }

  if (lowerText.endsWith("google")) {
    const query = text.slice(0, lowerText.lastIndexOf("google")).trim();
    if (!query) {
      alert("Please specify what to search on Google.");
      return;
    }

    try {
      const resp = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`);
      if (resp.ok) {
        const data = await resp.json();
        if (data.extract) return speakText(data.extract, lang);
      }
      window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, "_blank");
      return speakText(`Here are the Google search results for ${query}`, lang);
    } catch (error) {
      console.error("Error fetching summary:", error);
      alert("Failed to fetch summary or open search results.");
    }
    return;
  }

  // Predefined responses
  const responses = {
    "a": "You said the letter A",
    "i": "You said the letter I",
    "o": "You said the letter O"
  };

  if (responses[lowerText]) {
    text = responses[lowerText];
  } else if (lowerText.includes("hi")) {
    text = lang === "ta-IN" ? "வணக்கம் பாலாஜி" : "Hi da Balaji";
  } else if (lowerText.includes("hello")) {
    text = lang === "ta-IN" ? "சொல்லு டா" : "Tell me da";
  } else if (lowerText.includes("your name")) {
    text = lang === "ta-IN" ? "எனக்கு இன்னும் பெயர் வைக்கவில்லை" : "I don't have a name yet";
  } else if (lowerText.includes("who is balaji")) {
    text = lang === "ta-IN" ? "அவர் என்னை உருவாக்கியவர்" : "He is the man who created me";
  } else if (lowerText.includes("who is vikash")) {
    text = lang === "ta-IN" ? "அவர் ப்ளூ மூனின் பின்பற்றுபவர்" : "Follower of blue moon";
  } else if (lowerText.includes("marry me")) {
    text = lang === "ta-IN" ? "நானும் உன்னை காதலிக்கிறேன் டா மாமா" : "I love you da mama";
  }else if(lowerText.includes("who is anand")){
    text = lang === "ta-IN" ? "அவர் ஒரு நிலவு காதலன்":"He is an moon lover";
  }else if(lowerText.includes("who is karthick")){
    text = lang === "ta-IN" ? "அவர் பாலாஜி வாழ்க்கையில் 10 வருடங்களுக்கும் மேலாக இருப்பவர், பாலாஜியின் சிறந்த நண்பர், அவர் ஒருபோதும் பாலாஜியை விட்டு வெளியேற மாட்டார், உங்களைப் பெற்றதற்கு நான் மிகவும் அதிர்ஷ்டசாலி":"he is an man who stays in balaji life more than 10 years and he is an best friend of balaji who never leaves balaji and i am very lucky to have you";
  }
  else if(lowerText.includes("who is rene")){
    text = "She is Happiness Of balaji";
    window.location.href = "Rene.html";
  }
   else if (lowerText.includes("sing song")) {
    text = "Ok da";
    checkSong();
  } else if (lowerText.includes("next song")) {
      pauseSong();
      checkSong();
  } else if (lowerText.includes("resume song")) {
    text = "Resuming Song";
    resumeSong();
  } else if (lowerText.includes("stop song")) {
    text = "Pausing song...";
    pauseSong();
  } else if (lowerText.includes("play music")) {
    text = "Ok da";
    checkMusic();
  } else if (lowerText.includes("next music")) {
      pauseMusic();
      checkMusic(); 
  } 
  else if (lowerText.includes("resume music")) {
    text = "Resuming Music";
    resumeMusic();
  } else if (lowerText.includes("stop music")) {
    text = "Pausing Music...";
    pauseMusic();
  } else if (lowerText === "time") {
    text = new Date().toLocaleTimeString();
  } else if (lowerText === "date") {
    text = new Date().toLocaleDateString();
  }

  speakText(text, lang);
}

// Voice recognition
let recognition;
let isListening = false;

function listen() {
  const listenBtn = document.getElementById("listen");
  const lang = document.getElementById("language").value;

  if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
    alert("Speech recognition is not supported in this browser.");
    return;
  }

  if (!recognition) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
  }

  recognition.lang = lang;

  recognition.onresult = function (event) {
    const transcript = event.results[0][0].transcript;
    document.getElementById("text").value = transcript;
    speak();
  };

  recognition.onerror = function (event) {
    alert("Error: " + event.error);
    listenBtn.textContent = "🎤 Listen";
    isListening = false;
  };

  recognition.onend = function () {
    listenBtn.textContent = "🎤 Listen";
    isListening = false;
  };

  if (!isListening) {
    recognition.start();
    isListening = true;
    listenBtn.textContent = "🛑 Stop";
  } else {
    recognition.stop();
    isListening = false;
    listenBtn.textContent = "🎤 Listen";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("send").addEventListener("click", speak);
  document.getElementById("listen").addEventListener("click", listen);
});

const songs = [
  "Kannalanae Enadhu.mp3_Destem_Vocal.mp3",
  "Muththa-Mazhai-(Chinmayi-Versi_DeStem_Vocal.mp3",
  "Pirai-Thedum.mp3_Destem_Vocal.mp3",
  "Engu-Ponalum-Thooram-Sendralum_DeStem_Vocal.mp3",
  "Azhagaai_Pookkuthey_[SamaDada._DeStem_Vocal.mp3",
  "Bogan - Senthoora Tamil Lyric _DeStem_Vocal.mp3",
  "One Day - Arash feat Helena Mp3 Song.mp3",
  "Rekka - Kanna Kaattu Podhum Vi_DeStem_Vocal.mp3",
  "Vizhigalil oru vaanavil (HQ) D_DeStem_Vocal.mp3"
];

let currentAudio = null;
let currentSongName = "";
let isPlaying = false;

function checkSong() {
  if (!isPlaying) playSong();
  else pauseSong();
}

function playSong() {
  const selected = songs[Math.floor(Math.random() * songs.length)];

  if (currentAudio) currentAudio.pause();

  currentAudio = new Audio(selected);
  currentSongName = selected;
  currentAudio.play();
  isPlaying = true;
  document.getElementById("text").value = `🎵 Playing: ${selected}`;
}

function pauseSong() {
  if (currentAudio) {
    currentAudio.pause();
    isPlaying = false;
    document.getElementById("text").value = `⏸️ Paused: ${currentSongName}`;
  }
}

function resumeSong() {
  if (currentAudio) {
    currentAudio.play();
    isPlaying = true;
    document.getElementById("text").value = `▶️ Resumed: ${currentSongName}`;
  }
}

const musics = [
  "Krishna Cartoon Network Bgm - Title Song - Flute   Melody By Gkv Toons @GkvToons.mp3",
  "New Bansuri innisai Paadivarum flute tune song  Cover by_Rajesh Cherthala..mp3",
  "radha krishna serial ringtone instrumental [Download link ].mp3",
  "Sita ramam climax emotional bgm ringtone  sita ramam sad bgm  blink ringtones.mp3",
  "Tum Hi Ho Song Instrumental  Aashiqui 2.mp3"
];

let currentMusicAudio = null;
let currentMusicName = "";

function checkMusic() {
  if (!isPlaying) playMusic();
  else pauseMusic();
}

function playMusic() {
  const selected = musics[Math.floor(Math.random() * musics.length)];

  if (currentMusicAudio) currentMusicAudio.pause();

  currentMusicAudio = new Audio(selected);
  currentMusicName = selected;
  currentMusicAudio.play();
  isPlaying = true;
  document.getElementById("text").value = `🎵 Playing: ${selected}`;
}

function pauseMusic() {
  if (currentMusicAudio) {
    currentMusicAudio.pause();
    isPlaying = false;
    document.getElementById("text").value = `⏸️ Paused: ${currentMusicName}`;
  }
}

function resumeMusic() {
  if (currentMusicAudio) {
    currentMusicAudio.play();
    isPlaying = true;
    document.getElementById("text").value = `▶️ Resumed: ${currentMusicName}`;
  }
}


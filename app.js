const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const repeatBtn = document.getElementById('repeatBtn');
const typeBtn = document.getElementById('typeBtn');
const transcriptEl = document.getElementById('transcript');
const responseEl = document.getElementById('response');
const voiceSelect = document.getElementById('voiceSelect');

let recognizing = false;
let lastResponse = '';
let recognizer;
let voices = [];

// Predefined answers
function routeAnswer(q) {
  const s = q.toLowerCase();
  if (s.includes('life story')) return `I’m Raveena from Chennai, a Computer Science graduate passionate about automation and innovation. I’ve worked on RPA projects in healthcare and operations using Power Automate, Python, and SQL — helping reduce manual effort, save time, and cut costs. Along the way, I’ve won multiple hackathons and innovation awards, demonstrating my ability to solve complex problems creatively. My journey is about thinking innovatively and applying strategies to deliver the best possible results in any work I do.`;
  if (s.includes('superpower')) return `My superpower is thinking innovatively and staying hungry to learn new technologies, applying them with a clear understanding of what, why, and how.`;
  if (s.includes('grow') || s.includes('top 3')) return `First, I want to build stronger responsibility and commitment so I can manage my time better and deliver reliable results. Second, I want to stay ahead with new technologies, learning how to implement advanced tools that reduce both time and cost in real-world workflows. Third, I want to think more innovatively about the tasks I’m doing, applying advanced technology to make them more effective and impactful — transforming everyday processes into smarter solutions and reducing the manual effort involved in routine tasks.`;
  if (s.includes('misconception')) return `Some coworkers think I’m a silent person because I don’t talk much. In reality, I prefer to focus on meaningful things and contribute when it truly adds value.`;
  if (s.includes('push') && (s.includes('boundaries') || s.includes('limits'))) return `I push my boundaries and limits by staying hungry for growth and keeping a curious mind. This mindset drives me to explore new ideas, learn continuously, and challenge myself to go beyond comfort zones.`;
  return `That seems outside the set of interview questions I’ve prepared. Could you please ask me one of the suggested questions below?.`;
}

// Speak with selected female voice
function speak(text) {
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 1.0;
  utter.pitch = 1.0;

  const selectedIndex = voiceSelect.selectedIndex;
  if (voices[selectedIndex]) {
    utter.voice = voices[selectedIndex];
  }

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}

// Load voices into dropdown
function loadVoices() {
  voices = window.speechSynthesis.getVoices();
  voiceSelect.innerHTML = '';
  voices.forEach((v, i) => {
    const option = document.createElement('option');
    option.value = i;
    option.textContent = `${v.name} (${v.lang})`;
    voiceSelect.appendChild(option);
  });

  // Auto-select a female voice if available
  const femaleIndex = voices.findIndex(v => 
    v.name.toLowerCase().includes("female") ||
    v.name.toLowerCase().includes("zira") ||
    v.name.toLowerCase().includes("aria") ||
    v.name.toLowerCase().includes("jenny")
  );
  if (femaleIndex >= 0) voiceSelect.selectedIndex = femaleIndex;
}

window.speechSynthesis.onvoiceschanged = loadVoices;

// Speech recognition
function startRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    transcriptEl.textContent = 'Speech recognition not supported. Use “Type instead.”';
    return;
  }
  recognizer = new SR();
  recognizer.continuous = false;
  recognizer.interimResults = true;
  recognizer.lang = 'en-US';

  recognizer.onresult = (e) => {
    const interim = Array.from(e.results).map(r => r[0].transcript).join(' ');
    transcriptEl.textContent = interim;
    if (e.results[0].isFinal) {
      const q = interim.trim();
      const ans = routeAnswer(q);
      responseEl.textContent = ans;
      lastResponse = ans;
      speak(ans);
      stop();
    }
  };
  recognizer.onerror = (e) => {
    transcriptEl.textContent = `Error: ${e.error}. Try again or use “Type instead.”`;
    stop();
  };
  recognizer.onend = () => stop();
  recognizer.start();
  recognizing = true;
  startBtn.disabled = true; stopBtn.disabled = false; repeatBtn.disabled = true;
}

function stop() {
  if (recognizer && recognizing) recognizer.stop();
  recognizing = false;
  startBtn.disabled = false; stopBtn.disabled = true; repeatBtn.disabled = !lastResponse;
}

startBtn.addEventListener('click', startRecognition);
stopBtn.addEventListener('click', stop);
repeatBtn.addEventListener('click', () => { if (lastResponse) speak(lastResponse); });
typeBtn.addEventListener('click', () => {
  const q = prompt('Type your question:');
  if (!q) return;
  transcriptEl.textContent = q;
  const ans = routeAnswer(q);
  responseEl.textContent = ans;
  lastResponse = ans;
  speak(ans);
});

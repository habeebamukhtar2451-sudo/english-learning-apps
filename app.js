/* ==========================================================================
   IELTS MASTER - MAIN APPLICATION LOGIC & CONTROLLER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // App State Management
  let currentDayIndex = 0;
  let currentStep = 1;
  let userXP = parseInt(localStorage.getItem('ielts_xp')) || 0;
  let userStreak = parseInt(localStorage.getItem('ielts_streak')) || 0;
  let userMistakes = JSON.parse(localStorage.getItem('ielts_mistakes')) || [];

  // Step Completion Tracker (Strict Unlocking System)
  let stepStatus = {
    step1: false,
    step2: false,
    step3: false,
    step4: false
  };

  // Drag / Word State
  let selectedWordChips = [];

  // Quiz State
  let currentQuizIndex = 0;
  let quizScore = 0;

  // Initializing UI
  initApp();

  function initApp() {
    updateStatsDisplay();
    renderDaysList();
    loadDayContent(currentDayIndex);
    setupNavigationEvents();
    setupDashboardEvents();
    setupDictionaryEvents();
  }

  /* ==========================================================================
     1. UI UPDATES & USER STATS
     ========================================================================== */
  function updateStatsDisplay() {
    document.getElementById('user-xp').textContent = userXP;
    document.getElementById('user-streak').textContent = userStreak;
    document.getElementById('profile-xp').textContent = userXP;
    document.getElementById('profile-streak').textContent = `${userStreak} Days`;

    // Calculate Estimated IELTS Band Score
    const bandScore = (5.0 + Math.min((userXP / 200), 4.0)).toFixed(1);
    document.getElementById('profile-band-score').textContent = `Band ${bandScore}`;

    // Precision Percentage
    const totalAnswered = userXP / 10;
    const accuracy = totalAnswered > 0 ? Math.min(100, Math.round((totalAnswered / (totalAnswered + userMistakes.length)) * 100)) : 100;
    document.getElementById('profile-accuracy').textContent = `${accuracy}%`;
  }

  function renderDaysList() {
    const daysContainer = document.getElementById('days-list');
    daysContainer.innerHTML = '';

    LESSONS_DATA.forEach((lesson, index) => {
      const btn = document.createElement('button');
      btn.className = `day-item-btn ${index === currentDayIndex ? 'active' : ''}`;
      btn.innerHTML = `
        <span><i class="fa-solid fa-calendar-day"></i> Day ${lesson.day}</span>
        ${index === currentDayIndex ? '<i class="fa-solid fa-spinner fa-spin"></i>' : '<i class="fa-solid fa-check-circle"></i>'}
      `;
      btn.addEventListener('click', () => {
        currentDayIndex = index;
        renderDaysList();
        loadDayContent(currentDayIndex);
      });
      daysContainer.appendChild(btn);
    });
  }

  /* ==========================================================================
     2. DAY CONTENT & STEP CONTROLLER
     ========================================================================== */
  function loadDayContent(dayIndex) {
    const data = LESSONS_DATA[dayIndex];
    document.getElementById('lesson-title').textContent = data.title;

    // Reset Step Status
    stepStatus = { step1: false, step2: false, step3: false, step4: false };
    document.getElementById('complete-day-banner').classList.add('hidden');

    // Load Step 1 Lecture
    document.getElementById('lecture-body').innerHTML = `
      <h3>${data.lecture.heading}</h3>
      ${data.lecture.content}
    `;

    // Load Step 2 Word Chips
    selectedWordChips = [];
    renderWordChips(data.wordOrder.scrambledWords);
    renderDropZone();

    // Load Step 3 Voice Target
    document.getElementById('target-speaking-text').textContent = `"${data.voiceTarget}"`;
    document.getElementById('speech-transcript').textContent = '...';

    // Load Step 4 Quiz
    currentQuizIndex = 0;
    quizScore = 0;
    loadQuizQuestion();

    // Switch to Step 1
    switchStep(1);
  }

  function switchStep(stepNum) {
    currentStep = stepNum;
    document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.step-tab-btn').forEach(el => el.classList.remove('active'));

    document.getElementById(`step-${stepNum}`).classList.add('active');
    document.querySelector(`.step-tab-btn[data-step="${stepNum}"]`).classList.add('active');

    // Update Progress Bar Width
    const progressPercent = (stepNum / 4) * 100;
    document.getElementById('lesson-progress-bar').style.width = `${progressPercent}%`;
    document.getElementById('progress-text').textContent = `Step ${stepNum} of 4`;
  }

  /* ==========================================================================
     3. STEP 2: FLEXIBLE WORD ORDERING LOGIC (BUG FIX)
     ========================================================================== */
  function renderWordChips(words) {
    const container = document.getElementById('word-chips-container');
    container.innerHTML = '';
    words.forEach((word, index) => {
      const chip = document.createElement('div');
      chip.className = 'word-chip';
      chip.textContent = word;
      chip.addEventListener('click', () => {
        selectedWordChips.push(word);
        chip.style.display = 'none';
        renderDropZone();
      });
      container.appendChild(chip);
    });
  }

  function renderDropZone() {
    const dropZone = document.getElementById('sentence-drop-zone');
    dropZone.innerHTML = '';

    if (selectedWordChips.length === 0) {
      dropZone.innerHTML = '<span class="placeholder-text">Click word chips below to place them here...</span>';
      return;
    }

    selectedWordChips.forEach((word, index) => {
      const chip = document.createElement('div');
      chip.className = 'word-chip';
      chip.textContent = word;
      chip.addEventListener('click', () => {
        // Remove from drop zone
        selectedWordChips.splice(index, 1);
        // Show chip back in pool
        const originalChips = document.querySelectorAll('#word-chips-container .word-chip');
        originalChips.forEach(c => {
          if (c.textContent === word && c.style.display === 'none') {
            c.style.display = 'inline-block';
          }
        });
        renderDropZone();
      });
      dropZone.appendChild(chip);
    });
  }

  // Flexible Normalizer Function to Prevent "She is a student" Rejection
  function normalizeString(str) {
    return str.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").replace(/\s+/g, " ").trim();
  }

  document.getElementById('btn-check-sentence').addEventListener('click', () => {
    const userSentence = normalizeString(selectedWordChips.join(' '));
    const targetSentence = normalizeString(LESSONS_DATA[currentDayIndex].wordOrder.targetSentence);
    const feedbackEl = document.getElementById('step2-feedback');

    if (userSentence === targetSentence) {
      feedbackEl.className = 'feedback-msg correct';
      feedbackEl.innerHTML = '<i class="fa-solid fa-circle-check"></i> Excellent! Order is 100% correct.';
      stepStatus.step2 = true;
      checkAllStepsCompletion();
    } else {
      feedbackEl.className = 'feedback-msg wrong';
      feedbackEl.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Uh-oh! Order is incorrect, try re-arranging.';
    }
  });

  document.getElementById('btn-reset-words').addEventListener('click', () => {
    selectedWordChips = [];
    renderDropZone();
    renderWordChips(LESSONS_DATA[currentDayIndex].wordOrder.scrambledWords);
    document.getElementById('step2-feedback').style.display = 'none';
  });

  /* ==========================================================================
     4. STEP 3: VOICE SPEECH RECOGNITION
     ========================================================================== */
  const btnStartMic = document.getElementById('btn-start-mic');
  const micStatus = document.getElementById('mic-status');

  if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    btnStartMic.addEventListener('click', () => {
      btnStartMic.classList.add('listening');
      micStatus.textContent = 'Listening... Speak now!';
      recognition.start();
    });

    recognition.onresult = (event) => {
      btnStartMic.classList.remove('listening');
      const transcript = event.results[0][0].transcript;
      document.getElementById('speech-transcript').textContent = `"${transcript}"`;

      const normalizedSaid = normalizeString(transcript);
      const normalizedTarget = normalizeString(LESSONS_DATA[currentDayIndex].voiceTarget);
      const feedbackEl = document.getElementById('step3-feedback');

      if (normalizedSaid === normalizedTarget) {
        feedbackEl.className = 'feedback-msg correct';
        feedbackEl.innerHTML = '<i class="fa-solid fa-circle-check"></i> Perfect Pronunciation & Accuracy!';
        document.getElementById('btn-next-to-step4').disabled = false;
        stepStatus.step3 = true;
        checkAllStepsCompletion();
      } else {
        feedbackEl.className = 'feedback-msg wrong';
        feedbackEl.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Pronunciation mismatched. Tap mic to Try Again!';
      }
    };

    recognition.onerror = () => {
      btnStartMic.classList.remove('listening');
      micStatus.textContent = 'Microphone error. Please try again.';
    };
  } else {
    micStatus.textContent = 'Speech Recognition API not supported in this browser.';
  }

  // Audio Reference Playback
  document.getElementById('btn-play-reference-voice').addEventListener('click', () => {
    const utterance = new SpeechSynthesisUtterance(LESSONS_DATA[currentDayIndex].voiceTarget);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  });

  document.getElementById('btn-listen-lecture').addEventListener('click', () => {
    const utterance = new SpeechSynthesisUtterance(LESSONS_DATA[currentDayIndex].lecture.audioSentence);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  });

  /* ==========================================================================
     5. STEP 4: STRICT IELTS QUIZ LOOP
     ========================================================================== */
  function loadQuizQuestion() {
    const questions = LESSONS_DATA[currentDayIndex].quiz;
    const q = questions[currentQuizIndex];

    document.getElementById('quiz-question-counter').textContent = `Question ${currentQuizIndex + 1} of ${questions.length}`;
    const container = document.getElementById('quiz-question-container');

    container.innerHTML = `
      <h3 class="quiz-q-title">${q.question}</h3>
      <div class="quiz-options-list">
        ${q.options.map((opt, i) => `
          <label class="quiz-option-item card-3d">
            <input type="radio" name="quiz_opt" value="${i}">
            <span>${opt}</span>
          </label>
        `).join('')}
      </div>
    `;
  }

  document.getElementById('btn-submit-quiz-answer').addEventListener('click', () => {
    const selected = document.querySelector('input[name="quiz_opt"]:checked');
    const feedbackEl = document.getElementById('step4-feedback');
    const questions = LESSONS_DATA[currentDayIndex].quiz;

    if (!selected) {
      alert('Please select an answer!');
      return;
    }

    const answerIndex = parseInt(selected.value);
    const q = questions[currentQuizIndex];

    if (answerIndex === q.correct) {
      quizScore++;
      feedbackEl.className = 'feedback-msg correct';
      feedbackEl.innerHTML = 'Correct Answer!';
    } else {
      feedbackEl.className = 'feedback-msg wrong';
      feedbackEl.innerHTML = 'Incorrect Answer!';
      userMistakes.push(q);
      localStorage.setItem('ielts_mistakes', JSON.stringify(userMistakes));
    }

    setTimeout(() => {
      feedbackEl.style.display = 'none';
      if (currentQuizIndex < questions.length - 1) {
        currentQuizIndex++;
        loadQuizQuestion();
      } else {
        // Quiz Completed
        if (quizScore >= 4) {
          stepStatus.step4 = true;
          checkAllStepsCompletion();
          alert(`Quiz Completed! Your Score: ${quizScore}/${questions.length}`);
        } else {
          alert(`You scored ${quizScore}/${questions.length}. You need at least 4/6 to pass Step 4. Retrying Quiz...`);
          currentQuizIndex = 0;
          quizScore = 0;
          loadQuizQuestion();
        }
      }
    }, 1000);
  });

  /* ==========================================================================
     6. STRICT PROGRESS CONTROL & NAVIGATION
     ========================================================================== */
  function setupNavigationEvents() {
    // Top Bar Tab Switching
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));

        btn.classList.add('active');
        const targetTab = btn.getAttribute('data-tab');
        document.getElementById(targetTab).classList.add('active');
      });
    });

    // Step Tabs Click
    document.querySelectorAll('.step-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const stepNum = parseInt(btn.getAttribute('data-step'));
        switchStep(stepNum);
      });
    });

    document.getElementById('btn-next-to-step2').addEventListener('click', () => {
      stepStatus.step1 = true;
      switchStep(2);
      checkAllStepsCompletion();
    });

    document.getElementById('btn-next-to-step4').addEventListener('click', () => {
      switchStep(4);
    });

    // Complete Day Action
    document.getElementById('btn-finish-day').addEventListener('click', () => {
      userXP += 50;
      userStreak += 1;
      localStorage.setItem('ielts_xp', userXP);
      localStorage.setItem('ielts_streak', userStreak);
      updateStatsDisplay();

      alert('🎉 Congratulations! You earned +50 XP and increased your Day Streak!');
      document.getElementById('complete-day-banner').classList.add('hidden');
    });
  }

  function checkAllStepsCompletion() {
    // Only show Complete Day banner if ALL steps are marked true
    if (stepStatus.step1 && stepStatus.step2 && stepStatus.step3 && stepStatus.step4) {
      document.getElementById('complete-day-banner').classList.remove('hidden');
    }
  }

  /* ==========================================================================
     7. DASHBOARD MODALS (SCRIBBR & PUNCTUATION STANDARD)
     ========================================================================== */
  function setupDashboardEvents() {
    // Subnav Switch
    document.querySelectorAll('.dash-sub-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.dash-sub-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.dash-panel').forEach(dp => dp.classList.remove('active'));

        btn.classList.add('active');
        const viewId = btn.getAttribute('data-dash');
        document.getElementById(viewId).classList.add('active');
      });
    });

    // Verb Card Click
    document.querySelectorAll('[data-verb-type]').forEach(card => {
      card.addEventListener('click', () => {
        const verbKey = card.getAttribute('data-verb-type');
        const data = VERB_MATRIX_DATA[verbKey];
        openModal(`
          <h2>${data.title}</h2>
          <p>${data.description}</p>
          <hr style="margin: 14px 0;">
          <h4>Interactive Rule Matrix:</h4>
          <ul>
            ${data.rules.map(r => `
              <li style="margin-bottom: 8px;">
                <strong>${r.word}:</strong> ${r.usage} — <em>"${r.example}"</em>
              </li>
            `).join('')}
          </ul>
        `);
      });
    });

    // Punctuation Card Click
    document.querySelectorAll('[data-punct]').forEach(card => {
      card.addEventListener('click', () => {
        const punctKey = card.getAttribute('data-punct');
        const data = PUNCTUATION_GUIDE_DATA[punctKey];
        openModal(`
          <h2>${data.title}</h2>
          <p>${data.explanation}</p>
          <br>
          <div class="code-box"><strong>Example Usage:</strong> "${data.example}"</div>
        `);
      });
    });

    document.getElementById('btn-close-modal').addEventListener('click', closeModal);
  }

  function openModal(contentHtml) {
    document.getElementById('modal-body').innerHTML = contentHtml;
    document.getElementById('rule-modal').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('rule-modal').classList.add('hidden');
  }

  /* ==========================================================================
     8. COMPREHENSIVE LEXICON DICTIONARY API LOOKUP
     ========================================================================== */
  function setupDictionaryEvents() {
    const input = document.getElementById('dict-search-input');
    const btnSearch = document.getElementById('btn-search-dict');
    const resultPanel = document.getElementById('dictionary-result-panel');

    btnSearch.addEventListener('click', async () => {
      const query = input.value.trim();
      if (!query) return;

      resultPanel.innerHTML = '<p><i class="fa-solid fa-spinner fa-spin"></i> Searching Dictionary Lexicon...</p>';
      resultPanel.classList.remove('hidden');

      try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${query}`);
        if (!response.ok) throw new Error('Word not found');

        const data = await response.json();
        const wordData = data[0];

        const meanings = wordData.meanings[0];
        const synonyms = meanings.synonyms.length > 0 ? meanings.synonyms.slice(0, 5).join(', ') : 'None listed';
        const antonyms = meanings.antonyms.length > 0 ? meanings.antonyms.slice(0, 5).join(', ') : 'None listed';

        resultPanel.innerHTML = `
          <div class="card-3d">
            <h2>${wordData.word} <span style="font-size: 1rem; color: var(--secondary-purple);">(${meanings.partOfSpeech})</span></h2>
            <p><strong>Definition:</strong> ${meanings.definitions[0].definition}</p>
            <p><strong>Example:</strong> <em>"${meanings.definitions[0].example || 'N/A'}"</em></p>
            <hr style="margin: 12px 0;">
            <p><strong>Possible Synonyms:</strong> ${synonyms}</p>
            <p><strong>Possible Antonyms:</strong> ${antonyms}</p>
          </div>
        `;
      } catch (err) {
        resultPanel.innerHTML = `<div class="card-3d"><p style="color: var(--error-red);"><i class="fa-solid fa-circle-xmark"></i> Word not found in lexicon dictionary. Try another word.</p></div>`;
      }
    });
  }
});
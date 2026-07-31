/* ==========================================================================
   IELTS MASTER - LESSONS & CURRICULUM DATA
   ========================================================================== */

const LESSONS_DATA = [
  {
    day: 1,
    title: "Day 1: Present Simple Tense & Academic Foundations",
    
    // STEP 1: DEEP IELTS MINI-LECTURE (5-10 Mins Study)
    lecture: {
      heading: "Mastering Present Simple for IELTS Academic Writing & Speaking",
      content: `
        <p>The <strong>Present Simple Tense</strong> is fundamental for expressing general truths, academic facts, routines, and research findings in IELTS Writing Task 2 and Speaking Part 1.</p>
        
        <h4>1. Standard Grammatical Structure:</h4>
        <div class="code-box">
          $$Subject + Main\ Verb\ (s/es\ for\ He/She/It) + Complement$$
        </div>
        <ul>
          <li><strong>Positive Statement:</strong> <em>"She is a student."</em> or <em>"Research indicates clear growth."</em></li>
          <li><strong>Auxiliary Form:</strong> <em>"They do not support the proposal."</em></li>
        </ul>

        <h4>2. Common IELTS Band Mistakes:</h4>
        <p>Candidates often forget subject-verb agreement or misplace auxiliary verbs. For instance, writing <em>"She are a student"</em> or dropping the article <em>"a"</em> results in penalty marks under <strong>Grammatical Range and Accuracy</strong>.</p>
      `,
      audioSentence: "She is a student"
    },

    // STEP 2: WORD ORDER CHALLENGE
    wordOrder: {
      targetSentence: "She is a student",
      scrambledWords: ["student", "is", "She", "a"]
    },

    // STEP 3: VOICE SPEAKING TARGET
    voiceTarget: "She is a student.",

    // STEP 4: STRICT IELTS QUIZ (6 Questions)
    quiz: [
      {
        id: "q1",
        question: "Select the grammatically correct sentence for academic writing:",
        options: [
          "She is a student.",
          "She are a student.",
          "She a student is.",
          "She is student."
        ],
        correct: 0
      },
      {
        id: "q2",
        question: "Which auxiliary verb correctly completes: 'They ___ not agree with the policy'?",
        options: ["does", "do", "is", "are"],
        correct: 1
      },
      {
        id: "q3",
        question: "Identify the correct subject-verb agreement:",
        options: [
          "The data shows a consistent trend.",
          "The data show a consistent trend.",
          "The datas shows a consistent trend.",
          "The data showing a consistent trend."
        ],
        correct: 0
      },
      {
        id: "q4",
        question: "Choose the correct sentence structure:",
        options: [
          "He is an experienced researcher.",
          "He are a experienced researcher.",
          "He is experienced researcher.",
          "He an experienced researcher is."
        ],
        correct: 0
      },
      {
        id: "q5",
        question: "What is the primary role of 'is' in 'She is a student'?",
        options: [
          "Main Action Verb",
          "Linking Verb (Copula)",
          "Modal Auxiliary",
          "Adjective"
        ],
        correct: 1
      },
      {
        id: "q6",
        question: "Complete the sentence: 'Education ___ critical for personal development.'",
        options: ["are", "is", "were", "be"],
        correct: 1
      }
    ]
  }
];

/* ==========================================================================
   GRAMMAR DASHBOARD & DICTIONARY DATA (Scribbr & Punctuation Guide Standard)
   ========================================================================== */

const VERB_MATRIX_DATA = {
  be: {
    title: "To Be Verbs (Am, Is, Are, Was, Were, Be, Being, Been)",
    description: "Used to describe states of being, identity, and progressive or passive structures.",
    rules: [
      { word: "I", usage: "Am (Present), Was (Past)", example: "I am preparing for IELTS." },
      { word: "He / She / It", usage: "Is (Present), Was (Past)", example: "She is a student." },
      { word: "They / We / You", usage: "Are (Present), Were (Past)", example: "They are candidates." }
    ]
  },
  have: {
    title: "To Have Verbs (Has, Have, Had)",
    description: "Used for possession and creating perfect tenses.",
    rules: [
      { word: "I / You / We / They", usage: "Have (Present), Had (Past)", example: "They have completed the module." },
      { word: "He / She / It", usage: "Has (Present), Had (Past)", example: "She has achieved Band 8." }
    ]
  },
  modals: {
    title: "Modal Auxiliaries (Can, Could, May, Might, Must, Should, Would)",
    description: "Used to express necessity, possibility, permission, or ability in formal writing.",
    rules: [
      { word: "Should", usage: "Recommendation / Duty", example: "Students should review mistakes." },
      { word: "Must", usage: "Strong Necessity / Certainty", example: "Candidates must bring identification." }
    ]
  }
};

const PUNCTUATION_GUIDE_DATA = {
  period: {
    title: "The Period / Full Stop (.)",
    explanation: "Marks the end of a declarative sentence. Essential for avoiding run-on sentence penalties in IELTS writing.",
    example: "The study was conducted in 2024. Results were conclusive."
  },
  comma: {
    title: "The Comma (,)",
    explanation: "Used to separate independent clauses when joined by coordinating conjunctions, or to offset introductory elements.",
    example: "Furthermore, the analysis indicates a significant rise in scores."
  },
  apostrophe: {
    title: "The Apostrophe (')",
    explanation: "Indicates possession or contraction. Note: Contractions (e.g., don't) should be avoided in formal IELTS Academic Writing Task 2.",
    example: "The student's performance was outstanding."
  }
};
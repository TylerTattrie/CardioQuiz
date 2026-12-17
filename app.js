(() => {
  const $ = (id) => document.getElementById(id);
  const startScreen = $('start-screen'), quizScreen = $('quiz-screen'), resultsScreen = $('results-screen');
  let questions = [], index = 0, correct = 0, wrong = 0, missed = [], answered = false;
  const originalQuestions = window.QUIZ_QUESTIONS || [];
  $('total-count').textContent = originalQuestions.length;

  function show(screen) {
    startScreen.hidden = screen !== 'start';
    quizScreen.hidden = screen !== 'quiz';
    resultsScreen.hidden = screen !== 'results';
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function begin(list) {
    questions = list.map(q => ({...q, options:q.options.filter(o => o.text.trim())}));
    index = 0; correct = 0; wrong = 0; missed = []; answered = false;
    show('quiz'); renderQuestion();
  }
  function renderQuestion() {
    answered = false;
    const q = questions[index];
    $('question-counter').textContent = `QUESTION ${index+1} OF ${questions.length}`;
    $('right-count').textContent = correct;
    $('wrong-count').textContent = wrong;
    $('progress-fill').style.width = `${(index/questions.length)*100}%`;
    $('question-text').textContent = q.question;
    $('answered-count').textContent = `${index} answered`;
    $('answer-list').innerHTML = '';
    $('feedback').hidden = true;
    $('feedback').classList.remove('is-wrong');
    $('correct-answer').hidden = true;
    $('next-button').disabled = true;
    $('next-button').innerHTML = index === questions.length-1 ? 'See results <span>→</span>' : 'Next question <span>→</span>';
    q.options.forEach(option => {
      const btn = document.createElement('button');
      btn.className = 'answer-option'; btn.type = 'button';
      const letter = document.createElement('span'); letter.className = 'option-letter'; letter.textContent = option.letter;
      const label = document.createElement('span'); label.textContent = option.text;
      btn.append(letter,label); btn.addEventListener('click', () => choose(option.letter));
      $('answer-list').append(btn);
    });
  }
  function choose(letter) {
    if (answered) return;
    answered = true;
    const q = questions[index], isCorrect = letter === q.answer;
    if (isCorrect) correct++; else { wrong++; missed.push(q); }
    [...$('answer-list').children].forEach((btn, i) => {
      const opt = q.options[i]; btn.disabled = true;
      if (opt.letter === q.answer) btn.classList.add('correct');
      else if (opt.letter === letter) btn.classList.add('incorrect');
      else btn.classList.add('missed');
    });
    const feedback = $('feedback');
    feedback.hidden = false; feedback.classList.toggle('is-wrong',!isCorrect);
    $('feedback-icon').textContent = isCorrect ? '✓' : '✕';
    $('feedback-title').textContent = isCorrect ? 'Correct!' : 'Not quite.';
    $('feedback-explanation').textContent = q.explanation;
    if (!isCorrect) {
      $('correct-answer').hidden = false;
      const answerText = q.options.find(o => o.letter === q.answer)?.text || '';
      $('correct-answer').textContent = `Correct answer: ${q.answer}) ${answerText}`;
    }
    $('right-count').textContent = correct; $('wrong-count').textContent = wrong;
    $('answered-count').textContent = `${index+1} answered`;
    $('progress-fill').style.width = `${((index+1)/questions.length)*100}%`;
    $('next-button').disabled = false;
  }
  function finish() {
    show('results');
    const total = questions.length, pct = total ? Math.round(correct/total*100) : 0;
    $('final-percent').textContent = `${pct}%`;
    $('final-right').textContent = correct; $('final-wrong').textContent = wrong; $('final-total').textContent = total;
    $('result-message').textContent = pct===100 ? 'Perfect score. Excellent work!' : pct>=80 ? 'Great work. You have a strong grasp of this material.' : pct>=60 ? 'Good effort. Review the explanations and keep practising.' : 'Keep at it. Repeating the quiz and reviewing the explanations will help.';
    $('wrong-button').disabled = missed.length === 0;
    $('wrong-button').textContent = missed.length ? `Retry missed questions (${missed.length})` : 'No missed questions';
    $('wrong-note').textContent = missed.length ? 'This retry will include only the questions you answered incorrectly.' : 'You got every question right — nothing to retry.';
  }
  $('start-button').addEventListener('click', () => begin(originalQuestions));
  $('next-button').addEventListener('click', () => { if (!answered) return; if (index < questions.length-1) { index++; renderQuestion(); } else finish(); });
  $('restart-button').addEventListener('click', () => begin(originalQuestions));
  $('shuffle-button').addEventListener('click', () => { const shuffled=[...originalQuestions]; for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];} begin(shuffled); });
  $('wrong-button').addEventListener('click', () => { if(missed.length) begin(missed); });
})();

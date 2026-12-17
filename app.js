(() => {
  const $ = (id) => document.getElementById(id);
  const startScreen = $('start-screen'), quizScreen = $('quiz-screen'), resultsScreen = $('results-screen');
  const originalQuestions = window.QUIZ_QUESTIONS || [];
  const expansionQuestions = window.EXAMPLIFY_QUESTIONS || [];
  let questions = [], activePool = originalQuestions, index = 0, answers = {}, missed = [], packOpened = false;
  $('total-count').textContent = originalQuestions.length;
  $('pack-count').textContent = expansionQuestions.length;

  const shuffle = (items) => {
    const list = [...items];
    for (let i=list.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [list[i],list[j]]=[list[j],list[i]]; }
    return list;
  };
  const answeredCount = () => Object.keys(answers).length;
  const rightCount = () => Object.values(answers).filter(a=>a.correct).length;
  const wrongCount = () => Object.values(answers).filter(a=>!a.correct).length;
  function show(screen) {
    startScreen.hidden = screen !== 'start'; quizScreen.hidden = screen !== 'quiz'; resultsScreen.hidden = screen !== 'results';
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function begin(list) {
    questions = list.map(q => ({...q, options:(q.options||[]).filter(o=>o.text && o.text.trim())}));
    index=0; answers={}; missed=[]; show('quiz'); renderQuestion();
  }
  function updateScore() {
    $('right-count').textContent=rightCount(); $('wrong-count').textContent=wrongCount();
    $('answered-count').textContent=`${answeredCount()} of ${questions.length} answered`;
  }
  function renderNavigator() {
    const nav=$('question-nav'); nav.innerHTML='';
    questions.forEach((q,i)=>{
      const b=document.createElement('button'); b.type='button'; b.className='question-number';
      const result=answers[q.id || `${q.source||'base'}-${q.number||i}`];
      if (result) b.classList.add(result.correct?'nav-correct':'nav-wrong');
      if (i===index) b.classList.add('nav-current');
      b.textContent=String(i+1); b.title=`Question ${i+1}${q.source==='examplify'?' · Examplify':''}${result?(result.correct?' · Correct':' · Incorrect'):''}`;
      b.setAttribute('aria-label',b.title); b.addEventListener('click',()=>{index=i;renderQuestion();window.scrollTo({top:0,behavior:'smooth'});}); nav.appendChild(b);
    });
  }
  function renderQuestion() {
    const q=questions[index], key=q.id || `${q.source||'base'}-${q.number||index}`;
    $('question-counter').textContent=`QUESTION ${index+1} OF ${questions.length}`;
    $('question-text').textContent=q.question;
    $('source-badge').hidden=q.source!=='examplify';
    $('progress-fill').style.width=`${(answeredCount()/questions.length)*100}%`;
    $('answer-list').innerHTML=''; $('feedback').hidden=true; $('correct-answer').hidden=true;
    const previous=answers[key];
    q.options.forEach(option=>{
      const btn=document.createElement('button'); btn.className='answer-option'; btn.type='button';
      const letter=document.createElement('span'); letter.className='option-letter'; letter.textContent=option.letter;
      const label=document.createElement('span'); label.textContent=option.text; btn.append(letter,label);
      if(previous){
        btn.disabled=true;
        if(option.letter===q.answer) btn.classList.add('correct');
        else if(option.letter===previous.choice) btn.classList.add('incorrect');
        else btn.classList.add('missed');
      } else btn.addEventListener('click',()=>choose(option.letter));
      $('answer-list').append(btn);
    });
    if(previous) showFeedback(q,previous);
    $('next-button').disabled=!previous;
    $('next-button').innerHTML=index===questions.length-1?'Finish quiz <span>✓</span>':'Next question <span>→</span>';
    updateScore(); renderNavigator();
  }
  function showFeedback(q,result){
    const feedback=$('feedback'); feedback.hidden=false; feedback.classList.toggle('is-wrong',!result.correct);
    $('feedback-icon').textContent=result.correct?'✓':'✕'; $('feedback-title').textContent=result.correct?'Correct!':'Not quite.';
    $('feedback-explanation').textContent=q.explanation || 'Review the correct answer and the related course material.';
    if(!result.correct){$('correct-answer').hidden=false; const text=q.options.find(o=>o.letter===q.answer)?.text||''; $('correct-answer').textContent=`Correct answer: ${q.answer}) ${text}`;}
  }
  function choose(letter){
    const q=questions[index], key=q.id || `${q.source||'base'}-${q.number||index}`;
    if(answers[key]) return;
    const correct=letter===q.answer; answers[key]={choice:letter,correct}; showFeedback(q,answers[key]);
    [...$('answer-list').children].forEach((btn,i)=>{const opt=q.options[i];btn.disabled=true;if(opt.letter===q.answer)btn.classList.add('correct');else if(opt.letter===letter)btn.classList.add('incorrect');else btn.classList.add('missed');});
    $('next-button').disabled=false; updateScore(); $('progress-fill').style.width=`${(answeredCount()/questions.length)*100}%`; renderNavigator();
  }
  function finish(){
    const unanswered=questions.findIndex((q,i)=>!answers[q.id || `${q.source||'base'}-${q.number||i}`]);
    if(unanswered!==-1){index=unanswered;renderQuestion();$('unanswered-note').textContent='A few questions are still unanswered. Complete them to see your final score.';return;}
    missed=questions.filter((q,i)=>!answers[q.id || `${q.source||'base'}-${q.number||i}`].correct);
    show('results'); const total=questions.length, right=rightCount(), wrong=wrongCount(), pct=total?Math.round(right/total*100):0;
    $('final-percent').textContent=`${pct}%`; $('final-right').textContent=right; $('final-wrong').textContent=wrong; $('final-total').textContent=total;
    $('result-message').textContent=pct===100?'Perfect score. Excellent work!':pct>=80?'Great work. You have a strong grasp of this material.':pct>=60?'Good effort. Review the explanations and keep practising.':'Keep at it. Repeating the quiz and reviewing the explanations will help.';
    $('wrong-button').disabled=missed.length===0; $('wrong-button').textContent=missed.length?`Retry missed questions (${missed.length})`:'No missed questions';
    $('wrong-note').textContent=missed.length?'This retry includes only questions you answered incorrectly.':'You got every question right — nothing to retry.';
  }
  $('start-button').addEventListener('click',()=>{activePool=originalQuestions;begin(activePool);});
  $('pack-button').addEventListener('click',()=>{
    const pack=$('booster-pack'); if(pack.classList.contains('ripping'))return;
    pack.classList.add('ripping'); $('pack-button').disabled=true; $('pack-button').textContent='Opening your pack and shuffling cards…';
    window.setTimeout(()=>{pack.classList.add('opened');packOpened=true;activePool=shuffle([...originalQuestions,...expansionQuestions]);$('pack-status').textContent=`Pack opened! ${expansionQuestions.length} Examplify questions have been mixed into your quiz.`;begin(activePool);},950);
  });
  $('next-button').addEventListener('click',()=>{
    if($('next-button').disabled)return;
    $('unanswered-note').textContent='';
    if(index<questions.length-1){index++;renderQuestion();}else finish();
  });
  $('restart-button').addEventListener('click',()=>begin(activePool));
  $('shuffle-button').addEventListener('click',()=>begin(shuffle(activePool)));
  $('wrong-button').addEventListener('click',()=>{if(missed.length)begin(missed);});
})();

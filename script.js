let WORDS = {};

async function loadWordFile(category) {
  try {
    const res = await fetch(category + '.txt');
    if (!res.ok) throw new Error('Network response not ok');
    const text = await res.text();
    const lines = text.split(/\r?\n/).map(s => s.trim()).filter(s => s.length > 0).map(s => s.toUpperCase());
    if (lines.length === 0) throw new Error('Empty file');
    return lines;
  } catch (e) {
    console.error('Could not load', category + '.txt:', e.message);
    // Return empty array to signal failure to the initializer
    return [];
  }
}

async function loadWordLists() {
  const cats = ['animals','countries','food'];
  for (const c of cats) {
    WORDS[c] = await loadWordFile(c);
  }
}

const categoryEl = document.getElementById('category');
const newGameBtn = document.getElementById('newGame');
const giveUpBtn = document.getElementById('giveUp');
const wordEl = document.getElementById('word');
const lettersEl = document.getElementById('letters');
const incorrectCountEl = document.getElementById('incorrectCount');
const maxLivesEl = document.getElementById('maxLives');
const messageEl = document.getElementById('message');
const hangmanSvg = document.getElementById('hangman');
const overlayEl = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlaySub = document.getElementById('overlay-sub');
const overlayNewBtn = document.getElementById('overlay-new');
const overlayChangeBtn = document.getElementById('overlay-change');
const overlayContent = document.getElementById('overlay-content');

let answer = '';
let revealed = [];
let wrong = 0;
const MAX_LIVES = 6;
let used = new Set();

maxLivesEl.textContent = MAX_LIVES;

function drawHangman(stage){
  const parts = [
    '<line x1="10" y1="130" x2="110" y2="130" stroke="#222" stroke-width="3"/>', // base
    '<line x1="30" y1="130" x2="30" y2="10" stroke="#222" stroke-width="3"/>', // pole
    '<line x1="30" y1="10" x2="80" y2="10" stroke="#222" stroke-width="3"/>', // top
    '<line x1="80" y1="10" x2="80" y2="30" stroke="#222" stroke-width="3"/>', // rope
    '<circle cx="80" cy="42" r="12" stroke="#222" stroke-width="3" fill="transparent"/>', // head
    '<line x1="80" y1="54" x2="80" y2="86" stroke="#222" stroke-width="3"/>', // body
    '<line x1="80" y1="66" x2="64" y2="78" stroke="#222" stroke-width="3"/>', // left arm
    '<line x1="80" y1="66" x2="96" y2="78" stroke="#222" stroke-width="3"/>', // right arm
    '<line x1="80" y1="86" x2="66" y2="108" stroke="#222" stroke-width="3"/>', // left leg
    '<line x1="80" y1="86" x2="94" y2="108" stroke="#222" stroke-width="3"/>' // right leg
  ];
  const s = Math.max(0, Math.min(stage, parts.length - 4));
  hangmanSvg.innerHTML = parts.slice(0, 4 + s).join('');
}

function pickWord(cat){
  const list = WORDS[cat];
  return list[Math.floor(Math.random()*list.length)];
}

function startGame(){
  used.clear();
  wrong = 0;
  incorrectCountEl.textContent = wrong;
  messageEl.textContent = '';
  messageEl.className = 'message';
  answer = pickWord(categoryEl.value);
  revealed = answer.split('').map(ch => (ch === ' ' ? ' ' : '_'));
  renderWord();
  renderKeyboard();
  drawHangman(0);
}

function renderWord(){
  wordEl.textContent = revealed.join(' ');
}

function renderKeyboard(){
  lettersEl.innerHTML = '';
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  letters.forEach(l =>{
    const btn = document.createElement('button');
    btn.className = 'letter-btn';
    btn.textContent = l;
    if(used.has(l)) btn.classList.add('disabled');
    btn.disabled = used.has(l);
    btn.addEventListener('click',()=>handleGuess(l));
    lettersEl.appendChild(btn);
  });
}

function handleGuess(letter){
  if(used.has(letter)) return;
  used.add(letter);
  if(answer.includes(letter)){
    for(let i=0;i<answer.length;i++){
      if(answer[i]===letter) revealed[i]=letter;
    }
    renderWord();
    if(!revealed.includes('_')){
      // show win overlay
      disableAll();
      showOverlay('You win!', 'Nice work — you guessed the word.');
    }
  } else {
    wrong++;
    incorrectCountEl.textContent = wrong;
    drawHangman(wrong);
    if(wrong>=MAX_LIVES){
      revealAnswer();
      disableAll();
      showOverlay('YOU LOST :(', 'The answer was: ' + answer);
    }
  }
  renderKeyboard();
}

function revealAnswer(){
  revealed = answer.split('');
  renderWord();
}

function disableAll(){
  const btns = lettersEl.querySelectorAll('button');
  btns.forEach(b=>{b.disabled=true;b.classList.add('disabled')});
}

newGameBtn.addEventListener('click', startGame);
giveUpBtn.addEventListener('click', ()=>{revealAnswer();messageEl.textContent='Given up — try again!';messageEl.classList.add('lose');disableAll();});

// When the user changes the category from the main UI, start a new game immediately
categoryEl.addEventListener('change', ()=>{
  startGame();
});

// keyboard input
window.addEventListener('keydown', (e)=>{
  const k = e.key.toUpperCase();
  if(k.length===1 && /[A-Z]/.test(k)) handleGuess(k);
});


(async function init(){
  await loadWordLists();
  const cats = ['animals','countries','food'];
  function populateCategorySelect(){
    categoryEl.innerHTML = '';
    for(const c of cats){
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c.charAt(0).toUpperCase() + c.slice(1);
      if(!WORDS[c] || WORDS[c].length === 0){
        opt.disabled = true;
        opt.textContent += ' (missing)';
      }
      categoryEl.appendChild(opt);
    }
  }

  populateCategorySelect();

  const available = cats.filter(c => WORDS[c] && WORDS[c].length > 0);
  if(available.length === 0){
    messageEl.textContent = 'Error: could not load any word files. Serve this folder over HTTP (e.g. `python -m http.server`) and reload the page.';
    messageEl.classList.add('lose');
    return;
  }
  // Ensure selected category is available; if not, pick the first available
  if(!WORDS[categoryEl.value] || WORDS[categoryEl.value].length === 0){
    categoryEl.value = available[0];
  }

  startGame();
})();

function showOverlay(title, sub, mode = 'result'){
  overlayTitle.textContent = title;
  overlaySub.textContent = sub || '';
  overlayContent.innerHTML = '';

  if (mode === 'chooseCategory') {
    overlayTitle.textContent = 'Choose your new category';
    // build a select inside the overlay
    const sel = document.createElement('select');
    sel.id = 'overlay-category-select';
    sel.style.padding = '8px';
    sel.style.borderRadius = '6px';
    sel.style.marginBottom = '12px';
    for (const k of Object.keys(WORDS)) {
      const opt = document.createElement('option');
      opt.value = k;
      opt.textContent = k.charAt(0).toUpperCase() + k.slice(1);
      sel.appendChild(opt);
    }
    overlayContent.appendChild(sel);
    sel.focus();

    overlayNewBtn.textContent = 'Start';
    overlayChangeBtn.textContent = 'Cancel';

    overlayNewBtn.onclick = () => {
      const selected = document.getElementById('overlay-category-select').value;
      if (selected) {
        categoryEl.value = selected;
      }
      hideOverlay();
      startGame();
    };

    overlayChangeBtn.onclick = () => {
      hideOverlay();
    };

  } else {
    // result(win/lose)
    overlayNewBtn.textContent = 'New Game';
    overlayChangeBtn.textContent = 'Change Category';
    overlayContent.innerHTML = '';

    overlayNewBtn.onclick = () => { hideOverlay(); startGame(); };
    overlayChangeBtn.onclick = () => { showOverlay('', '', 'chooseCategory'); };
  }

  overlayEl.setAttribute('aria-hidden','false');
  // prevent background scrolling and interaction
  document.body.style.overflow = 'hidden';
}

function hideOverlay(){
  overlayEl.setAttribute('aria-hidden','true');
  document.body.style.overflow = '';
}

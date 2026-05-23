// Calculator logic with dark-mode persistence and keyboard support
(function(){
  const displayEl = document.getElementById('display');
  const buttons = document.getElementById('buttons');
  const themeToggle = document.getElementById('theme-toggle');

  let current = '';
  let previous = '';
  let operator = null;
  let overwrite = false;

  function updateDisplay(){
    displayEl.textContent = current || previous || '0';
  }

  function appendNumber(n){
    if(overwrite){ current = ''; overwrite = false }
    if(n === '.' && current.includes('.')) return;
    if(n === '0' && current === '0') return;
    current = current + n;
    updateDisplay();
  }

  function chooseOperator(op){
    if(current === '' && previous === '') return;
    if(current === ''){ operator = op; return }
    if(previous !== '') compute();
    operator = op;
    previous = current || previous;
    current = '';
    updateDisplay();
  }

  function compute(){
    const a = parseFloat(previous);
    const b = parseFloat(current);
    if(isNaN(a) || isNaN(b)) return;
    let result;
    switch(operator){
      case '+': result = a + b; break;
      case '-': result = a - b; break;
      case '*': result = a * b; break;
      case '/': result = b === 0 ? 'Error' : a / b; break;
      case '%': result = a % b; break;
      default: return;
    }
    current = String(result);
    previous = '';
    operator = null;
    overwrite = true;
    updateDisplay();
  }

  function clearAll(){ current = ''; previous = ''; operator = null; overwrite = false; updateDisplay() }
  function deleteDigit(){
    if(overwrite){ current = ''; overwrite = false; updateDisplay(); return }
    current = current.slice(0,-1); updateDisplay()
  }

  buttons.addEventListener('click', e=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    const action = btn.dataset.action;
    const val = btn.dataset.value;
    if(action === 'number') appendNumber(val);
    else if(action === 'operator') chooseOperator(val);
    else if(action === 'equals') compute();
    else if(action === 'clear') clearAll();
    else if(action === 'delete') deleteDigit();
  });

  // Keyboard support
  window.addEventListener('keydown', e=>{
    if(e.key >= '0' && e.key <= '9') { appendNumber(e.key); e.preventDefault(); return }
    if(e.key === '.') { appendNumber('.'); e.preventDefault(); return }
    if(['+','-','*','/','%'].includes(e.key)){ chooseOperator(e.key); e.preventDefault(); return }
    if(e.key === 'Enter') { compute(); e.preventDefault(); return }
    if(e.key === 'Backspace') { deleteDigit(); e.preventDefault(); return }
    if(e.key === 'Escape') { clearAll(); e.preventDefault(); return }
  });

  // Theme handling
  function applyTheme(theme){
    const root = document.documentElement;
    if(theme === 'dark') root.classList.add('dark'); else root.classList.remove('dark');
    themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function loadTheme(){
    const saved = localStorage.getItem('calc-theme');
    if(saved) applyTheme(saved);
    else {
      const prefers = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(prefers ? 'dark' : 'light');
    }
  }

  themeToggle.addEventListener('click', ()=>{
    const isDark = document.documentElement.classList.contains('dark');
    const next = isDark ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem('calc-theme', next);
  });

  // Init
  loadTheme();
  updateDisplay();
})();

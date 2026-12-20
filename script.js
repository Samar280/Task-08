
       
        let current = '0';      
        let previous = null;    
        let operator = null;      
        let overwrite = false;    
        let hasError = false;

        const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };

        const resultEl = document.getElementById('result');
        const expressionEl = document.getElementById('expression');

        function format(text) {
            if (text === 'Error') return text;
            if (text.endsWith('.') || /\.\d*0$/.test(text)) return text;
            const n = Number(text);
            if (!isFinite(n)) return 'Error';
            if (Math.abs(n) >= 1e15 || (Math.abs(n) < 1e-9 && n !== 0)) {
                return n.toExponential(6).replace(/\.?0+e/, 'e');
            }
            return n.toLocaleString('en-US', { maximumFractionDigits: 10 });
        }

        function updateDisplay() {
            resultEl.textContent = hasError ? 'لا يمكن القسمة على صفر' : format(current);
            resultEl.classList.toggle('error', hasError);


            const len = resultEl.textContent.length;
            resultEl.style.fontSize = hasError ? '' : (len > 14 ? '1.3rem' : len > 10 ? '1.7rem' : '2.2rem');

            expressionEl.textContent = (previous !== null && operator)
                ? format(String(previous)) + ' ' + symbols[operator]
                : '';
        }


        function calculate(a, op, b) {
            let r;
            switch (op) {
                case '+': r = a + b; break;
                case '-': r = a - b; break;
                case '*': r = a * b; break;
                case '/': if (b === 0) return null; r = a / b; break;
            }

            return Number(r.toPrecision(12));
        }

        function showError() {
            hasError = true;
            current = '0';
            previous = null;
            operator = null;
            overwrite = true;
        }

        function inputDigit(d) {
            if (hasError) clearAll();
            if (overwrite) { current = d; overwrite = false; }
            else if (current === '0') { current = d; }
            else if (current.replace(/[-.]/g, '').length < 15) { current += d; }
            updateDisplay();
        }

        function inputDot() {
            if (hasError) clearAll();
            if (overwrite) { current = '0.'; overwrite = false; }
            else if (!current.includes('.')) { current += '.'; }
            updateDisplay();
        }

        function chooseOperator(op) {
            if (hasError) return;
            if (operator && !overwrite) {
                const r = calculate(previous, operator, Number(current));
                if (r === null) { showError(); updateDisplay(); return; }
                previous = r;
                current = String(r);
            } else if (!operator) {
                previous = Number(current);
            }
            operator = op;
            overwrite = true;
            updateDisplay();
        }

        function equals() {
            if (hasError || operator === null || previous === null) return;
            const r = calculate(previous, operator, Number(current));
            if (r === null) { showError(); updateDisplay(); return; }
            current = String(r);
            previous = null;
            operator = null;
            overwrite = true;
            updateDisplay();
        }

        function percent() {
            if (hasError) return;
            current = String(Number((Number(current) / 100).toPrecision(12)));
            overwrite = true;
            updateDisplay();
        }

        function backspace() {
            if (hasError) { clearAll(); return; }
            if (overwrite) return;
            current = current.length > 1 ? current.slice(0, -1) : '0';
            if (current === '-') current = '0';
            updateDisplay();
        }

        function clearAll() {
            current = '0';
            previous = null;
            operator = null;
            overwrite = false;
            hasError = false;
            updateDisplay();
        }

        
        document.querySelector('.keys').addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn) return;
            const value = btn.dataset.value;
            switch (btn.dataset.action) {
                case 'digit': inputDigit(value); break;
                case 'dot': inputDot(); break;
                case 'operator': chooseOperator(value); break;
                case 'equals': equals(); break;
                case 'percent': percent(); break;
                case 'backspace': backspace(); break;
                case 'clear': clearAll(); break;
            }
        });

        
        function flash(selector) {
            const btn = document.querySelector(selector);
            if (!btn) return;
            btn.classList.add('pressed');
            setTimeout(() => btn.classList.remove('pressed'), 120);
        }

        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            const k = e.key;

            if (k >= '0' && k <= '9') {
                inputDigit(k);
                flash(`[data-action="digit"][data-value="${k}"]`);
            } else if (k === '.' || k === ',') {
                inputDot();
                flash('[data-action="dot"]');
            } else if (['+', '-', '*', '/'].includes(k)) {
                e.preventDefault();
                chooseOperator(k);
                flash(`[data-action="operator"][data-value="${k}"]`);
            } else if (k === 'Enter' || k === '=') {
                e.preventDefault();
                equals();
                flash('[data-action="equals"]');
            } else if (k === '%') {
                percent();
                flash('[data-action="percent"]');
            } else if (k === 'Backspace') {
                backspace();
                flash('[data-action="backspace"]');
            } else if (k === 'Escape') {
                clearAll();
                flash('[data-action="clear"]');
            }
        });

        updateDisplay();
   
document.addEventListener('DOMContentLoaded', () => {
    const pieces = document.querySelectorAll('.piece');
    const dropzones = document.querySelectorAll('.dropzone');
    const popup = document.getElementById('feedbackPopup');
    const msgEl = document.getElementById('feedbackMsg');
    const descEl = document.getElementById('feedbackDesc');
    const animContainer = document.getElementById('feedbackAnim');
    const restartBtn = document.getElementById('restartBtn');
    const printBtn = document.getElementById('printBtn');
    
    let totalPlaced = 0;
    const TOTAL_PIECES = 5;

    const feedbackData = {
        stamen: { 
            title: "수술! 🟡", 
            desc: "꽃가루를 만드는 곳이에요!",
            animHtml: `<div class="anim-stamen"><div class="flower-stamen">🌼</div><div class="pollen">🟡</div><div class="pollen" style="animation-delay: 0.5s; left: 10px;">🟡</div></div>`
        },
        pistil: { 
            title: "암술! 🐝", 
            desc: "수술에서 만든 꽃가루를 받아들여요(수분)!",
            animHtml: `<div class="anim-pistil"><div class="pistil-icon">🌷</div><div class="bee-pistil">🐝</div></div>`
        },
        ovary: { 
            title: "씨방! 🌰", 
            desc: "안에 밑씨가 들어있고, 나중에 자라서 열매가 돼요!",
            animHtml: `<div class="anim-ovary"><div class="ovary-icon">🟢</div><div class="seed-grow">🌰</div></div>`
        },
        petal: { 
            title: "꽃잎! 🌸", 
            desc: "아름다운 색과 향기로 곤충을 유인해요!",
            animHtml: `<div class="anim-petal"><div class="petal-icon">🌺</div></div>`
        },
        sepal: { 
            title: "꽃받침! 🛡️", 
            desc: "꽃이 피기 전 꽃봉오리를 안전하게 보호해줘요!",
            animHtml: `<div class="anim-sepal"><div class="sepal-icon">🌿</div><div class="shield">🛡️</div></div>`
        }
    };

    // --- HTML5 Drag & Drop ---
    pieces.forEach(piece => {
        piece.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', piece.id);
            piece.classList.add('dragging');
        });
        piece.addEventListener('dragend', () => {
            piece.classList.remove('dragging');
        });
    });

    dropzones.forEach(zone => {
        zone.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (!zone.classList.contains('filled')) {
                zone.classList.add('drag-over');
            }
        });
        zone.addEventListener('dragleave', () => {
            zone.classList.remove('drag-over');
        });
        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('drag-over');
            if (zone.classList.contains('filled')) return;
            const pieceId = e.dataTransfer.getData('text/plain');
            handleDropAttempt(pieceId, zone);
        });
    });

    // --- 탭/클릭 폴백 ---
    let selectedPiece = null;
    pieces.forEach(piece => {
        piece.addEventListener('click', () => {
            if (piece.parentElement.classList.contains('dropzone')) return;
            if (selectedPiece === piece) {
                piece.classList.remove('selected');
                selectedPiece = null;
                return;
            }
            pieces.forEach(p => p.classList.remove('selected'));
            piece.classList.add('selected');
            selectedPiece = piece;
        });
    });

    dropzones.forEach(zone => {
        zone.addEventListener('click', () => {
            if (selectedPiece && !zone.classList.contains('filled')) {
                handleDropAttempt(selectedPiece.id, zone);
            }
        });
    });

    // --- 로직 ---
    function handleDropAttempt(pieceId, zone) {
        const piece = document.getElementById(pieceId);
        if (!piece) return;

        const piecePart = piece.dataset.part;
        const zonePart = zone.dataset.part;

        if (piecePart === zonePart) {
            zone.appendChild(piece);
            zone.classList.add('filled');
            piece.setAttribute('draggable', 'false');
            piece.classList.remove('selected', 'dragging');
            piece.style.margin = '0';
            
            selectedPiece = null;
            totalPlaced++;

            showFeedback(piecePart);

            if (totalPlaced === TOTAL_PIECES) {
                setTimeout(triggerWinSequence, 1500);
            }
        } else {
            piece.classList.add('shake');
            setTimeout(() => { piece.classList.remove('shake'); }, 500);
        }
    }

    function showFeedback(part) {
        const data = feedbackData[part];
        msgEl.textContent = data.title;
        descEl.textContent = data.desc;
        animContainer.innerHTML = data.animHtml;
        
        popup.classList.remove('hidden');
        setTimeout(() => { popup.classList.add('hidden'); }, 3000);
    }

    function triggerWinSequence() {
        msgEl.textContent = "🎉 마스터 완료! 🎉";
        descEl.textContent = "식물의 구조와 꽃의 구조를 모두 배웠어!\n정말 대단해!";
        animContainer.innerHTML = `<span style="font-size: 5rem">🎓</span>`;
        restartBtn.classList.remove('hidden');
        
        popup.classList.remove('hidden');
        fireConfetti();
    }

    // 처음으로 돌아가기 버튼
    restartBtn.addEventListener('click', () => {
        window.location.href = './index.html';
    });

    // 인쇄 버튼
    printBtn.addEventListener('click', () => {
        window.print();
    });

    // Confetti
    function fireConfetti() {
        const canvas = document.getElementById('confettiCanvas');
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const particles = [];
        const colors = ['#f472b6', '#4ade80', '#facc15', '#a78bfa', '#38bdf8'];

        for (let i = 0; i < 200; i++) {
            particles.push({
                x: canvas.width / 2, y: canvas.height + 10,
                r: Math.random() * 8 + 4,
                dx: Math.random() * 10 - 5, dy: Math.random() * -15 - 10,
                color: colors[Math.floor(Math.random() * colors.length)],
                tilt: Math.random() * 10 - 10,
                tiltAngle: 0, tiltAngleInc: (Math.random() * 0.07) + 0.05
            });
        }

        let animationId;
        function render() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            let activeParticles = 0;
            particles.forEach(p => {
                p.tiltAngle += p.tiltAngleInc; p.y += p.dy; p.x += p.dx; p.dy += 0.2;
                if (p.y < canvas.height + 20) {
                    activeParticles++;
                    ctx.beginPath(); ctx.lineWidth = p.r; ctx.strokeStyle = p.color;
                    ctx.moveTo(p.x + p.tilt + p.r, p.y); ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r);
                    ctx.stroke();
                }
            });
            if (activeParticles > 0) animationId = requestAnimationFrame(render);
            else { ctx.clearRect(0, 0, canvas.width, canvas.height); cancelAnimationFrame(animationId); }
        }
        render();
    }
});

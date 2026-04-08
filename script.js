document.addEventListener('DOMContentLoaded', () => {
    const pieces = document.querySelectorAll('.piece');
    const dropzones = document.querySelectorAll('.dropzone');
    const popup = document.getElementById('feedbackPopup');
    const msgEl = document.getElementById('feedbackMsg');
    const descEl = document.getElementById('feedbackDesc');
    const animContainer = document.getElementById('feedbackAnim');
    const nextLevelBtn = document.getElementById('nextLevelBtn');
    const printBtn = document.getElementById('printBtn');
    
    let totalPlaced = 0;
    const TOTAL_PIECES = 5;

    const feedbackData = {
        root: { 
            title: "뿌리! 💧", 
            desc: "땅속에서 물을 쏙쏙 흡수해요!",
            animHtml: `<div class="anim-root"><div class="water-drop" style="left: -20px">💧</div><div class="water-drop" style="left: 20px; animation-delay: 0.5s">💧</div></div>`
        },
        stem: { 
            title: "줄기! ⬆️", 
            desc: "뿌리가 빨아들인 물을 위로 이동시켜요!",
            animHtml: `<div class="anim-stem"><div class="tube"><div class="water-drop">💧</div><div class="water-drop" style="animation-delay: 0.5s">💧</div></div></div>`
        },
        leaf: { 
            title: "잎! ☀️", 
            desc: "물을 수증기로 증발시키고(증산작용),\n햇빛으로 영양분을 만들어요!",
            animHtml: `<div class="anim-leaf"><div class="leaf-icon">🌿</div><div class="steam" style="right:0">💨</div><div class="steam" style="left:0; animation-delay: 1s">💨</div></div>`
        },
        flower: { 
            title: "꽃! 🐝", 
            desc: "곤충이 꽃가루를 옮겨서 번식을 돕게 해요!",
            animHtml: `<div class="anim-flower"><div class="flower-icon" style="left:-40px">🌸</div><div class="flower-icon" style="right:-40px">🌼</div><div class="bee">🐝</div></div>`
        },
        fruit: { 
            title: "열매! 🌱", 
            desc: "씨를 멀리 퍼트려서 새로운 식물로 번식해요!",
            animHtml: `<div class="anim-fruit"><div class="fruit-drop">🍎</div><div class="seed">🌱</div></div>`
        }
    };

    // --- HTML5 Drag & Drop (데스크탑 마우스) ---
    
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
            e.preventDefault(); // 드롭 허용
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

    // --- 클릭/터치 대체 방식 (안드로이드/아이패드/접근성 지원) ---
    let selectedPiece = null;

    pieces.forEach(piece => {
        piece.addEventListener('click', () => {
            // 이미 배치된 것은 클릭 안됨
            if (piece.parentElement.classList.contains('dropzone')) return;

            // 선택 해제
            if (selectedPiece === piece) {
                piece.classList.remove('selected');
                selectedPiece = null;
                return;
            }

            // 기존 선택 해제 후 새 선택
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

    // --- 핵심 처리 로직 ---
    function handleDropAttempt(pieceId, zone) {
        const piece = document.getElementById(pieceId);
        if (!piece) return;

        const piecePart = piece.dataset.part;
        const zonePart = zone.dataset.part;

        if (piecePart === zonePart) {
            // 정답
            zone.appendChild(piece);
            zone.classList.add('filled');
            piece.setAttribute('draggable', 'false'); // 다시 드래그 방지
            piece.classList.remove('selected', 'dragging');
            piece.style.margin = '0'; // 중앙정렬
            
            selectedPiece = null;
            totalPlaced++;

            showFeedback(piecePart);

            if (totalPlaced === TOTAL_PIECES) {
                setTimeout(triggerWinSequence, 1500);
            }
        } else {
            // 오답: 흔들기 애니메이션
            piece.classList.add('shake');
            setTimeout(() => {
                piece.classList.remove('shake');
            }, 500);
            
            // 선택 상태 유지 (다시 시도할 수 있도록)
        }
    }

    function showFeedback(part) {
        const data = feedbackData[part];
        msgEl.textContent = data.title;
        descEl.textContent = data.desc;
        animContainer.innerHTML = data.animHtml; // 애니메이션 컨텐츠 교체
        
        popup.classList.remove('hidden');
        
        // 3초 후 자동 닫힘 (조금 더 길게 감상하도록)
        setTimeout(() => {
            popup.classList.add('hidden');
        }, 3000);
    }

    function triggerWinSequence() {
        msgEl.textContent = "🎉 식물 완성! 🎉";
        descEl.textContent = "이제 식물이 어떻게 생겼는지 잘 알겠지?\n다음 단계에 도전해볼까?";
        animContainer.innerHTML = `<span style="font-size: 5rem">🏆</span>`;
        nextLevelBtn.classList.remove('hidden'); // 다음 단계 버튼 표시
        
        popup.classList.remove('hidden');
        
        // 폭죽 이펙트
        fireConfetti();
        
        // 버튼을 눌러야 넘어가도록 자동 닫힘 제거
    }

    // 다음 단계 이동 이벤트
    nextLevelBtn.addEventListener('click', () => {
        window.location.href = './flower.html';
    });

    // --- 인쇄 기능 ---
    printBtn.addEventListener('click', () => {
        window.print();
    });

    // --- 폭죽(Confetti) 이펙트 구현 (간단한 파티클 시스템) ---
    function fireConfetti() {
        const canvas = document.getElementById('confettiCanvas');
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const particles = [];
        const colors = ['#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#a855f7'];

        for (let i = 0; i < 150; i++) {
            particles.push({
                x: canvas.width / 2,
                y: canvas.height + 10,
                r: Math.random() * 8 + 4,
                dx: Math.random() * 10 - 5,
                dy: Math.random() * -15 - 10,
                color: colors[Math.floor(Math.random() * colors.length)],
                tilt: Math.random() * 10 - 10,
                tiltAngle: 0,
                tiltAngleInc: (Math.random() * 0.07) + 0.05
            });
        }

        let animationId;

        function render() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            let activeParticles = 0;

            particles.forEach(p => {
                p.tiltAngle += p.tiltAngleInc;
                p.y += p.dy;
                p.x += p.dx;
                p.dy += 0.2; // 중력

                if (p.y < canvas.height + 20) {
                    activeParticles++;
                    ctx.beginPath();
                    ctx.lineWidth = p.r;
                    ctx.strokeStyle = p.color;
                    ctx.moveTo(p.x + p.tilt + p.r, p.y);
                    ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r);
                    ctx.stroke();
                }
            });

            if (activeParticles > 0) {
                animationId = requestAnimationFrame(render);
            } else {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                cancelAnimationFrame(animationId);
            }
        }

        render();
    }
});

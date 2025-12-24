document.addEventListener('DOMContentLoaded', () => {
    const giftHitbox = document.getElementById('gift-hitbox');
    const letterOverlay = document.getElementById('letter-overlay');
    const closeBtn = document.getElementById('close-btn');
    // Create Sparkles on Gift
    function createSparkles() {
        if (Math.random() < 0.1) {
            const sparkle = document.createElement('div');
            sparkle.classList.add('sparkle');
            const x = Math.random() * 100;
            const y = Math.random() * 100;
            sparkle.style.left = `${x}%`;
            sparkle.style.top = `${y}%`;
            sparkle.style.animationDelay = `${Math.random()}s`;
            giftHitbox.appendChild(sparkle);

            // Remove after animation
            setTimeout(() => {
                sparkle.remove();
            }, 2000);
        }
    }
    setInterval(createSparkles, 100);

    const birthdaySplash = document.getElementById('birthday-splash');

    // Audio Setup
    const bgMusic = document.getElementById('bg-music');

    // Open Letter sequence
    giftHitbox.addEventListener('click', () => {
        // Play Music
        bgMusic.currentTime = 0;
        bgMusic.play().catch(e => console.log("Audio requires interaction:", e));

        // 1. Reset and Show Splash
        const splashText = birthdaySplash.querySelector('.splash-text');
        splashText.classList.remove('animate');
        void splashText.offsetWidth; // Trigger reflow to restart animation
        splashText.classList.add('animate');

        birthdaySplash.classList.remove('hidden');

        // 2. Wait 3 seconds then show Letter
        setTimeout(() => {
            birthdaySplash.classList.add('hidden');
            letterOverlay.classList.remove('hidden');

            // Trigger Typewriter for Page 1
            setTimeout(() => {
                typeWriterEffect('page-1');
            }, 100);
        }, 3000); // 3 seconds
    });

    // Stop Music Function
    function stopMusic() {
        bgMusic.pause();
        bgMusic.currentTime = 0;
    }

    // Close Letter
    closeBtn.addEventListener('click', () => {
        letterOverlay.classList.add('hidden');
        stopMusic();
    });

    // Close when clicking outside the paper
    letterOverlay.addEventListener('click', (e) => {
        if (e.target === letterOverlay) {
            letterOverlay.classList.add('hidden');
            stopMusic();
        }
    });
    // Page Navigation Logic
    let currentPage = 1;
    const totalPages = 7;
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const pageNum = document.getElementById('page-num');

    function updatePages() {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.add('hidden-page');
            page.classList.remove('active-page');
        });

        // Show current page
        const activePage = document.getElementById(`page-${currentPage}`);
        if (activePage) {
            activePage.classList.remove('hidden-page');
            activePage.classList.add('active-page');
        }

        // Update Nav UI
        pageNum.textContent = `${currentPage} / ${totalPages}`;

        prevBtn.disabled = (currentPage === 1);
        nextBtn.disabled = (currentPage === totalPages);
    }

    prevBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent ensuring click doesn't close letter if propagation issues exist
        if (currentPage > 1) {
            currentPage--;
            updatePages();
        }
    });

    nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (currentPage < totalPages) {
            currentPage++;
            updatePages();
        }
    });

    // Reset page on open
    const originalOpenHandler = giftHitbox.onclick; // Note: we used addEventListener, so this is just for context

    // We need to inject the reset into the existing open listener.
    // Since direct injection is hard with replace, we'll just rely on the state 
    // being persistent or use a separate "reset" function called inside the existing listener logic 
    // if I were rewriting it. 
    // Instead, I'll add a separate listener to the giftHitbox that resets the page count.

    // --- Magic 1: Floating Heart Burst ---
    function triggerHearts(x, y) {
        // Validation
        if (!x || !y) return;

        createHeartBurst(x, y);
    }

    // Touch Handling (Immediate response)
    window.addEventListener('touchstart', (e) => {
        // Ignore multi-touch gestures
        if (e.touches.length > 1) return;

        const touch = e.touches[0];
        const target = e.target;

        // Check exclusions (buttons, interactions)
        if (target.closest('.gift-interaction') ||
            target.closest('.close-btn') ||
            target.closest('.nav-arrow') ||
            target.tagName === 'BUTTON') return;

        // Trigger hearts
        triggerHearts(touch.clientX, touch.clientY);
    }, { passive: true });

    // Mouse Handling (Desktop)
    window.addEventListener('click', (e) => {
        const target = e.target;

        // Check exclusions
        if (target.closest('.gift-interaction') ||
            target.closest('.close-btn') ||
            target.closest('.nav-arrow') ||
            target.tagName === 'BUTTON') return;

        triggerHearts(e.clientX, e.clientY);
    });

    function createHeartBurst(x, y) {
        const heartCount = 5;
        for (let i = 0; i < heartCount; i++) {
            const heart = document.createElement('div');
            heart.classList.add('heart-burst');
            heart.innerHTML = '❤'; // Heart symbol

            // Randomize spread
            const randomX = (Math.random() - 0.5) * 50;
            const randomY = (Math.random() - 0.5) * 50;

            heart.style.left = `${x + randomX}px`;
            heart.style.top = `${y + randomY}px`;
            heart.style.fontSize = `${Math.random() * 1.5 + 1}rem`;
            heart.style.animationDelay = `${Math.random() * 0.2}s`;

            document.body.appendChild(heart);

            // Cleanup
            setTimeout(() => {
                heart.remove();
            }, 1500);
        }
    }

    // --- Magic 2: Typewriter Effect ---
    // Store original text for typewriter pages
    const typewriterPages = {
        'page-1': document.querySelector('#page-1 .letter-content'),
        'page-5': document.querySelector('#page-5 .letter-content'),
        'page-6': document.querySelector('#page-6 .letter-content'),
        'page-7': document.querySelector('#page-7 .letter-content')
    };

    // Save original HTML content
    const pageContentStore = {};
    for (let id in typewriterPages) {
        if (typewriterPages[id]) {
            pageContentStore[id] = typewriterPages[id].innerHTML; // Save layout
        }
    }

    function typeWriterEffect(pageId) {
        const container = typewriterPages[pageId];
        if (!container) return; // Not a typewriter page

        // Temporarily hide, then rebuild
        // Actually, simple typewriter is hard with HTML tags. 
        // We will just fade-in paragraphs sequentially for a nicer effect that respects HTML.

        const paragraphs = container.querySelectorAll('p, h1');
        paragraphs.forEach((p, index) => {
            p.style.opacity = '0';
            p.style.transition = 'opacity 1s ease';
            setTimeout(() => {
                p.style.opacity = '1';
            }, 500 * (index + 1));
        });
    }

    // We need to modify updatePages to trigger this
    // But since I can't easily inject into updatePages without replacing it all, 
    // I'll add a listener to the next/prev buttons to retarget the logic
    // OR simpler: just redefine updatePages right here if I could, but I can't overwrite easily.

    // The best way: Add a MutationObserver to watch for active class changes?
    // Or just hook into the existing click listeners for nav.

    // Let's hook into the nav buttons again to trigger effects
    // This is additive to the existing listeners
    function checkActivePageEffect() {
        const activePage = document.querySelector('.page.active-page');
        if (activePage) {
            typeWriterEffect(activePage.id);
        }
    }

    prevBtn.addEventListener('click', checkActivePageEffect);
    nextBtn.addEventListener('click', checkActivePageEffect);

    // Also trigger on open
    giftHitbox.addEventListener('click', () => {
        setTimeout(() => {
            // Trigger for Page 1 after splash
            typeWriterEffect('page-1');
        }, 3000);
    });

    // Create Fireflies
    const particleContainer = document.getElementById('particles-container');
    const particleCount = 30;
    for (let i = 0; i < particleCount; i++) {
        createFirefly();
    }
    function createFirefly() {
        // ... (existing firefly code) ...
        const firefly = document.createElement('div');
        firefly.classList.add('firefly');
        // Random Position
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        // Random Animation Duration & Delay
        const duration = Math.random() * 10 + 5; // 5-15s
        const delay = Math.random() * 5;
        firefly.style.left = `${x}%`;
        firefly.style.top = `${y}%`;
        firefly.style.animationDuration = `${duration}s`;
        firefly.style.animationDelay = `${delay}s`;
        particleContainer.appendChild(firefly);
    }

    // --- Live Clock Logic ---
    function updateClock() {
        const timeDisplay = document.getElementById('time-display');
        const dateDisplay = document.getElementById('date-display');
        if (!timeDisplay || !dateDisplay) return;

        const now = new Date();

        // Format Time (HH:MM)
        let hours = now.getHours();
        const minutes = now.getMinutes().toString().padStart(2, '0');
        // Optional: 12-hour format if preferred, or 24. Let's do 24 for elegance or make it smart.
        // Let's stick to 24HR for clean look, or 12HR.
        // Let's do 12-hour without AM/PM text for a cleaner look, or just standard.
        // Standard 24h:
        // const timeString = `${hours.toString().padStart(2, '0')}:${minutes}`;

        // 12-Hour format:
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        const timeString = `${hours}:${minutes}`;

        timeDisplay.textContent = timeString;

        // Format Date (Mon, Jan 1)
        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        const dateString = now.toLocaleDateString('en-US', options);
        dateDisplay.textContent = dateString;
    }

    setInterval(updateClock, 1000);
    updateClock(); // Initial call

    // --- Birthday Confetti ---
    const confettiContainer = document.querySelector('.confetti-container');
    const colors = ['#ff6b6b', '#ffd93d', '#6bcf7f', '#4d96ff', '#ff69b4', '#9b59b6'];

    function createConfetti() {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDuration = (Math.random() * 3 + 4) + 's';
        confetti.style.animationDelay = Math.random() * 2 + 's';

        confettiContainer.appendChild(confetti);

        setTimeout(() => {
            confetti.remove();
        }, 7000);
    }

    // Create confetti periodically
    setInterval(createConfetti, 300);

    // Initial burst
    for (let i = 0; i < 30; i++) {
        setTimeout(createConfetti, i * 100);
    }

    // --- Night Mode Toggle ---
    const lanternSwitch = document.getElementById('lantern-switch');
    const sceneContainer = document.querySelector('.scene-container');
    const fireworksContainer = document.getElementById('fireworks-container');

    lanternSwitch.addEventListener('click', () => {
        const wasNightMode = sceneContainer.classList.contains('night-mode');
        sceneContainer.classList.toggle('night-mode');

        // Trigger fireworks when switching TO night mode (sun to moon)
        if (!wasNightMode) {
            triggerFireworks();
        }
    });

    // Fireworks Function
    function triggerFireworks() {
        const fireworkCount = 12; // More fireworks for a grand display

        for (let i = 0; i < fireworkCount; i++) {
            setTimeout(() => {
                createFirework();
            }, i * 300); // Slightly longer delay for better pacing
        }
    }

    function createFirework() {
        const colors = [
            '#ff0844', '#ff6b6b', '#ffd700', '#ffeb3b',
            '#00ff88', '#00d9ff', '#0099ff', '#8b5cf6',
            '#ff00ff', '#ff1493', '#ff69b4', '#ffa500'
        ];
        const x = 20 + Math.random() * (window.innerWidth - 40); // Avoid edges
        const y = window.innerHeight;
        const color = colors[Math.floor(Math.random() * colors.length)];

        // Create rising firework with trail
        const firework = document.createElement('div');
        firework.className = 'firework';
        firework.style.left = `${x}px`;
        firework.style.top = `${y}px`;
        firework.style.color = color;
        firework.style.backgroundColor = color;
        fireworksContainer.appendChild(firework);

        // Explode into particles after rise
        const riseHeight = 250 + Math.random() * 200; // Varied heights
        setTimeout(() => {
            firework.remove();
            createExplosion(x, y - riseHeight, color);
        }, 1200);
    }

    function createExplosion(x, y, color) {
        const particleCount = 50 + Math.floor(Math.random() * 30); // 50-80 particles
        const patterns = ['circle', 'ring', 'heart', 'star'];
        const pattern = patterns[Math.floor(Math.random() * patterns.length)];

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'firework-particle';
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;
            particle.style.color = color;
            particle.style.backgroundColor = color;

            let angle, velocity, tx, ty;

            // Different explosion patterns
            if (pattern === 'circle') {
                angle = (Math.PI * 2 * i) / particleCount;
                velocity = 120 + Math.random() * 80;
            } else if (pattern === 'ring') {
                angle = (Math.PI * 2 * i) / particleCount;
                velocity = 150 + Math.random() * 30; // Tighter spread
            } else if (pattern === 'heart') {
                const t = (i / particleCount) * Math.PI * 2;
                angle = Math.atan2(
                    13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t),
                    16 * Math.sin(t) ** 3
                );
                velocity = 80 + Math.random() * 40;
            } else { // star
                angle = (Math.PI * 2 * i) / particleCount;
                velocity = (i % 2 === 0) ? 150 : 80; // Alternating lengths
            }

            tx = Math.cos(angle) * velocity;
            ty = Math.sin(angle) * velocity + Math.random() * 50; // Add gravity effect

            particle.style.setProperty('--tx', `${tx}px`);
            particle.style.setProperty('--ty', `${ty}px`);
            particle.style.transform = `translate(${tx}px, ${ty}px)`;

            // Random sparkle effect
            if (Math.random() > 0.5) {
                particle.style.animation += ', sparkle 0.3s infinite';
            }

            fireworksContainer.appendChild(particle);

            // Cleanup with varied timing
            setTimeout(() => {
                particle.remove();
            }, 1500 + Math.random() * 500);
        }

        // Add secondary smaller burst for realism
        if (Math.random() > 0.5) {
            setTimeout(() => {
                createSecondaryBurst(x, y + 50, color);
            }, 400);
        }
    }

    function createSecondaryBurst(x, y, color) {
        const particleCount = 20;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'firework-particle';
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;
            particle.style.color = color;
            particle.style.backgroundColor = color;
            particle.style.width = '2px';
            particle.style.height = '2px';

            const angle = (Math.PI * 2 * i) / particleCount;
            const velocity = 40 + Math.random() * 40;
            const tx = Math.cos(angle) * velocity;
            const ty = Math.sin(angle) * velocity;

            particle.style.transform = `translate(${tx}px, ${ty}px)`;
            fireworksContainer.appendChild(particle);

            setTimeout(() => {
                particle.remove();
            }, 800);
        }
    }
});
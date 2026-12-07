let currentStep = 1;
const totalSteps = 14;
let isAnimating = false;
let pipelineTimeline = null;
let pipelineResizeTimer = null;

const titles = [
  "1. The Business Context",
  "2. Data Strategy",
  "3. The Fabric Constraint",
  "4. Pivot to Local",
  "5. Data Architecture Rectifications",
  "6. The Integration Blocker",
  "7. Automating the Trigger",
  "8. The Webhook Solution",
  "9. End-to-End Architecture",
  "10. Architectural Reality Check",
  "11. Quality Assurance Layers",
  "12. Final Delivery",
  "13. Future Enhancements",
  "14. Proof of Work Hub"
];

function getSlideSteps() {
  return Array.from(document.querySelectorAll('#stageCanvas .scene-element[id^="slide"]'))
    .map((slide) => Number(slide.id.slice(5)))
    .filter(Number.isInteger)
    .sort((a, b) => a - b);
}

function updateNav(step) {
  const slideSteps = getSlideSteps();
  const currentIndex = slideSteps.indexOf(step);
  const lastStep = slideSteps[slideSteps.length - 1] ?? totalSteps;

  const navTitle = document.getElementById('navTitle');
  if (navTitle) {
    navTitle.innerText = titles[step - 1] || `Slide ${step}`;
  }

  const progressContainer = document.getElementById('navProgress');
  if (progressContainer) {
    progressContainer.innerHTML = '';
    slideSteps.forEach((slideStep, index) => {
      const dot = document.createElement('div');
      dot.className = `w-4 h-1.5 rounded-full transition-colors ${index === currentIndex ? 'bg-cyan-400' : (index < currentIndex ? 'bg-cyan-800' : 'bg-slate-700')}`;
      progressContainer.appendChild(dot);
    });
  }

  const body = document.getElementById('appBody');
  const navIcon = document.getElementById('navIcon');

  if (body) {
    body.className = "flex flex-col w-screen h-screen select-none transition-colors duration-700";

    if (step === 1 || step === lastStep) {
      body.classList.add('slide-bg-cover');
      if (navIcon) {
        navIcon.className = step === lastStep
          ? "fa-solid fa-folder-tree text-cyan-400 text-lg"
          : "fa-solid fa-server text-cyan-400 text-lg";
      }
    } else if (step === 3 || step === 6 || step === 10) {
      body.classList.add('slide-bg-alert');
      if (navIcon) {
        navIcon.className = "fa-solid fa-triangle-exclamation text-rose-400 text-lg";
      }
    } else {
      body.classList.add('slide-bg-main');
      if (navIcon) {
        navIcon.className = "fa-solid fa-server text-cyan-400 text-lg";
      }
    }
  }

  const nextBtn = document.getElementById('nextBtn');
  if (nextBtn) {
    nextBtn.style.visibility = step === lastStep ? 'hidden' : 'visible';
  }
}

function stopPipelineAnimation() {
  if (pipelineTimeline) {
    pipelineTimeline.kill();
    pipelineTimeline = null;
  }
  document.querySelectorAll('.pipeline-neon-dot').forEach((dot) => {
    dot.classList.remove('pipeline-neon-dot-active');
    if (typeof gsap !== 'undefined') {
      gsap.set(dot, { autoAlpha: 0 });
    }
  });
}

function startPipelineAnimation() {
  if (typeof gsap === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const flow = document.getElementById('pipelineFlow');
  const fabricDot = document.getElementById('pipelineFabricDot');
  const localDot = document.getElementById('pipelineLocalDot');
  if (!flow || !fabricDot || !localDot) return;

  const positionFor = (step) => {
    const card = flow.querySelector(`[data-pipeline-step="${step}"]`);
    if (!card) return { left: 0, top: 0 };
    const cardBounds = card.getBoundingClientRect();
    const flowBounds = flow.getBoundingClientRect();
    return {
      left: cardBounds.left - flowBounds.left + cardBounds.width / 2,
      top: cardBounds.top - flowBounds.top + cardBounds.height / 2
    };
  };

  const timeline = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });
  pipelineTimeline = timeline;

  const localStart = positionFor(1);
  const fabricStart = positionFor(3);
  gsap.set(localDot, { ...localStart, autoAlpha: 1 });
  gsap.set(fabricDot, { ...fabricStart, autoAlpha: 0 });
  localDot.classList.add('pipeline-neon-dot-active');
  fabricDot.classList.remove('pipeline-neon-dot-active');

  const moveThrough = (dot, from, to) => {
    for (let step = from; step <= to; step++) {
      timeline.to(dot, {
        ...positionFor(step),
        autoAlpha: 1,
        duration: 0.48,
        ease: 'power1.inOut'
      });
    }
  };

  const crossHandoff = (fromDot, toDot, targetStep) => {
    const targetPosition = positionFor(targetStep);
    timeline.to(fromDot, {
      ...targetPosition,
      autoAlpha: 0.35,
      duration: 0.72,
      ease: 'power2.inOut'
    });
    timeline.set(fromDot, { autoAlpha: 0 });
    timeline.set(toDot, { ...targetPosition, autoAlpha: 1 });
    timeline.call(() => {
      fromDot.classList.remove('pipeline-neon-dot-active');
      toDot.classList.add('pipeline-neon-dot-active');
    });
  };

  moveThrough(localDot, 2, 2);
  crossHandoff(localDot, fabricDot, 3);
  moveThrough(fabricDot, 4, 6);
  timeline.to({}, { duration: 0.85 });
  crossHandoff(fabricDot, localDot, 7);
  moveThrough(localDot, 8, 10);
  crossHandoff(localDot, fabricDot, 11);
  moveThrough(fabricDot, 11, 16);
  timeline.to({}, { duration: 0.85 });
  crossHandoff(fabricDot, localDot, 17);
  moveThrough(localDot, 18, 20);
  crossHandoff(localDot, fabricDot, 21);
  moveThrough(fabricDot, 22, 26);
  timeline.to([fabricDot, localDot], { autoAlpha: 0, duration: 0.35 });
  timeline.set(localDot, { ...localStart, autoAlpha: 1 });
  timeline.set(fabricDot, { ...fabricStart, autoAlpha: 0 });
  timeline.call(() => {
    fabricDot.classList.remove('pipeline-neon-dot-active');
    localDot.classList.add('pipeline-neon-dot-active');
  });
}

function showSlide(targetStep, forceReset = false) {
  const incomingSlide = document.getElementById(`slide${targetStep}`);
  if (!incomingSlide) return;

  stopPipelineAnimation();
  if (typeof gsap !== 'undefined') {
    gsap.killTweensOf("*");
  }

  const outgoingSlide = document.getElementById(`slide${currentStep}`);
  updateNav(targetStep);

  if (forceReset || currentStep === targetStep || typeof gsap === 'undefined') {
    for (let i = 1; i <= totalSteps; i++) {
      const el = document.getElementById(`slide${i}`);
      if (el) {
        el.classList.remove('scene-visible');
        if (typeof gsap !== 'undefined') {
          gsap.set(el, { clearProps: "all" });
          const children = el.querySelectorAll('.slide-card, .grid > div, code, .border-slate-700');
          gsap.set(children, { clearProps: "all" });
        }
      }
    }

    incomingSlide.classList.add('scene-visible');
    if (typeof gsap !== 'undefined') {
      gsap.set(incomingSlide, { opacity: 1, scale: 1, y: 0 });
    } else {
      incomingSlide.style.opacity = '1';
    }
    currentStep = targetStep;
    isAnimating = false;
    animateChildCards(incomingSlide);
    if (targetStep === 9) startPipelineAnimation();
    return;
  }

  isAnimating = true;

  if (outgoingSlide) {
    gsap.to(outgoingSlide, {
      opacity: 0,
      scale: 0.94,
      y: -20,
      duration: 0.3,
      ease: "power2.inOut",
      onComplete: () => {
        outgoingSlide.classList.remove('scene-visible');
        gsap.set(outgoingSlide, { clearProps: "all" });

        incomingSlide.classList.add('scene-visible');
        gsap.fromTo(incomingSlide,
          { opacity: 0, scale: 1.04, y: 20 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.4,
            ease: "power3.out",
            onComplete: () => {
              isAnimating = false;
              currentStep = targetStep;
              if (targetStep === 9) startPipelineAnimation();
            }
          }
        );

        animateChildCards(incomingSlide);
      }
    });
  } else {
    incomingSlide.classList.add('scene-visible');
    gsap.set(incomingSlide, { opacity: 1, scale: 1, y: 0 });
    isAnimating = false;
    currentStep = targetStep;
    animateChildCards(incomingSlide);
    if (targetStep === 9) startPipelineAnimation();
  }
}

function animateChildCards(container) {
  if (typeof gsap === 'undefined') return;
  const childElements = container.querySelectorAll('.slide-card, .grid > div, code, .border-slate-700');
  if (childElements.length > 0) {
    gsap.fromTo(childElements,
      { opacity: 0, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.35,
        stagger: 0.04,
        ease: "power2.out",
        delay: 0.05
      }
    );
  }
}

function restartStory() {
  showSlide(1, true);
}

function goToLastPage() {
  const slideSteps = getSlideSteps();
  showSlide(slideSteps[slideSteps.length - 1] ?? totalSteps);
}

function nextScene() {
  const slideSteps = getSlideSteps();
  const currentIndex = slideSteps.indexOf(currentStep);
  if (currentIndex >= 0 && currentIndex < slideSteps.length - 1) {
    showSlide(slideSteps[currentIndex + 1]);
  }
}

function prevScene() {
  const slideSteps = getSlideSteps();
  const currentIndex = slideSteps.indexOf(currentStep);
  if (currentIndex > 0) {
    showSlide(slideSteps[currentIndex - 1]);
  }
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === ' ') nextScene();
  if (e.key === 'ArrowLeft') prevScene();
});

window.addEventListener('resize', () => {
  window.clearTimeout(pipelineResizeTimer);
  if (currentStep === 9) {
    pipelineResizeTimer = window.setTimeout(() => {
      stopPipelineAnimation();
      startPipelineAnimation();
    }, 200);
  }
});

async function fetchSlidePart(filename) {
  const res = await fetch(filename, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} loading ${filename}`);
  }
  return res.text();
}

async function initPresentation() {
  const stage = document.getElementById('stageCanvas');
  if (!stage) return;

  const results = await Promise.allSettled([
    fetchSlidePart('slides-part1.html'),
    fetchSlidePart('slides-part2.html')
  ]);

  const loadedHtml = [];
  const errors = [];

  for (const result of results) {
    if (result.status === 'fulfilled') {
      loadedHtml.push(result.value);
    } else {
      errors.push(result.reason?.message || String(result.reason));
    }
  }

  if (loadedHtml.length === 0) {
    throw new Error(errors.join('; ') || 'No slide files could be loaded.');
  }

  stage.insertAdjacentHTML('beforeend', loadedHtml.join('\n'));

  const firstAvailableSlide = document.querySelector('#stageCanvas .scene-element[id^="slide"]');
  if (firstAvailableSlide) {
    const startStep = parseInt(firstAvailableSlide.id.replace('slide', ''), 10) || 1;
    showSlide(startStep, true);
  } else {
    throw new Error('Slide files loaded, but no #slide* elements were found.');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  initPresentation().catch((err) => {
    console.error('Presentation init error:', err);
    const stage = document.getElementById('stageCanvas');
    if (stage) {
      stage.innerHTML = `<div class="text-center text-rose-400 font-mono p-8 space-y-2">
        <div>Unable to load slide files. Run via a local web server (e.g. Live Server or python -m http.server).</div>
        <div class="text-xs text-slate-400">${err.message}</div>
      </div>`;
    }
  });
});
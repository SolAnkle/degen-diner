import confetti from 'canvas-confetti';

export function fireConfetti() {
  // Burst from the center
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#f97316', '#facc15', '#22c55e', '#8b5cf6', '#ec4899'],
  });
}

export function fireCoins() {
  // Gold coin shower
  const defaults = {
    spread: 360,
    ticks: 100,
    gravity: 0.5,
    decay: 0.94,
    startVelocity: 30,
    colors: ['#f97316', '#facc15', '#fcd34d'],
    shapes: ['circle' as const],
    scalar: 1.2,
  };

  confetti({
    ...defaults,
    particleCount: 50,
    origin: { x: 0.3, y: 0.3 },
  });

  confetti({
    ...defaults,
    particleCount: 50,
    origin: { x: 0.7, y: 0.3 },
  });
}

export function fireSideCanons() {
  const end = Date.now() + 500;

  const frame = () => {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#f97316', '#facc15', '#22c55e'],
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#f97316', '#facc15', '#22c55e'],
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  };

  frame();
}

export function fireEmoji(emoji: string) {
  const scalar = 2;
  const particle = confetti.shapeFromText({ text: emoji, scalar });

  confetti({
    shapes: [particle],
    scalar,
    particleCount: 30,
    spread: 100,
    origin: { y: 0.6 },
    gravity: 1.2,
    ticks: 200,
  });
}

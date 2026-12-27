type Site = { render: () => void; start: () => void };

const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

// how long the website slides before the zoom starts (ms)
const SLIDE_HEAD_START = 560;

export async function playIntro({ render, start }: Site) {
  const root = document.documentElement;
  const intro = document.getElementById('intro');
  const app = document.getElementById('app');
  let rendered = false;
  const renderOnce = () => {
    if (rendered) return;
    rendered = true;
    render();
  };

  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  try {
    if (!intro || !app) return;

    await Promise.race([
      Promise.all([
        document.fonts.load('600 1em Poppins'),
        document.fonts.load('1em Bungee'),
      ]),
      wait(1500),
    ]);

    const name = intro.querySelector<HTMLElement>('.intro-name')!;
    const first = intro.querySelector<HTMLElement>('.intro-first')!;
    const last = intro.querySelector<HTMLElement>('.intro-last')!;

    // split "panimdim" into one span per letter
    const letters = Array.from(last.textContent!.trim()).map(char => {
      const span = document.createElement('span');
      span.textContent = char;
      return span;
    });
    last.replaceChildren(...letters);

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ease = 'cubic-bezier(.22, 1, .36, 1)';
    const enterFrom = (transform: string) => [
      { opacity: 0, transform: reduce ? 'none' : transform },
      { opacity: 1, transform: 'none' },
    ];

    // entrance
    intro.classList.add('ready');
    const entrance = [
      first.animate(enterFrom('translateX(-60vw)'), {
        duration: 800, easing: ease, fill: 'both',
      }),
      ...letters.map((letter, i) =>
        letter.animate(enterFrom('translateY(100%)'), {
          duration: 500, delay: 800 + i * 90, easing: ease, fill: 'both',
        }),
      ),
    ];
    await Promise.all(entrance.map(a => a.finished));

    await wait(1000); // hold

    // build the page now (still hidden), so nothing stutters mid-zoom
    renderOnce();

    // website slides down first
    app.classList.add('intro-slide');
    const slide = app.animate(
      reduce
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }],
      { duration: 1400, easing: 'cubic-bezier(.76, 0, .24, 1)' },
    );

    // zoom in: starts shortly after the slide
    const zoom = name.animate(
      [
        { transform: 'scale(1)' },
        { transform: reduce ? 'none' : 'scale(300)' },
      ],
      {
        duration: 1600,
        delay: SLIDE_HEAD_START,
        easing: 'cubic-bezier(.5, 0, .75, 0)',
        fill: 'forwards',
      },
    );

    // fade the text while it zooms
    const fade = name.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      {
        duration: 1100,
        delay: SLIDE_HEAD_START + 500,
        easing: 'ease-in-out',
        fill: 'forwards',
      },
    );

    await Promise.all([slide.finished, zoom.finished, fade.finished]);
  } finally {
    intro?.remove();
    app?.classList.remove('intro-slide');
    root.classList.remove('intro-lock', 'intro-hide');
    renderOnce();
    start();
  }
}
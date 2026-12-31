/* =============================================================================
   DejaVu Softworks — Game registry (single source of truth)
   Loaded by the homepage (cards + quick view) and by every game page
   (press kit). Asset paths are relative to the site root; the shared runtime
   (scripts.js) prefixes them with the page's data-root automatically.

   Optional fields per game:
   - previewVideo: 'assets/<slug>/preview.webm' (or .mp4). Crossfades over the
                   cover art on mouse hover in the catalog. Empty = cover only.
   - previewGif:   'assets/<slug>/preview.gif'. Used only if previewVideo is
                   empty. Empty = cover only.
   - pressKitUrl:  'assets/<slug>/presskit.zip'. Enables the download button
                   in the Press Kit dialog. Empty = button hidden.
   ============================================================================= */
window.DEJAVU_DATA = {
  studio: {
    name: 'DejaVu Softworks',
    bio: {
      en: 'DejaVu Softworks is an independent studio focused on compact, mechanics-first games with clear rules and responsive controls.',
      es: 'DejaVu Softworks es un estudio independiente centrado en juegos compactos con reglas claras y controles precisos.'
    }
  },

  games: [
    {
      id: 'platformer',
      number: '01',
      title: 'Another 2D Platformer',
      icon: 'assets/another-2d-platformer/a2dp_icon.png',
      titleArt: 'assets/another-2d-platformer/a2dp_title.png',
      gallery: [
        'assets/another-2d-platformer/a2dp_title.png',
        'assets/another-2d-platformer/a2dp_1.png',
        'assets/another-2d-platformer/a2dp_2.png',
        'assets/another-2d-platformer/a2dp_3.png',
        'assets/another-2d-platformer/a2dp_4.png',
        'assets/another-2d-platformer/a2dp_5.png',
        'assets/another-2d-platformer/a2dp_6.png',
        'assets/another-2d-platformer/a2dp_7.png'
      ],
      pageUrl: 'games/another-2d-platformer/',
      playUrl: 'https://play.google.com/store/apps/details?id=com.DejaVuSoftworks.Another2DPlatformer',
      itchUrl: 'https://zeroretro.itch.io/another-2d-platformer',
      theme: {
        primary: '#D94A38',
        primaryHover: '#C43D2C',
        secondary: '#2B7BBB',
        secondaryInk: '#FFFFFF'
      },
      previewVideo: '',
      previewGif: '',
      pressKitUrl: '',
      tags: {
        en: ['PLATFORMER', '16 LEVELS', 'PIXEL ART'],
        es: ['PLATAFORMAS', '16 NIVELES', 'PIXEL ART']
      },
      description: {
        en: '2D pixel-art platformer across 16 handcrafted levels. Run, jump, avoid traps, and collect coins and stars.',
        es: 'Plataformas 2D en pixel art con 16 niveles diseñados a mano. Corre, salta, esquiva trampas y recoge monedas y estrellas.'
      },
      mechanics: {
        en: [
          '16 self-contained levels with progressive obstacle layouts and enemy patterns.',
          'Play with keyboard, gamepad or touch controls.',
          'Coin collection and 3-star completion rating on every stage.'
        ],
        es: [
          '16 niveles cerrados con diseño progresivo de obstáculos y patrones enemigos.',
          'Juega con teclado, mando o controles táctiles.',
          'Recolección de monedas y valoración de hasta 3 estrellas en cada fase.'
        ]
      },
      specs: {
        genre: { en: '2D Platformer', es: 'Plataformas 2D' },
        visual: { en: '2D Pixel Art', es: 'Pixel Art 2D' },
        scope: { en: '16 Handcrafted Levels', es: '16 niveles a mano' },
        store: { en: 'Google Play · itch.io', es: 'Google Play · itch.io' }
      }
    },
    {
      id: 'shield',
      number: '02',
      title: 'Shield Defender',
      icon: 'assets/shield-defender/sd_icon.png',
      titleArt: 'assets/shield-defender/sd_title.png',
      gallery: [
        'assets/shield-defender/sd_title.png',
        'assets/shield-defender/sd_1.png',
        'assets/shield-defender/sd_2.png',
        'assets/shield-defender/sd_3.png',
        'assets/shield-defender/sd_4.png'
      ],
      pageUrl: 'games/shield-defender/',
      playUrl: 'https://play.google.com/store/apps/details?id=com.DejaVuSoftworks.ShieldDefender',
      itchUrl: 'https://zeroretro.itch.io/shield-defender',
      theme: {
        primary: '#1F8A5B',
        primaryHover: '#187349',
        secondary: '#E5A91A',
        secondaryInk: '#121212'
      },
      previewVideo: '',
      previewGif: '',
      pressKitUrl: '',
      tags: {
        en: ['REFLEX ARCADE', 'SCORE ATTACK'],
        es: ['ARCADE REFLEJOS', 'SCORE ATTACK']
      },
      description: {
        en: 'Four-direction reflex arcade: block projectiles, time Just Guard parries, and survive double bursts and feints to beat your high score.',
        es: 'Arcade de reflejos en cuatro direcciones: bloquea proyectiles, sincroniza tus Just Guard y supera las ráfagas dobles y fintas para batir tu récord.'
      },
      mechanics: {
        en: [
          'Four surrounding enemies firing projectiles toward the center.',
          'Time your turns for Just Guard parries and combo multipliers.',
          'Intercept golden projectiles for double score; watch for double bursts and feints.',
          'Play with keyboard, gamepad, mouse or touch controls.'
        ],
        es: [
          'Cuatro enemigos en el perímetro disparando proyectiles hacia el centro.',
          'Sincroniza tus giros para conseguir Just Guard y multiplicadores de combo.',
          'Intercepta proyectiles dorados para duplicar la puntuación y supera las ráfagas dobles y fintas.',
          'Juega con teclado, mando, ratón o controles táctiles.'
        ]
      },
      specs: {
        genre: { en: 'Reflex Arcade', es: 'Arcade de reflejos' },
        visual: { en: '2D Arcade', es: 'Arcade 2D' },
        scope: { en: 'Endless Score Attack', es: 'Rondas infinitas / Récord' },
        store: { en: 'Google Play · itch.io', es: 'Google Play · itch.io' }
      }
    }
  ]
};

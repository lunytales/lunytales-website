const alexaCommand = "Alexa, abre cuentos luna";
const alexaInvocation = `«${alexaCommand}»`;

export const alexaHeroPromptEs = {
  lead: "Solo di...",
  command: alexaCommand,
};

export const heroMobileSubtitleEs = "Historias originales y música relajante para dormir. Disfruta de Cuentos Luna gratis en Amazon Alexa.";

export const heroAtmosphereEs = {
  pause: "Pausar animación",
  resume: "Reanudar animación",
};

export const es = {
  meta: {
    title: "Cuentos para dormir para niños | Luny Tales",
    description: "Descubre cuentos para dormir para niños de 3 a 8 años. Historias breves, cálidas y memorables para acompañar la rutina de sueño en familia.",
    ogTitle: "Cuentos para dormir para niños | Luny Tales",
    ogDescription: "Descubre cuentos para dormir para niños de 3 a 8 años. Historias breves, cálidas y memorables para acompañar la rutina de sueño en familia.",
    twitterTitle: "Cuentos para dormir para niños | Luny Tales",
    twitterDescription: "Descubre cuentos para dormir para niños de 3 a 8 años. Historias breves, cálidas y memorables para acompañar la rutina de sueño en familia.",
  },
  a11y: {
    skipToContent: "Saltar al contenido",
    mainNav: "Navegación principal",
    openMenu: "Abrir menú",
    languageSwitcher: "Selector de idioma",
    switchToEs: "Cambiar a Español",
    switchToEn: "Cambiar a English",
    cookieRegion: "Preferencias de cookies",
  },
  nav: {
    include: "Ver qué incluye",
    how: "Cómo funciona",
    faq: "Preguntas frecuentes",
    home: "Ir a la página principal",
    languageEs: "Español",
    languageEn: "English",
  },
  hero: {
    titleImageSrc: "assets/img/cuentos-luna-hero.svg",
    mascotImageSrc: "assets/img/mascota.webp",
    logoAlt: "Cuentos Luna",
    title: "Cuentos y música para acompañar sus noches",
    subtitle: "Historias originales y melodías relajantes para hacer de la hora de dormir un momento mágico. Disfruta de Cuentos Luna completamente gratis en Amazon Alexa.",
    buyNow: "Abrir gratis en Alexa",
    buyAria: "Abrir gratis en Alexa la skill Cuentos Luna (se abre en una nueva pestaña)",
    includeCta: "Cómo funciona",
    mascotAlt: "Luny, el búho mascota de Luny Tales",
  },
  includes: {
    title: "Un mundo por descubrir",
    items: [
      {
        title: "Audiocuentos originales",
        note: "Historias que despiertan la imaginación y siembran valores.",
      },
      {
        title: "Música para dormir",
        note: "Melodías suaves para terminar el día con calma.",
      },
      {
        title: "Historias de temporada",
        note: "Cuentos especiales que llegan con la magia de cada celebración.",
      },
      {
        title: "Completamente gratis",
        note: "Disfruta de Cuentos Luna en Alexa, sin suscripciones.",
      },
    ],
  },
  stories: {
    title: "A dormir en 3 cuentos",
    subtitle: "3 cuentos que siembran valores mientras tus hijos descansan.",
    items: [
      {
        imageAlt: "Portada del cuento: ¿Quién vive en la cueva?",
        title: "¿Quién vive en la cueva?",
        description: "Timo descubre, a través del eco, cómo se sienten sus amigos.",
      },
      {
        imageAlt: "Portada del cuento: Donde florecen los deseos",
        title: "Donde florecen los deseos",
        description: "Galen aprende que sus acciones hacen que las estrellas viajen a su jardín.",
      },
      {
        imageAlt: "Portada del cuento: Lira y la lluvia de risas",
        title: "Lira y la lluvia de risas",
        description: "Una golondrina que no se rinde hasta que el bosque vuelve a sonreír.",
      },
    ],
    buyNow: "Comprar ahora",
    buyAria: "Comprar ahora Luny Tales en Hotmart (sección cuentos)",
    demo: "Ver demo",
    demoAria: "Ver demo (PDF) — se abre en una nueva pestaña",
  },
  how: {
    title: "La magia comienza con tu voz",
    items: [
      {
        title: "Llama a Luny",
        description: `Solo di ${alexaInvocation} en tu dispositivo y Luny te dará la bienvenida.`,
      },
      {
        title: "Elige cuento o música",
        description: "Déjate sorprender por una historia seguida de una canción, o disfruta de nuestra colección musical.",
      },
      {
        title: "Descansa y sueña",
        description: "La experiencia termina en silencio, sin interrumpir el descanso.",
      },
    ],
  },
  faq: {
    title: "Preguntas frecuentes",
    subtitle: "Respuestas claras para ayudarte antes de comprar.",
    heroLead: "Todo lo que necesitas saber sobre la compra y el uso de Luny Tales, explicado de forma clara, amable y fácil de encontrar.",
    toc: {
      title: "Explora por tema",
      cards: [
        {
          icon: "✦",
          title: "Compra",
          description: "Qué recibes y cómo funciona el pago",
        },
        {
          icon: "☾",
          title: "Acceso",
          description: "Cómo entrar y encontrar tu contenido",
        },
        {
          icon: "♪",
          title: "Uso",
          description: "Dispositivos, internet y Alexa",
        },
        {
          icon: "★",
          title: "Próximamente",
          description: "Nuevos cuentos y edición impresa",
        },
      ],
    },
    panel: {
      title: "Respuestas rápidas",
      description: "Respuestas claras sobre compra, acceso y uso de Luny Tales.",
    },
    groups: [
      {
        id: "compra",
        title: "Compra",
      },
      {
        id: "acceso",
        title: "Acceso",
      },
      {
        id: "uso",
        title: "Uso",
      },
      {
        id: "futuro",
        title: "Próximamente",
      },
    ],
    items: [
      {
        question: "¿Qué recibo exactamente al comprar Luny Tales?",
        answer: "Recibes un cuento ilustrado en PDF interactivo diseñado para acompañar la rutina de dormir. Dentro del PDF encontrarás los enlaces para acceder al contenido de audio disponible para esa experiencia.",
      },
      {
        question: "¿La compra es un pago único o una suscripción?",
        answer: "Es una compra única. No es una suscripción mensual.",
      },
      {
        question: "¿Cómo accedo a mi compra después de pagar?",
        answer: "Actualmente, la compra se procesa a través de Hotmart. Después de completar el pago, Hotmart te mostrará los pasos para acceder a tu contenido. Si en algún momento no logras encontrarlo, revisa primero tu compra dentro de esa plataforma.",
      },
      {
        question: "¿Puedo volver a descargarlo después?",
        answer: "Sí. Podrás volver a acceder a tu compra y descargarla desde tu cuenta de Hotmart, según las opciones habilitadas en esa plataforma. Si en algún momento no encuentras tu contenido, revisa primero tu acceso dentro de Hotmart.",
      },
      {
        question: "¿En qué dispositivos puedo usarlo?",
        answer: "Puedes leerlo en celular, tablet o computadora, en cualquier dispositivo que cuente con un lector de PDF. La experiencia está pensada para ser flexible y fácil de usar en distintos formatos.",
      },
      {
        question: "¿Necesito internet para leerlo o escucharlo?",
        answer: "Para acceder a la compra y abrir los enlaces de audio sí puedes necesitar conexión. Una vez descargado el PDF, su lectura depende del dispositivo en el que lo uses.",
      },
      {
        question: "¿Cómo funciona con Alexa?",
        answer: "Para usar Luny Tales con Alexa, abre la app de Alexa y entra a la opción Más en la barra inferior. Luego ve a Skills y Juegos, busca Cuentos Luna y habilita la skill. Después de activarla, puedes pedirle a tus dispositivos Echo que abran la skill diciendo: “Alexa, abre Cuentos Luna”.",
      },
      {
        question: "¿Habrá más cuentos o una versión impresa?",
        answer: "Sí. Luny Tales está pensado para crecer con nuevos cuentos, futuros tomos y una posible versión impresa.",
      },
    ],
    helpTitle: "¿Necesitas ayuda adicional?",
    helpText: "Si tu duda no aparece aquí, escríbenos y te ayudamos personalmente.",
  },
  footer: {
    tagline: "Cuentos, audio y música para dormir.",
    navTitle: "Navegación",
    legalTitle: "Legal",
    navInclude: "Qué incluye",
    navHow: "Cómo funciona",
    navBuy: "Comprar",
    contactTitle: "Escríbenos",
    email: "hola@lunytales.com",
    emailButton: "Enviar correo",
    mascotAlt: "Luny, el búho mascota de Luny Tales",
    legalFaq: "Preguntas frecuentes",
    legalPrivacy: "Privacidad",
    legalTerms: "Términos",
    legalCookies: "Preferencias de cookies",
  },
  cookie: {
    textLine1: "Queremos ofrecerte la mejor experiencia posible. Usamos cookies para mejorar el contenido y entender cómo nos visitas.",
    textLine2: "Puedes aceptarlas o rechazarlas cuando quieras.",
    accept: "Aceptar",
    reject: "Rechazar",
  },
} as const;

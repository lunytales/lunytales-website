import { SITE_CONFIG } from "../config/site";

const homeTitle = "Luna Stories | Bedtime Stories and Music by Luny Tales";
const homeDescription = "Luna Stories is the upcoming English Alexa skill from Luny Tales. Cuentos Luna offers free bedtime stories and music in Spanish on Amazon Alexa.";

export const en = {
  meta: {
    title: homeTitle,
    description: homeDescription,
    ogTitle: homeTitle,
    ogDescription: homeDescription,
    twitterTitle: homeTitle,
    twitterDescription: homeDescription,
  },
  a11y: {
    skipToContent: "Skip to content",
    mainNav: "Main navigation",
    openMenu: "Open menu",
    languageSwitcher: "Language selector",
    switchToEs: "Switch to Español",
    switchToEn: "Switch to English",
    cookieRegion: "Cookie preferences",
  },
  nav: {
    include: "See what's included",
    how: "How it works",
    faq: "FAQ",
    home: "Return to website",
    languageEs: "Español",
    languageEn: "English",
  },
  hero: {
    logoAlt: "Luna Stories",
    title: "Stories and music to keep them company at night",
    subtitle: "Original stories and soothing melodies make bedtime magical. Luna Stories is coming to Alexa in English. Enjoy Cuentos Luna free in Spanish on Amazon Alexa.",
    subtitleMobile: "Bedtime stories and music. Luna Stories is coming in English. Enjoy Cuentos Luna free in Spanish on Alexa.",
    primaryCta: "Coming soon in English",
    primaryCtaAria: "Luna Stories.",
    secondaryCta: "How it works",
    mascotAlt: "Luny, the owl mascot of Luny Tales",
    promptLead: "Coming to Alexa...",
    promptMessage: "Luna Stories",
    pause: "Pause animation",
    resume: "Resume animation",
  },
  includes: {
    title: "A world to discover",
    items: [
      {
        title: "Original audio stories",
        note: "Stories that spark imagination and nurture values.",
      },
      {
        title: "Music for sleep",
        note: "Gentle melodies to end the day calmly.",
      },
      {
        title: "Seasonal stories",
        note: "Special tales that bring the magic of each celebration.",
      },
      {
        title: "Completely free",
        note: "Enjoy Cuentos Luna in Spanish on Alexa, with no subscriptions.",
      },
    ],
  },
  stories: {
    title: "Bedtime in 3 stories",
    subtitle: "3 stories that plant values while your children rest.",
    items: [
      {
        imageAlt: "Story cover: Who lives in the cave?",
        title: "Who lives in the cave?",
        description: "Through echoes, Timo discovers how his friends feel.",
      },
      {
        imageAlt: "Story cover: Where wishes bloom",
        title: "Where wishes bloom",
        description: "Galen learns that his actions make the stars travel to his garden.",
      },
      {
        imageAlt: "Story cover: Lira and the rain of laughter",
        title: "Lira and the rain of laughter",
        description: "A swallow who never gives up until the forest smiles again.",
      },
    ],
    buyNow: "Buy now",
    buyAria: "Buy Luny Tales now on Hotmart (stories section)",
    demo: "View demo",
    demoAria: "View demo (PDF) opens in a new tab",
  },
  how: {
    title: "The magic starts with your voice",
    items: [
      {
        title: "Call Luny",
        description: `For Cuentos Luna in Spanish, say “${SITE_CONFIG.alexaVoiceCommandEs}” on your device. Luny will welcome you.`,
      },
      {
        title: "Choose a story or music",
        description: "Let a story followed by a song surprise you, or enjoy our music collection.",
      },
      {
        title: "Rest and dream",
        description: "The experience ends quietly, letting everyone rest undisturbed.",
      },
    ],
  },
  faq: {
    title: "Frequently Asked Questions",
    subtitle: "Clear answers to help you decide before buying.",
    heroLead: "Everything you need to know about buying and using Luny Tales, explained in a clear, kind, and easy-to-find way.",
    toc: {
      title: "Explore by topic",
      cards: [
        {
          icon: "✦",
          title: "Purchase",
          description: "What you get and how payment works",
        },
        {
          icon: "☾",
          title: "Access",
          description: "How to find and open your content",
        },
        {
          icon: "♪",
          title: "Use",
          description: "Devices, internet, and Alexa",
        },
        {
          icon: "★",
          title: "Coming soon",
          description: "New stories and printed edition",
        },
      ],
    },
    panel: {
      title: "Quick answers",
      description: "Clear answers about purchase, access, and daily use.",
    },
    groups: [
      {
        id: "purchase",
        title: "Purchase",
      },
      {
        id: "access",
        title: "Access",
      },
      {
        id: "usage",
        title: "Use",
      },
      {
        id: "future",
        title: "Coming soon",
      },
    ],
    items: [
      {
        question: "What exactly do I receive when I buy Luny Tales?",
        answer: "You receive an illustrated interactive PDF designed to support the bedtime routine. Inside the PDF, you will find the links to access the audio content available for that experience.",
      },
      {
        question: "Is this a one-time purchase or a subscription?",
        answer: "It is a one-time purchase, not a monthly subscription.",
      },
      {
        question: "How do I access my purchase after paying?",
        answer: "At the moment, the purchase is processed through Hotmart. After completing your payment, Hotmart will show you the steps to access your content. If you cannot find it later, first check your purchase inside that platform.",
      },
      {
        question: "Can I download it again later?",
        answer: "Yes. You will be able to access your purchase and download it again through your Hotmart account, depending on the options enabled on that platform. If you cannot find your content later, first check your access inside Hotmart.",
      },
      {
        question: "What devices can I use it on?",
        answer: "You can read it on a phone, tablet, or computer, as long as the device has a PDF reader. The experience is designed to be flexible and easy to use across different formats.",
      },
      {
        question: "Do I need internet to read or listen to it?",
        answer: "You may need an internet connection to access your purchase and open the audio links. Once the PDF is downloaded, you can read it on your device.",
      },
      {
        question: "Can I use Luna Stories on Alexa?",
        answer: "Luna Stories is the upcoming English-language skill. Cuentos Luna is available now in Spanish, free on Amazon Alexa. In the Alexa app, look for Cuentos Luna under Skills & Games to enable it.",
      },
      {
        question: "Will there be more stories or a printed version?",
        answer: "Yes. Luny Tales is designed to grow with new stories, future volumes, and a possible printed edition.",
      },
    ],
    helpTitle: "Need additional help?",
    helpText: "If your question is not listed here, contact us and we will help you personally.",
  },
  footer: {
    tagline: "Stories, audio, and music for sleep.",
    navTitle: "Navigation",
    legalTitle: "Legal",
    navInclude: "What's included",
    navHow: "How it works",
    navBuy: "Buy",
    contactTitle: "Contact us",
    email: "hello@lunytales.com",
    emailButton: "Send email",
    mascotAlt: "Luny, the owl mascot of Luny Tales",
    legalFaq: "Frequently Asked Questions",
    legalPrivacy: "Privacy",
    legalTerms: "Terms",
    legalCookies: "Cookie preferences",
  },
  cookie: {
    textLine1: "We want to offer you the best possible experience. We use cookies to improve the content and understand how you visit us.",
    textLine2: "You can accept or reject them whenever you want.",
    accept: "Accept",
    reject: "Reject",
  },
} as const;

/**
 * Reusable Mobile-First Birthday Keepsake Configuration
 * Edit statically or customize live in the UI to generate a compact shareable `?card=...` URL.
 */

export const DEFAULT_BIRTHDAY_CONFIG = {
  cardId: "smriti-b1-demo",
  theme: "heritage", // 'heritage' | 'rosewood' | 'botanical' | 'starlight'
  recipientName: "Nusrat",
  recipientNickname: "Nusrat",
  dedicationLine: "To my favorite person",
  turningAge: 25,
  birthdayDate: "2026-11-02",
  formattedDate: "2 November 2026",
  subDateLine: "Monday · A Day Worth Celebrating",
  senderName: "Rahat",
  fromLine: "From Rahat",
  waxInitials: "N",
  milestoneCount: "877",
  milestoneLabel: "Days of Memories",

  music: {
    preset: "happy-birthday", // 'happy-birthday' | 'starlight-lullaby' | 'golden-waltz' | 'custom-audio'
    customUrl: "",
  },

  cover: {
    forText: "For Nusrat",
    hint: "Pull the ribbon to untie",
    fallbackTap: "or tap to open",
  },

  candleStage: {
    heading: "Make a Wish",
    tapHint: "Tap the polaroid to blow out the candles",
    micHint: "or blow into mic",
    wishSuccess: "Happy Birthday! Unfolding your keepsake...",
  },

  polaroids: [
    {
      id: "mem-1",
      title: "First Autumn Walk",
      date: "12 Oct 2024",
      caption: "When a quick evening walk turned into two hours of talking under golden skies.",
      illustration: "sunset",
      imageUrl: "",
      rotation: -3,
    },
    {
      id: "mem-2",
      title: "Rooftop Evening",
      date: "20 Jan 2025",
      caption: "Wrapped in warm shawls, counting city lights, and dreaming about the year ahead.",
      illustration: "stars",
      imageUrl: "",
      rotation: 2.5,
    },
    {
      id: "mem-3",
      title: "Rainy Night Tea",
      date: "03 Jul 2025",
      caption: "Cardamom tea by the fogged-up window while the monsoon poured outside.",
      illustration: "coffee",
      imageUrl: "",
      rotation: -1.5,
    },
    {
      id: "mem-4",
      title: "Last Birthday",
      date: "02 Nov 2025",
      caption: "Still smiling at how surprised you were when the cake arrived.",
      illustration: "garden",
      imageUrl: "",
      rotation: 3,
    },
  ],

  letter: {
    heading: "A Letter for You",
    sealHint: "Tap to break the seal",
    salutation: "Dearest Nusrat,",
    paragraphs: [
      "Happy Birthday! Every year around this day, I find myself thinking about how effortlessly you bring warmth, curiosity, and quiet laughter into every room.",
      "Through busy mornings, sudden rainstorms, and late-night conversations, watching you grow kinder and braver has been one of my favorite things in the world.",
      "May this new year bring you unhurried mornings, stories that stay with you, and every small miracle you have been quietly wishing for.",
    ],
    closing: "Always rooting for you,",
    signature: "Rahat",
  },

  openWhenEnvelopes: [
    {
      id: "ow-1",
      label: "Open when you feel low",
      title: "For Heavy Days",
      message:
        "Take a deep breath and make yourself a warm cup of tea. Remember how many storms you have already walked through with grace—and remember I am always one call away.",
    },
    {
      id: "ow-2",
      label: "Open when you miss me",
      title: "Across Any Distance",
      message:
        "Look up at the same sky for ten seconds and know I am probably thinking of an old joke we laughed way too hard at.",
    },
    {
      id: "ow-3",
      label: "Open on your next birthday",
      title: "For Future You",
      message:
        "I hope you look back at this past year proud of how far you came—and that we are celebrating together again with an even bigger cake.",
    },
  ],

  hangingNotes: [
    {
      id: "hn-1",
      title: "Endless Laughter",
      body: "May you laugh all year just as brightly as the day we first met.",
      variant: "tag1",
    },
    {
      id: "hn-2",
      title: "New Horizons",
      body: "A quiet trip together this year—hills, tea gardens, and zero alarms.",
      variant: "tag3",
    },
    {
      id: "hn-3",
      title: "Peaceful Sleep",
      body: "May no deadline ever steal your calm nights or slow Sundays.",
      variant: "tag2",
    },
    {
      id: "hn-4",
      title: "Closer to Dreams",
      body: "May every single morning bring you one step nearer to what your heart wants.",
      variant: "tag1",
    },
  ],

  giftTickets: [
    {
      id: "gt-1",
      title: "An Evening Rickshaw & Tea Date",
      subtitle: "Any evening you pick, for as long as you want",
      stickerText: "Peel to reveal →",
    },
    {
      id: "gt-2",
      title: "Bookstore + Dessert Treat",
      subtitle: "Pick any two books and your favorite cheesecake on me",
      stickerText: "Peel to reveal →",
    },
  ],

  endNote: {
    heading: "Happy Birthday Once Again",
    message: "Thank you for making ordinary days feel like memories worth keeping.",
    signature: "With love, Rahat",
  },

  initialWishes: [
    {
      id: "wish-1",
      author: "Nadia",
      relation: "Best Friend",
      mood: "✨",
      message: "Wishing you the brightest, happiest 25th!",
      createdAt: "Nov 2",
    },
  ],
};

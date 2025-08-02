export const motivationalQuotes = [
  {
    text: "Growth is not about being perfect. It's about being better than you were yesterday.",
    category: "growth"
  },
  {
    text: "Small steps every day lead to big changes one day.",
    category: "consistency"
  },
  {
    text: "Your future self is counting on the choices you make today.",
    category: "motivation"
  },
  {
    text: "Progress, not perfection, is the goal.",
    category: "self-compassion"
  },
  {
    text: "Every moment is a fresh beginning.",
    category: "new-start"
  },
  {
    text: "The best time to plant a tree was 20 years ago. The second best time is now.",
    category: "action"
  },
  {
    text: "You are not defined by your past habits, but by your current choices.",
    category: "identity"
  },
  {
    text: "Gentle persistence unlocks the door to lasting change.",
    category: "patience"
  }
];

export const interestingFacts = [
  {
    text: "It takes an average of 66 days for a new behavior to become automatic.",
    category: "psychology"
  },
  {
    text: "Your brain creates new neural pathways each time you practice a new habit.",
    category: "neuroscience"
  },
  {
    text: "The most successful habit changes happen when you start with just 2 minutes a day.",
    category: "strategy"
  },
  {
    text: "Celebrating small wins releases dopamine, making you more likely to repeat good habits.",
    category: "psychology"
  }
];

export const getRandomQuote = () => {
  return motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
};

export const getRandomFact = () => {
  return interestingFacts[Math.floor(Math.random() * interestingFacts.length)];
};
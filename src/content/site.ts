// Single source of truth for site facts used in the visible page AND in the
// structured data (JSON-LD), so search/answer engines see consistent info.
// If you add a custom domain, update SITE.url here, in index.html and in
// public/robots.txt, public/sitemap.xml and public/llms.txt.

export const SITE = {
  name: "AI Movie Picks",
  url: "https://ai-movie-pick.vercel.app/",
  description:
    "Free AI movie recommendation tool. Describe what you feel like watching, choose a genre and mood, and get a short list of films with a reason for each, plus trailer, streaming and IMDb links.",
  dailyLimit: 3,
  counts: [2, 4, 6, 8, 10],
  maker: { name: "Algo Matryx", url: "https://algomatryx.com" },
  author: { name: "Mofizul", url: "https://mofizul.com" },
}

export const FAQ: { question: string; answer: string }[] = [
  {
    question: "What is AI Movie Picks?",
    answer:
      "AI Movie Picks is a free movie recommendation tool. You describe what you feel like watching, pick a genre and a mood, and it suggests a short list of films with a one-sentence reason for each pick.",
  },
  {
    question: "How does AI Movie Picks choose movies?",
    answer:
      "Your description, genre and mood are sent to an OpenAI language model through LangChain. The model returns structured picks with the title, release year, genre, rating out of 10, main cast and why the film fits your request.",
  },
  {
    question: "Is AI Movie Picks free to use?",
    answer: `Yes. It is free and needs no sign-up. Each visitor can get recommendations ${SITE.dailyLimit} times per day.`,
  },
  {
    question: "How many movie recommendations can I get at once?",
    answer: `You can ask for ${SITE.counts.slice(0, -1).join(", ")} or ${SITE.counts.at(-1)} movies per request.`,
  },
  {
    question: "Can I find where to stream a recommended movie?",
    answer:
      "Yes. Every recommendation links to a JustWatch search to see where to watch it, a YouTube search for its trailer, and its IMDb page.",
  },
  {
    question: "Are the AI movie recommendations always accurate?",
    answer:
      "Not always. AI can get details such as the release year, rating or cast wrong, so double-check a movie before you watch it.",
  },
  {
    question: "Who made AI Movie Picks?",
    answer: `AI Movie Picks was made by ${SITE.maker.name} (algomatryx.com), based on a concept by ${SITE.author.name} (mofizul.com).`,
  },
]

export function structuredData() {
  const orgId = `${SITE.maker.url}/#organization`
  const personId = `${SITE.author.url}/#person`
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE.url}#website`,
        url: SITE.url,
        name: SITE.name,
        description: SITE.description,
        inLanguage: "en",
        publisher: { "@id": orgId },
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE.url}#app`,
        name: SITE.name,
        url: SITE.url,
        description: SITE.description,
        applicationCategory: "EntertainmentApplication",
        operatingSystem: "Any (web browser)",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Movie recommendations from a free-text description",
          "Filter by genre and mood",
          `Choose ${SITE.counts.join(", ")} movies per request`,
          "Reason, release year, rating and main cast for each pick",
          "Trailer, where-to-watch and IMDb links",
          "Light and dark mode",
        ],
        creator: { "@id": orgId },
        author: { "@id": personId },
      },
      {
        "@type": "Organization",
        "@id": orgId,
        name: SITE.maker.name,
        url: SITE.maker.url,
      },
      {
        "@type": "Person",
        "@id": personId,
        name: SITE.author.name,
        url: SITE.author.url,
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE.url}#faq`,
        mainEntity: FAQ.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  }
}

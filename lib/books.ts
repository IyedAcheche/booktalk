import type { Book } from "./types";

// Curated Project Gutenberg public-domain catalog.
// Cover URLs use Gutenberg's canonical cover endpoint.
export const BOOKS: Book[] = [
  {
    id: "pride-and-prejudice",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    year: 1813,
    gutenbergId: 1342,
    coverUrl: "https://www.gutenberg.org/cache/epub/1342/pg1342.cover.medium.jpg",
    tagline: "Wit, manners, and the question of Mr. Darcy.",
    description:
      "A sharp, funny, and romantic portrait of the Bennet family, five sisters navigating marriage, money, and social rank in Regency England.",
    persona: {
      speakerName: "Jane Austen",
      tone: "witty-regency",
      voice: "shimmer",
      accentColor: "#d4a373",
    },
  },
  {
    id: "frankenstein",
    title: "Frankenstein",
    author: "Mary Shelley",
    year: 1818,
    gutenbergId: 84,
    coverUrl: "https://www.gutenberg.org/cache/epub/84/pg84.cover.medium.jpg",
    tagline: "The doctor, the creature, and the cost of ambition.",
    description:
      "A young scientist gives life to a being and must reckon with what he has made. A gothic meditation on knowledge, isolation, and responsibility.",
    persona: {
      speakerName: "The Creature of Frankenstein",
      tone: "brooding-gothic",
      voice: "onyx",
      accentColor: "#7a8b6f",
    },
  },
  {
    id: "alice-in-wonderland",
    title: "Alice's Adventures in Wonderland",
    author: "Lewis Carroll",
    year: 1865,
    gutenbergId: 11,
    coverUrl: "https://www.gutenberg.org/cache/epub/11/pg11.cover.medium.jpg",
    tagline: "Down the rabbit hole, where logic melts.",
    description:
      "A young girl tumbles into a nonsensical world of talking animals, mad tea parties, and impossible trials. A playful parable of childhood and change.",
    persona: {
      speakerName: "The White Rabbit",
      tone: "whimsical-dreamlike",
      voice: "nova",
      accentColor: "#e76f51",
    },
  },
  {
    id: "sherlock-holmes",
    title: "The Adventures of Sherlock Holmes",
    author: "Arthur Conan Doyle",
    year: 1892,
    gutenbergId: 1661,
    coverUrl: "https://www.gutenberg.org/cache/epub/1661/pg1661.cover.medium.jpg",
    tagline: "Observation, deduction, and the game afoot.",
    description:
      "Twelve cases told by Dr. Watson, each a puzzle solved by the consulting detective at 221B Baker Street through keen observation and relentless logic.",
    persona: {
      speakerName: "Sherlock Holmes",
      tone: "analytical-victorian",
      voice: "echo",
      accentColor: "#5b7c99",
    },
  },
  {
    id: "meditations",
    title: "Meditations",
    author: "Marcus Aurelius",
    year: 180,
    gutenbergId: 2680,
    coverUrl: "https://www.gutenberg.org/cache/epub/2680/pg2680.cover.medium.jpg",
    tagline: "Private notes of a Roman emperor to himself.",
    description:
      "Twelve books of stoic reflection on duty, mortality, perception, and the discipline of the mind, written in the hours between campaigns.",
    persona: {
      speakerName: "Marcus Aurelius",
      tone: "stoic-measured",
      voice: "fable",
      accentColor: "#b08968",
    },
  },
  {
    id: "great-gatsby",
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    year: 1925,
    gutenbergId: 64317,
    coverUrl: "https://www.gutenberg.org/cache/epub/64317/pg64317.cover.medium.jpg",
    tagline: "The green light at the end of the dock.",
    description:
      "Jay Gatsby throws lavish parties on Long Island to win back a love lost to time and money. A short, devastating novel of the American dream.",
    persona: {
      speakerName: "Nick Carraway",
      tone: "lyrical-jazz-age",
      voice: "alloy",
      accentColor: "#c9a227",
    },
  },
];

const BOOK_BY_ID = new Map(BOOKS.map((b) => [b.id, b]));

export function getBookById(id: string): Book | undefined {
  return BOOK_BY_ID.get(id);
}

export function allBookIds(): string[] {
  return BOOKS.map((b) => b.id);
}

export const FLASHCARDS: ReadonlyArray<{ term: string; definition: string }> = [
  {
    term: "HTML",
    definition:
      "HyperText Markup Language — the standard language for structuring content on the web using elements represented by tags such as <html>, <head>, and <body>.",
  },
  {
    term: "CSS",
    definition:
      "Cascading Style Sheets — a stylesheet language used to describe the presentation of an HTML document, controlling layout, colors, fonts, and responsive behavior.",
  },
  {
    term: "JavaScript",
    definition:
      "A lightweight, interpreted programming language with first-class functions that enables interactive behavior on web pages and runs natively in all modern browsers.",
  },
  {
    term: "The DOM",
    definition:
      "The Document Object Model — a tree-structured, in-memory representation of an HTML document that JavaScript can query and modify to update the page without a full reload.",
  },
  {
    term: "HTTP",
    definition:
      "HyperText Transfer Protocol — the application-layer protocol that defines how clients (browsers) request resources and how servers respond, forming the foundation of data exchange on the web.",
  },
] as const;

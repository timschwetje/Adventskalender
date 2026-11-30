import "server-only";

export const adventDays = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
  13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24,
] as const;

export type AdventDay = (typeof adventDays)[number];

export const dayPasswords: Record<AdventDay, string> = {
  1: "ichhoffeesgefälltdir",
  2: "mehralsnurschokolade",
  3: "adventskalender",
  4: "abheuteistesetwasanders",
  5: ",weilichdirhier",
  6: "einfachsagenmöchte",
  7: ",dassichdichliebe",
  8: "undmitdirzusammen",
  9: "michsehrauf",
  10: "dieWeihnachtszeit",
  11: "freue",
  12: "ichdachte",
  13: "quizzessind",
  14: "einfacheinbisschen",
  15: "besseralsnurschoki",
  16: ",dieduehnieaufisst",
  17: "hattebisschenangst",
  18: ",dassdirdasvielleicht",
  19: "nichtgefällt",
  20: ",weilmanirgendwienichts",
  21: "direktinderhandhat",
  22: "ichhabemirabertrotzdem",
  23: "mühegemacht",
  24: "undhiermit:froheWeihnachtenmeineMaus!",
};

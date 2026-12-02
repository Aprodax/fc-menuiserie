/** Mot du glossaire dont l'explication est ouverte (null : panneau fermé). */
export const useGlossaryTerm = () => useState<string | null>('glossary-term', () => null)

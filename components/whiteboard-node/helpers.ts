/**
 * Retourne la classe Tailwind du badge selon le type de node.
 * Sert à donner un code couleur cohérent sur le whiteboard.
 */
export function typeBadgeClass(type: string) {
  switch (type) {
    case "Feature":
      return "bg-primary text-primary-foreground"; // bleu principal
    case "User Story":
      return "bg-accent text-accent-foreground"; // accent secondaire
    default:
      return "bg-muted text-muted-foreground"; // gris neutre par défaut
  }
}

/**
 * Retourne la classe Tailwind du badge de statut.
 * Les couleurs correspondent aux états classiques d’un workflow.
 */
export function statusBadgeClass(status?: string) {
  const s = status?.toLowerCase?.() || "";

  if (s === "completed")
    return "bg-green-500/10 text-green-500 border-green-500/20"; // terminé
  if (s === "in progress")
    return "bg-blue-500/10 text-blue-500 border-blue-500/20"; // en cours
  if (s === "in review")
    return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"; // en validation
  if (s === "blocked") return "bg-red-500/10 text-red-500 border-red-500/20"; // bloqué

  return "bg-muted text-muted-foreground border-border"; // état neutre
}

"use client";

/**
 * ThemeToggle
 * ---
 * Bouton pour basculer entre le thème clair et sombre.
 * Utilise le hook `useTheme` fourni par `next-themes`.
 * Inclut une protection contre le rendu avant hydratation
 * pour éviter les incohérences entre serveur et client.
 */

import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  // Récupère le thème actuel et la fonction pour le changer
  const { theme, setTheme } = useTheme();

  // État pour éviter le rendu avant montage (hydration mismatch)
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Pendant le montage, on affiche un bouton neutre pour éviter le flash
  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="h-9 w-9">
        <Sun className="h-5 w-5" />
      </Button>
    );
  }

  // Bouton interactif une fois le composant monté
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="h-9 w-9"
    >
      {/* Icône dynamique selon le thème actif */}
      {theme === "dark" ? (
        <Sun className="h-5 w-5" />
      ) : (
        <Moon className="h-5 w-5" />
      )}

      {/* Accessibilité : libellé invisible pour lecteurs d’écran */}
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}

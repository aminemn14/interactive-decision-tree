"use client";

/**
 * Composant ErrorBoundary
 * - Intercepte les erreurs React dans la hiérarchie descendante.
 * - Empêche le crash complet de l'application.
 * - Ignore les erreurs de type ResizeObserver (bruit fréquent côté React/DOM).
 */

import React from "react";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  /**
   * Méthode statique appelée quand une erreur est levée.
   * Sert à mettre à jour l'état avant le rendu suivant.
   */
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Ignore les erreurs ResizeObserver (connues et inoffensives)
    if (
      error.message.includes("ResizeObserver") ||
      error.message ===
        "ResizeObserver loop completed with undelivered notifications."
    ) {
      return { hasError: false };
    }

    return { hasError: true, error };
  }

  /**
   * Méthode exécutée après qu’une erreur a été interceptée.
   * Utile pour journaliser côté console ou envoyer à un service de monitoring.
   */
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    if (
      error.message.includes("ResizeObserver") ||
      error.message ===
        "ResizeObserver loop completed with undelivered notifications."
    ) {
      return;
    }

    console.error("Error caught by ErrorBoundary:", error, errorInfo);
  }

  /**
   * Rendu conditionnel :
   * - Si une erreur est détectée, affiche un écran de secours.
   * - Sinon, rend les enfants normalement.
   */
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen items-center justify-center">
          <div className="text-center">
            <h2 className="mb-4 text-2xl font-bold">Something went wrong</h2>
            <p className="mb-4 text-muted-foreground">
              {this.state.error?.message}
            </p>
            <button
              onClick={() => this.setState({ hasError: false })}
              className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
            >
              Try again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

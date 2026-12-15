import type { ReactNode } from 'react';

interface PageTransitionProps {
    children: ReactNode;
}

/**
 * Entrada de página con CSS puro (sin opacidad inicial controlada por JS).
 * Si la animación no corre o el usuario prefiere menos movimiento, el
 * contenido queda visible igualmente.
 */
const PageTransition = ({ children }: PageTransitionProps) => (
    <div className="page-enter w-full min-h-screen origin-top">{children}</div>
);

export default PageTransition;

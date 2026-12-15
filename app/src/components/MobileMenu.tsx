import * as Dialog from '@radix-ui/react-dialog';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import {
  EDITION_DATE_LINE,
  EDITION_LABEL,
  INSCRIPCIONES_PATH,
  INSTAGRAM_URL,
  SECONDARY_NAV,
  SECTION_NAV,
} from '../lib/routes';
import { cn } from '../lib/cn';

type MobileMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/**
 * Menú móvil en drawer lateral (Radix Dialog / patrón Sheet de shadcn):
 * focus trap, Esc, overlay y bloqueo de scroll accesibles de fábrica.
 */
export default function MobileMenu({ open, onOpenChange }: MobileMenuProps) {
  const { pathname } = useLocation();
  const close = () => onOpenChange(false);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-pavi-navy-ink/55 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content
          id="menu-movil"
          aria-describedby={undefined}
          className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-sm flex-col bg-pavi-paper text-pavi-ink shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right"
        >
          <Dialog.Title className="sr-only">Menú de navegación de PAVIMUN</Dialog.Title>
          <Dialog.Description className="sr-only">
            Secciones del sitio PAVIMUN II Edición
          </Dialog.Description>

          <div className="flex items-center justify-between border-b border-pavi-line px-6 py-4">
            <Link to="/" onClick={close} className="flex items-center gap-2.5">
              <img src="/brand/pavimun-mark-blue-256.webp" alt="" className="h-9 w-9 object-contain" />
              <span className="text-base font-extrabold tracking-tight text-pavi-navy">PAVIMUN</span>
            </Link>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Cerrar menú"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-pavi-ink transition-colors hover:bg-pavi-navy/5 focus-visible:outline-none"
              >
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-pavi-muted">
              {EDITION_LABEL}
            </p>

            <nav aria-label="Secciones de la II Edición">
              <ul className="flex flex-col">
                {SECTION_NAV.map((item, index) => {
                  const active = pathname === item.path;
                  return (
                    <li key={item.path} className="border-b border-pavi-line/70">
                      <Link
                        to={item.path}
                        onClick={close}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'group flex items-center justify-between py-3.5 text-lg font-semibold transition-colors',
                          active ? 'text-pavi-navy' : 'text-pavi-ink hover:text-pavi-navy',
                        )}
                      >
                        <span className="flex items-baseline gap-3">
                          <span className="text-[11px] font-bold tracking-widest text-pavi-muted">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          {item.label}
                        </span>
                        <ArrowRight
                          className={cn(
                            'h-4 w-4 transition-transform group-hover:translate-x-1',
                            active ? 'text-pavi-green' : 'text-pavi-muted',
                          )}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <Link
              to={INSCRIPCIONES_PATH}
              onClick={close}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-pavi-navy px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-pavi-navy-deep focus-visible:outline-none"
            >
              Inscripciones
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <div className="mt-8 space-y-1">
              {SECONDARY_NAV.map((item) =>
                item.external ? (
                  <a
                    key={item.path}
                    href={item.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={close}
                    className="flex items-center justify-between py-2 text-sm font-semibold text-pavi-muted transition-colors hover:text-pavi-navy"
                  >
                    {item.label}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={close}
                    className="flex items-center justify-between py-2 text-sm font-semibold text-pavi-muted transition-colors hover:text-pavi-navy"
                  >
                    {item.label}
                  </Link>
                ),
              )}
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={close}
                className="flex items-center justify-between py-2 text-sm font-semibold text-pavi-muted transition-colors hover:text-pavi-navy"
              >
                Instagram
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="border-t border-pavi-line px-6 py-5 text-[11px] leading-relaxed text-pavi-muted">
            <p className="font-semibold text-pavi-navy">PAVIMUN · II Edición</p>
            <p>Modelo de Naciones Unidas · Colegio Pablo VI</p>
            <p>{EDITION_DATE_LINE}</p>
            <p className="mt-2 text-[10px] text-pavi-muted/70">
              Navegación con componentes de{' '}
              <a
                href="https://rareui.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-pavi-navy"
              >
                Rare UI
              </a>
            </p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

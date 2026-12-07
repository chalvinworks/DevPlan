import { useEffect, useId, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { AlertTriangle, Loader2, RotateCcw } from 'lucide-react';
import { useTheme } from '@/components/layout/ThemeProvider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface MermaidRendererProps {
  code: string;
  emptyLabel?: string;
  onResetDefault?: () => void;
  className?: string;
}

const RENDER_DEBOUNCE_MS = 220;

function sanitizeSvgElement(svgElement: SVGElement): SVGElement {
  const forbiddenTags = svgElement.querySelectorAll('script, foreignObject script');
  forbiddenTags.forEach((node) => node.remove());

  const allElements = svgElement.querySelectorAll('*');
  allElements.forEach((element) => {
    for (const attr of Array.from(element.attributes)) {
      if (attr.name.toLowerCase().startsWith('on')) {
        element.removeAttribute(attr.name);
      }
    }
  });

  svgElement.style.maxWidth = '100%';
  svgElement.style.height = 'auto';
  return svgElement;
}

function parseSvgMarkupToNode(svgMarkup: string): SVGElement | null {
  const parser = new DOMParser();
  const parsedDoc = parser.parseFromString(svgMarkup, 'image/svg+xml');
  const rootSvg = parsedDoc.documentElement;

  if (!rootSvg || rootSvg.nodeName.toLowerCase() !== 'svg') {
    return null;
  }

  // Import node agar terikat ke dokumen aktif tanpa memakai dangerouslySetInnerHTML.
  const importedNode = document.importNode(rootSvg, true);
  if (!(importedNode instanceof SVGElement)) {
    return null;
  }

  return sanitizeSvgElement(importedNode);
}

function extractReadableMermaidError(error: unknown): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message.split('\n')[0].slice(0, 180);
  }

  return 'Periksa tanda panah, kurung, atau deklarasi diagram (misal: flowchart TD).';
}

export function MermaidRenderer({
  code,
  emptyLabel = 'Belum ada sintaks diagram Mermaid. Tulis sintaks di editor atau muat template default.',
  onResetDefault,
  className,
}: MermaidRendererProps) {
  const { resolvedTheme } = useTheme();
  const reactId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const renderCounterRef = useRef(0);

  const [isRendering, setIsRendering] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  useEffect(() => {
    const trimmedCode = code.trim();

    if (!trimmedCode) {
      setIsRendering(false);
      setRenderError(null);
      containerRef.current?.replaceChildren();
      return;
    }

    let isCancelled = false;
    setIsRendering(true);

    const timer = setTimeout(() => {
      const renderDiagram = async () => {
        renderCounterRef.current += 1;
        const diagramId = `mermaid-${reactId}-${renderCounterRef.current}`;

        try {
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: 'strict',
            theme: resolvedTheme === 'dark' ? 'dark' : 'neutral',
            fontFamily: 'Poppins, ui-sans-serif, sans-serif',
            suppressErrorRendering: true,
          });

          const { svg } = await mermaid.render(diagramId, trimmedCode);
          if (isCancelled) {
            return;
          }

          const sanitizedSvgNode = parseSvgMarkupToNode(svg);
          if (!sanitizedSvgNode) {
            setRenderError('Diagram SVG tidak dapat diproses. Coba periksa kembali sintaks Anda.');
            containerRef.current?.replaceChildren();
          } else {
            setRenderError(null);
            containerRef.current?.replaceChildren(sanitizedSvgNode);
          }
        } catch (error: unknown) {
          if (isCancelled) {
            return;
          }

          // Bersihkan elemen error sementara yang kadang disisipkan Mermaid ke body.
          document.getElementById(`d${diagramId}`)?.remove();
          document.getElementById(diagramId)?.remove();

          containerRef.current?.replaceChildren();
          setRenderError(extractReadableMermaidError(error));
        } finally {
          if (!isCancelled) {
            setIsRendering(false);
          }
        }
      };

      void renderDiagram();
    }, RENDER_DEBOUNCE_MS);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [code, resolvedTheme, reactId]);

  const isEmpty = code.trim().length === 0;

  return (
    <div
      className={cn(
        'relative flex min-h-64 w-full flex-col items-center justify-center overflow-x-auto rounded-2xl border border-border bg-card p-5',
        className
      )}
    >
      {isRendering ? (
        <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          <span>Merender diagram...</span>
        </div>
      ) : null}

      {isEmpty ? (
        <div className="flex max-w-sm flex-col items-center gap-3 text-center">
          <p className="text-sm text-muted-foreground">{emptyLabel}</p>
          {onResetDefault ? (
            <Button type="button" variant="outline" size="sm" onClick={onResetDefault}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Muat Template Default</span>
            </Button>
          ) : null}
        </div>
      ) : null}

      {renderError ? (
        <div
          role="alert"
          className="flex w-full max-w-md flex-col items-start gap-3 rounded-2xl border border-border bg-muted p-4 text-left"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <AlertTriangle className="h-4 w-4 shrink-0 text-status-error" />
            <span>Sintaks Mermaid Tidak Valid</span>
          </div>
          <p className="font-mono text-xs leading-relaxed text-muted-foreground">{renderError}</p>
          {onResetDefault ? (
            <Button type="button" variant="outline" size="sm" onClick={onResetDefault}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset ke Template Default</span>
            </Button>
          ) : null}
        </div>
      ) : null}

      <div
        ref={containerRef}
        className={cn(
          'flex w-full items-center justify-center overflow-x-auto',
          (isEmpty || Boolean(renderError)) && 'hidden'
        )}
      />
    </div>
  );
}

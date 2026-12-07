import type { Components } from 'react-markdown';
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import { MermaidRenderer } from '@/components/shared/MermaidRenderer';
import { cn } from '@/lib/utils';

interface MarkdownViewerProps {
  content: string;
  className?: string;
}

const MARKDOWN_COMPONENTS: Components = {
  h1: ({ children }) => (
    <h1 className="mb-4 border-b border-border pb-2 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-7 mb-3 text-lg font-bold tracking-tight text-foreground">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-5 mb-2 text-base font-semibold text-foreground">{children}</h3>
  ),
  h4: ({ children }) => (
    <h4 className="mt-4 mb-1.5 text-sm font-semibold text-foreground">{children}</h4>
  ),
  p: ({ children }) => (
    <p className="mb-3 text-sm leading-relaxed text-foreground">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mb-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-foreground">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="text-sm leading-relaxed text-foreground">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-3 rounded-r-xl border-l-2 border-primary bg-muted/60 px-4 py-2.5 text-xs leading-relaxed text-muted-foreground">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-6 border-border" />,
  table: ({ children }) => (
    <div className="my-4 w-full overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-left text-xs">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-muted text-foreground">{children}</thead>,
  th: ({ children }) => (
    <th className="border-b border-border px-3 py-2.5 font-semibold whitespace-nowrap">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-border px-3 py-2 align-top text-foreground">{children}</td>
  ),
  pre: ({ children }) => <div className="my-3">{children}</div>,
  code: ({ className, children }) => {
    const languageMatch = /language-([\w-]+)/.exec(className ?? '');
    const language = languageMatch?.[1]?.toLowerCase();
    const rawCode = String(children).replace(/\n$/, '');

    if (language === 'mermaid') {
      return <MermaidRenderer code={rawCode} className="my-2 min-h-48" />;
    }

    const isBlockCode = Boolean(languageMatch) || rawCode.includes('\n');
    if (isBlockCode) {
      return (
        <pre className="overflow-x-auto rounded-xl border border-border bg-muted p-4 font-mono text-xs leading-relaxed text-foreground">
          <code>{rawCode}</code>
        </pre>
      );
    }

    return (
      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
        {children}
      </code>
    );
  },
};

export function MarkdownViewer({ content, className }: MarkdownViewerProps) {
  if (!content.trim()) {
    return (
      <div
        className={cn(
          'rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground',
          className
        )}
      >
        Belum ada konten Markdown untuk ditampilkan.
      </div>
    );
  }

  return (
    <article
      className={cn(
        'w-full min-w-0 rounded-2xl border border-border bg-card p-5 text-foreground sm:p-6',
        className
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={MARKDOWN_COMPONENTS}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}

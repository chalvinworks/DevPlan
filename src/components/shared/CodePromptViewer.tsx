import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { PromptCompletenessReport } from '@/engines/promptEngine';

interface CodePromptViewerProps {
  title: string;
  content: string;
  completeness: PromptCompletenessReport;
  subtitle?: string;
}

export function CodePromptViewer({
  title,
  content,
  completeness,
  subtitle,
}: CodePromptViewerProps) {
  const [hasCopied, setHasCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  const characterCount = content.length;
  const estimatedTokens = Math.max(1, Math.ceil(characterCount / 4));

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopyError(null);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2000);
    } catch {
      setCopyError('Gagal menyalin otomatis. Blok teks prompt lalu tekan Ctrl+C.');
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-border bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-foreground sm:text-base">{title}</h3>
            <Badge variant={completeness.isComplete ? 'accent' : 'outline'}>
              <span
                className={
                  completeness.isComplete
                    ? 'h-1.5 w-1.5 rounded-full bg-status-done'
                    : 'h-1.5 w-1.5 rounded-full bg-status-draft'
                }
                aria-hidden="true"
              />
              <span>{completeness.label} Komponen</span>
            </Badge>
          </div>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {characterCount.toLocaleString('id-ID')} karakter • ~
            {estimatedTokens.toLocaleString('id-ID')} token
            {subtitle ? ` • ${subtitle}` : ''}
          </p>
        </div>

        <motion.div whileTap={{ scale: 0.98 }} className="shrink-0">
          <Button type="button" size="sm" onClick={() => void handleCopyToClipboard()}>
            {hasCopied ? (
              <>
                <Check className="h-4 w-4 text-status-done" />
                <span>Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Salin Prompt</span>
              </>
            )}
          </Button>
        </motion.div>
      </div>

      {copyError ? (
        <div className="border-b border-border bg-muted px-5 py-2 text-xs text-foreground">
          {copyError}
        </div>
      ) : null}

      {!completeness.isComplete ? (
        <div className="border-b border-border bg-muted px-5 py-2.5 text-xs text-foreground">
          Bagian yang masih kosong: {completeness.missingSections.join(', ')}
        </div>
      ) : null}

      {/* Area baca prompt menggunakan permukaan solid ber-kontras tinggi sesuai aturan Anti AI-Slop. */}
      <pre className="max-h-[600px] overflow-auto bg-card p-5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground">
        {content}
      </pre>
    </Card>
  );
}

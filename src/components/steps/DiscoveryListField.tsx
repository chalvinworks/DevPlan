import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface DiscoveryListFieldProps {
  label: string;
  helperText: string;
  placeholder: string;
  items: string[];
  errorMessage?: string;
  onChange: (nextItems: string[]) => void;
}

export function DiscoveryListField({
  label,
  helperText,
  placeholder,
  items,
  errorMessage,
  onChange,
}: DiscoveryListFieldProps) {
  const [draftValue, setDraftValue] = useState('');

  const handleAddItem = () => {
    const trimmed = draftValue.trim();
    if (!trimmed) {
      return;
    }

    onChange([...items, trimmed]);
    setDraftValue('');
  };

  const handleRemoveItem = (targetIndex: number) => {
    onChange(items.filter((_, index) => index !== targetIndex));
  };

  return (
    <div className="flex flex-col gap-2">
      <div>
        <label className="text-sm font-medium text-foreground">{label}</label>
        <p className="mt-0.5 text-xs text-muted-foreground">{helperText}</p>
      </div>

      <div className="flex gap-2">
        <Input
          type="text"
          value={draftValue}
          onChange={(event) => setDraftValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              handleAddItem();
            }
          }}
          placeholder={placeholder}
          aria-label={label}
        />
        <Button
          type="button"
          variant="outline"
          onClick={handleAddItem}
          disabled={!draftValue.trim()}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah</span>
        </Button>
      </div>

      {items.length > 0 ? (
        <ul className="mt-1 flex flex-col gap-2">
          {items.map((item, index) => (
            <li
              key={`${item}-${index}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted px-3.5 py-2 text-sm text-foreground"
            >
              <span className="min-w-0 flex-1 break-words">{item}</span>
              <button
                type="button"
                onClick={() => handleRemoveItem(index)}
                aria-label={`Hapus ${item}`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-card hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {errorMessage ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}

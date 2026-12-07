import { useEffect } from 'react';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';

export function useBeforeUnloadGuard(): void {
  const isSaving = useWorkspaceStore((state) => state.saveStatus === 'SAVING');

  useEffect(() => {
    if (!isSaving) {
      return;
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent): void => {
      event.preventDefault();
      // Browser modern mensyaratkan returnValue bernilai string kosong untuk menampilkan dialog konfirmasi.
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isSaving]);
}

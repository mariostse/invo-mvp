import { useCallback, useEffect, useRef } from 'react';

interface UseAutoSaveOptions {
  onSave: () => Promise<void> | void;
  delay?: number; // milliseconds
  enabled?: boolean;
}

export const useAutoSave = ({ onSave, delay = 500, enabled = true }: UseAutoSaveOptions) => {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSaveRef = useRef<Date>();
  const isSavingRef = useRef(false);

  const debouncedSave = useCallback(async () => {
    if (!enabled || isSavingRef.current) return;

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout
    timeoutRef.current = setTimeout(async () => {
      try {
        isSavingRef.current = true;
        await onSave();
        lastSaveRef.current = new Date();
      } catch (error) {
        console.error('Auto-save failed:', error);
      } finally {
        isSavingRef.current = false;
      }
    }, delay);
  }, [onSave, delay, enabled]);

  const forceSave = useCallback(async () => {
    // Clear any pending auto-save
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (isSavingRef.current) return;

    try {
      isSavingRef.current = true;
      await onSave();
      lastSaveRef.current = new Date();
    } catch (error) {
      console.error('Force save failed:', error);
      throw error;
    } finally {
      isSavingRef.current = false;
    }
  }, [onSave]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    triggerAutoSave: debouncedSave,
    forceSave,
    isSaving: isSavingRef.current,
    lastSaveTime: lastSaveRef.current
  };
};

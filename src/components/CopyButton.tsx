import { useId, useState } from 'react';
import { copyText } from '../lib/clipboard';
import { useToast } from '../context/ToastContext';

interface CopyButtonProps {
  value: string;
  label: string;
  copiedLabel?: string;
  multiline?: boolean;
}

export function CopyButton({
  value,
  label,
  copiedLabel = '复制成功',
  multiline = false,
}: CopyButtonProps) {
  const toast = useToast();
  const inputId = useId();
  const [fallback, setFallback] = useState(false);

  async function onCopy() {
    const ok = await copyText(value);
    if (ok) {
      setFallback(false);
      toast.push(copiedLabel, 'success');
      return;
    }
    setFallback(true);
    toast.push('复制失败，请手动复制', 'error');
  }

  return (
    <span className="copy-wrap">
      <button type="button" className="btn btn-ghost" onClick={() => void onCopy()}>
        {label}
      </button>
      {fallback ? (
        multiline ? (
          <textarea
            id={inputId}
            className="copy-fallback"
            readOnly
            value={value}
            aria-label="请手动复制"
            ref={(node) => {
              node?.focus();
              node?.select();
            }}
          />
        ) : (
          <input
            id={inputId}
            className="copy-fallback"
            readOnly
            value={value}
            aria-label="请手动复制"
            ref={(node) => {
              node?.focus();
              node?.select();
            }}
          />
        )
      ) : null}
    </span>
  );
}

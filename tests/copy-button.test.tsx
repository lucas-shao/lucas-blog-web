import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CopyButton } from '../src/components/CopyButton';
import { ToastProvider } from '../src/context/ToastContext';

vi.mock('../src/lib/clipboard', () => ({
  copyText: vi.fn().mockResolvedValue(false),
}));

describe('CopyButton fallback UI', () => {
  it('shows a read-only field when clipboard copy fails', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <CopyButton value="lucas-shao" label="复制账号" />
      </ToastProvider>,
    );
    await user.click(screen.getByRole('button', { name: '复制账号' }));
    expect(await screen.findByLabelText('请手动复制')).toHaveValue('lucas-shao');
    expect(screen.getByText('复制失败，请手动复制')).toBeInTheDocument();
  });
});

import { useCallback, useState } from 'react';
import Modal from '../components/ui/Modal';

export function useConfirm() {
  const [options, setOptions] = useState(null);
  const [resolveConfirm, setResolveConfirm] = useState(null);

  const askConfirm = useCallback((config) => new Promise((resolve) => {
    setOptions(typeof config === 'string' ? { message: config } : config);
    setResolveConfirm(() => resolve);
  }), []);

  function close(result) {
    resolveConfirm?.(result);
    setOptions(null);
    setResolveConfirm(null);
  }

  const ConfirmModal = (
    <Modal
      open={!!options}
      title={options?.title || 'Please confirm'}
      confirmText={options?.confirmText || 'Confirm'}
      onClose={() => close(false)}
      onConfirm={() => close(true)}
    >
      <p>{options?.message}</p>
    </Modal>
  );

  return { askConfirm, ConfirmModal };
}

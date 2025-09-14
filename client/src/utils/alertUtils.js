import React from 'react';
import { createRoot } from 'react-dom/client';
import { ConfirmationModal } from '../common/components/ui/ConfirmationModal';

// Custom alert function to replace window.alert
export const customAlert = (message, title = 'Alert') => {
  return new Promise((resolve) => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const handleClose = () => {
      root.unmount();
      document.body.removeChild(container);
      resolve();
    };

    root.render(
      <ConfirmationModal
        isOpen={true}
        onClose={handleClose}
        onConfirm={handleClose}
        title={title}
        message={message}
        confirmText="OK"
        cancelText=""
        type="info"
      />
    );
  });
};

// Custom confirm function to replace window.confirm
export const customConfirm = (message, title = 'Confirm') => {
  return new Promise((resolve) => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const handleClose = () => {
      root.unmount();
      document.body.removeChild(container);
      resolve(false);
    };

    const handleConfirm = () => {
      root.unmount();
      document.body.removeChild(container);
      resolve(true);
    };

    root.render(
      <ConfirmationModal
        isOpen={true}
        onClose={handleClose}
        onConfirm={handleConfirm}
        title={title}
        message={message}
        confirmText="OK"
        cancelText="Cancel"
        type="warning"
      />
    );
  });
};

// Custom success alert
export const customSuccessAlert = (message, title = 'Success') => {
  return new Promise((resolve) => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const handleClose = () => {
      root.unmount();
      document.body.removeChild(container);
      resolve();
    };

    root.render(
      <ConfirmationModal
        isOpen={true}
        onClose={handleClose}
        onConfirm={handleClose}
        title={title}
        message={message}
        confirmText="OK"
        cancelText=""
        type="success"
      />
    );
  });
};

// Custom error alert
export const customErrorAlert = (message, title = 'Error') => {
  return new Promise((resolve) => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const handleClose = () => {
      root.unmount();
      document.body.removeChild(container);
      resolve();
    };

    root.render(
      <ConfirmationModal
        isOpen={true}
        onClose={handleClose}
        onConfirm={handleClose}
        title={title}
        message={message}
        confirmText="OK"
        cancelText=""
        type="danger"
      />
    );
  });
};

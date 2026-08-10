import React from 'react';
import classNames from 'classnames';
import Button from './Button';
import { AlertCircle } from 'lucide-react';

const ErrorState = ({ title = 'Something went wrong', message, onRetry, className = '' }) => {
  return (
    <div className={classNames('error-state', className)}>
      <AlertCircle className="error-icon" size={48} color="var(--danger-color)" />
      <h3>{title}</h3>
      {message && <p className="error-message">{message}</p>}
      {onRetry && <Button variant="outline" onClick={onRetry}>Try Again</Button>}
    </div>
  );
};

export default ErrorState;

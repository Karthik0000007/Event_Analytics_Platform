import React from 'react';
import { Loader2 } from 'lucide-react';
import { useT } from '../i18n';

interface LoadingProps {
  message?: string;
}

const Loading: React.FC<LoadingProps> = ({ message }) => {
  const { t } = useT();
  return (
    <div className="loading-container">
      <Loader2 className="spin" size={32} />
      <span>{message ?? t('common.loading')}</span>
    </div>
  );
};

export default Loading;

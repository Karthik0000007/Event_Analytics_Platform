import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { checkHealth } from '../services/api';
import { useT, type Lang } from '../i18n';

interface HeaderProps {
  title: string;
}

const LANGS: { value: Lang; label: string }[] = [
  { value: 'en', label: 'EN' },
  { value: 'ja', label: '日本語' },
];

const Header: React.FC<HeaderProps> = ({ title }) => {
  const { t, lang, setLang } = useT();
  const [healthy, setHealthy] = useState<boolean | null>(null);

  const probe = () => {
    checkHealth().then(setHealthy);
  };

  useEffect(() => {
    probe();
    const id = setInterval(probe, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="topbar">
      <h1 className="topbar-title">{title}</h1>
      <div className="topbar-actions">
        <div className="toggle-group" role="group" aria-label={t('header.language')}>
          {LANGS.map((l) => (
            <button
              key={l.value}
              className={`toggle-btn ${lang === l.value ? 'toggle-btn--active' : ''}`}
              aria-pressed={lang === l.value}
              onClick={() => setLang(l.value)}
            >
              {l.label}
            </button>
          ))}
        </div>
        <button className="icon-btn" onClick={probe} title={t('header.refresh')}>
          <RefreshCw size={16} />
        </button>
        <span
          className={`health-badge ${healthy === null ? 'health--loading' : healthy ? 'health--ok' : 'health--err'}`}
          title={healthy ? t('header.apiHealthy') : t('header.apiUnreachable')}
        >
          {healthy ? <Wifi size={14} /> : <WifiOff size={14} />}
          {healthy === null ? t('header.checking') : healthy ? t('header.healthy') : t('header.unhealthy')}
        </span>
      </div>
    </header>
  );
};

export default Header;
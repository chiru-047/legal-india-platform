import { useEffect } from 'react';
import { APP_CONFIG } from '../constants/appConfig';

export const useDocumentTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | ${APP_CONFIG.APP_NAME}` : APP_CONFIG.APP_NAME;
  }, [title]);
};

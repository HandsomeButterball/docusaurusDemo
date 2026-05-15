import {useEffect} from 'react';
import {useHistory} from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import wikiSite from '@site/scripts/wiki-site.generated.json';

/** 文档根路径（slug /）跳转到入口页，兼容默认语言与 /en 等前缀 */
export default function DocRootRedirect(): null {
  const history = useHistory();
  const {i18n} = useDocusaurusContext();

  useEffect(() => {
    const entryPath = wikiSite.entryDocId.startsWith('/')
      ? wikiSite.entryDocId
      : `/${wikiSite.entryDocId}`;
    const localePrefix = i18n.currentLocale === i18n.defaultLocale ? '' : `/${i18n.currentLocale}`;
    const target = `${localePrefix}${entryPath}`.replace(/\/{2,}/g, '/');
    history.replace(target);
  }, [history, i18n]);

  return null;
}

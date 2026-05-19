import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import type {NavbarItemConfig} from '@docusaurus/theme-common';
import wikiSite from './scripts/wiki-site.generated.json';

type WikiNavbarItem =
  | {
      type: 'doc';
      docId: string;
      sidebarId: string;
      label: string;
    }
  | {
      type: 'dropdown';
      label: string;
      items: Array<{
        type: 'doc';
        docId: string;
        sidebarId: string;
        label: string;
      }>;
    };

function navbarItemsFromWiki(): NavbarItemConfig[] {
  const raw = (wikiSite as {navbarItems?: WikiNavbarItem[]}).navbarItems ?? [];
  const items: NavbarItemConfig[] = raw.map((item) => {
    if (item.type === 'dropdown') {
      return {
        type: 'dropdown',
        label: item.label,
        position: 'left',
        items: item.items.map((sub) => ({
          type: 'doc',
          docId: sub.docId,
          sidebarId: sub.sidebarId,
          label: sub.label,
        })),
      };
    }
    return {
      type: 'doc',
      docId: item.docId,
      sidebarId: item.sidebarId,
      position: 'left',
      label: item.label,
    };
  });
  items.push(
    {type: 'localeDropdown', position: 'right'},
    {
      href: 'https://github.com/facebook/docusaurus',
      label: 'GitHub',
      position: 'right',
    },
  );
  return items;
}

const config: Config = {
  title: wikiSite.title,
  tagline: wikiSite.tagline,
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  url: 'https://your-docusaurus-site.example.com',
  baseUrl: '/',

  organizationName: 'facebook',
  projectName: 'docusaurus',

  onBrokenLinks: 'throw',

  i18n: {
    defaultLocale: 'zh-Hans',
    locales: ['zh-Hans', 'en'],
    localeConfigs: {
      'zh-Hans': {
        label: '中文',
        htmlLang: 'zh-Hans',
      },
      en: {
        label: 'English',
        htmlLang: 'en',
      },
    },
  },

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: wikiSite.docsRouteBasePath,
          sidebarPath: './sidebars.generated.ts',
          breadcrumbs: false,
          editUrl:
            'https://github.com/facebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        language: ['en', 'zh'],
        indexBlog: false,
        highlightSearchTermsOnTargetPage: true,
        docsRouteBasePath: wikiSite.docsRouteBasePath,
      },
    ],
  ],

  themeConfig: {
    image: 'img/docusaurus-social-card.jpg',
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: wikiSite.title,
      logo: {
        alt: wikiSite.title,
        src: 'img/logo.svg',
      },
      items: navbarItemsFromWiki(),
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: '文档',
          items: [
            {
              label: wikiSite.navbarManualLabel,
              to: wikiSite.footerUserManualPath,
            },
          ],
        },
        {
          title: 'Community',
          items: [
            {
              label: 'Stack Overflow',
              href: 'https://stackoverflow.com/questions/tagged/docusaurus',
            },
            {
              label: 'Discord',
              href: 'https://discordapp.com/invite/docusaurus',
            },
            {
              label: 'X',
              href: 'https://x.com/docusaurus',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'GitHub',
              href: 'https://github.com/facebook/docusaurus',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} ${wikiSite.copyrightOwner}. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;

import type { APIRoute } from 'astro';
import { siteConfig } from '../../site.config.ts';
import { buildAppAdsTxt } from '../lib/app-ads.ts';

/** /app-ads.txt, crawled by AdMob from the developer website on each Play listing. */
export const GET: APIRoute = () =>
  new Response(
    buildAppAdsTxt({ publisherId: siteConfig.publisherId, domain: siteConfig.domain, extraLines: siteConfig.appAdsExtraLines }),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );

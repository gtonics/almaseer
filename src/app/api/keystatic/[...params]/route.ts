import { makeRouteHandler } from '@keystatic/next/route-handler';
import config from '../../../../../keystatic.config';
import { cmsEnabled } from '@/lib/cms-enabled';

const notFound = async () => new Response('Not found', { status: 404 });
const handler = cmsEnabled ? makeRouteHandler({ config }) : { GET: notFound, POST: notFound };

export const { GET, POST } = handler;

import {describe,it,expect} from 'vitest';
import {seoHead,sitemap,seoPaths} from '../../worker/seo';
import {languages,t} from '../i18n';
import copy from '../../data/site.json';
describe('Publication audit',()=>{
 it('supplies crawlable canonical and social metadata for every static page',()=>{for(const path of seoPaths){const head=seoHead(path);expect(head).toContain('rel="canonical"');expect(head).toContain('twitter:description');expect(head).toContain('application/ld+json');}expect(seoHead('/admin')).toBe('');expect(sitemap()).not.toContain('/admin');});
 it('uses the organisation reference on the service schema',()=>{const head=seoHead('/services/exploration-feasibility');expect(head).toContain('"@type":"Service"');expect(head).toContain('"provider":{"@id"');});
 it('keeps unapproved languages unavailable and removes old demonstration metrics',()=>{expect(languages.filter(l=>l.approved).map(l=>l.code)).toEqual(['en']);expect(copy).not.toHaveProperty('testimonial');expect(copy).not.toHaveProperty('hero.stats');expect(copy.about.milestones).toEqual([]);expect(t('enquiry_pending')).toContain('not configured');});
});

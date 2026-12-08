-- Captured checkout parity: these four free resources had a "Pay what you
-- want, including $0" amount field in the reference checkouts.
UPDATE prices SET price_type='PWYW', min_price=0
 WHERE price=0 AND entity_type IN ('course','book')
   AND entity_id IN (49792,49795,50150,50151);

-- Blog covers: reuse real captured imagery from the matching course/book
-- assets and the captured editorial photo. No invented artwork.
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-1-page-sales-and-marketing-strategy','local','/media/cdn/6a9d06810560.webp','6a9d06810560.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-1-page-sales-and-marketing-strategy' WHERE id=90000;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-11-reasons-customers-dont-buy-and-how-to-fix-them-fast','local','/media/cdn/6a9d06810560.webp','6a9d06810560.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-11-reasons-customers-dont-buy-and-how-to-fix-them-fast' WHERE id=90001;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-12-savvy-ways-to-use-whatsapp-for-marketing','local','/media/cdn/3fdf5078e9f0.webp','3fdf5078e9f0.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-12-savvy-ways-to-use-whatsapp-for-marketing' WHERE id=90002;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-14-types-of-clients-you-can-work-with-as-a-content-creator','local','/media/cdn/a4385a6bda71.webp','a4385a6bda71.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-14-types-of-clients-you-can-work-with-as-a-content-creator' WHERE id=90003;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-17-proven-ways-to-make-your-brand-unmissable-online-even-on-a-tiny-budget','local','/media/cdn/996de67eb5ff.webp','996de67eb5ff.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-17-proven-ways-to-make-your-brand-unmissable-online-even-on-a-tiny-budget' WHERE id=90004;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-17-ways-african-businesses-use-whatsapp-to-get-customers-with-real-examples','local','/media/cdn/3fdf5078e9f0.webp','3fdf5078e9f0.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-17-ways-african-businesses-use-whatsapp-to-get-customers-with-real-examples' WHERE id=90005;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-5-types-of-expert-businesses-you-can-start','local','/media/cdn/94f6d815d63a.webp','94f6d815d63a.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-5-types-of-expert-businesses-you-can-start' WHERE id=90006;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-7-ways-to-find-mentorship','local','/media/cdn/3ece5ec930c0.webp','3ece5ec930c0.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-7-ways-to-find-mentorship' WHERE id=90007;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-99-online-gigs-you-can-start-right-now-african-edition','local','/media/cdn/3ece5ec930c0.webp','3ece5ec930c0.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-99-online-gigs-you-can-start-right-now-african-edition' WHERE id=90008;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-are-linkedin-ads-really-the-cure-for-your-broke-ass-lead-problem','local','/media/cdn/996de67eb5ff.webp','996de67eb5ff.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-are-linkedin-ads-really-the-cure-for-your-broke-ass-lead-problem' WHERE id=90009;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-ceo-mistakes-in-digital-growth-and-how-to-avoid-them','local','/media/cdn/3ece5ec930c0.webp','3ece5ec930c0.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-ceo-mistakes-in-digital-growth-and-how-to-avoid-them' WHERE id=90010;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-how-to-make-your-own-salary-part-2','local','/media/cdn/3ece5ec930c0.webp','3ece5ec930c0.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-how-to-make-your-own-salary-part-2' WHERE id=90011;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-how-to-make-your-own-salary-part-3','local','/media/cdn/3ece5ec930c0.webp','3ece5ec930c0.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-how-to-make-your-own-salary-part-3' WHERE id=90012;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-learn-content-creation-skills','local','/media/cdn/a4385a6bda71.webp','a4385a6bda71.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-learn-content-creation-skills' WHERE id=90013;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-learn-digital-marketing','local','/media/cdn/3ece5ec930c0.webp','3ece5ec930c0.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-learn-digital-marketing' WHERE id=90014;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-making-your-own-salary-stay-home-mums','local','/media/cdn/3ece5ec930c0.webp','3ece5ec930c0.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-making-your-own-salary-stay-home-mums' WHERE id=90015;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-marketing-budget-recommendations-global-edition','local','/media/cdn/996de67eb5ff.webp','996de67eb5ff.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-marketing-budget-recommendations-global-edition' WHERE id=90016;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-marketing-budget-recommendations-zambia-edition','local','/media/cdn/996de67eb5ff.webp','996de67eb5ff.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-marketing-budget-recommendations-zambia-edition' WHERE id=90017;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-stop-losing-sales-to-unanswered-whatsapp-messages','local','/media/cdn/3fdf5078e9f0.webp','3fdf5078e9f0.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-stop-losing-sales-to-unanswered-whatsapp-messages' WHERE id=90018;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-susan-lumba-mwenda','local','/media/cdn/e223bb5955b8.webp','e223bb5955b8.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-susan-lumba-mwenda' WHERE id=90019;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-the-11-elements-behind-a-high-value-expert-brand','local','/media/cdn/996de67eb5ff.webp','996de67eb5ff.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-the-11-elements-behind-a-high-value-expert-brand' WHERE id=90020;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-why-you-avoid-creating-content','local','/media/cdn/a4385a6bda71.webp','a4385a6bda71.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-why-you-avoid-creating-content' WHERE id=90021;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-sched-1795135947190','local','/media/cdn/3ece5ec930c0.webp','3ece5ec930c0.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-sched-1795135947190' WHERE id=90022;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-7-daily-sales-and-marketing-actions','local','/media/cdn/6a9d06810560.webp','6a9d06810560.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-7-daily-sales-and-marketing-actions' WHERE id=90023;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-freebies','local','/media/cdn/e3dd99a65aef.webp','e3dd99a65aef.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-freebies' WHERE id=90024;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-savvypro-mobile-apps','local','/media/cdn/138d2580de3e.webp','138d2580de3e.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-savvypro-mobile-apps' WHERE id=90025;
INSERT OR REPLACE INTO media (id,driver,url,filename,mime) VALUES ('blog-cover-testkcpayment','local','/media/cdn/e3dd99a65aef.webp','e3dd99a65aef.webp','image/webp');
UPDATE blog_posts SET cover_media_id='blog-cover-testkcpayment' WHERE id=90026;

-- Eight posts contain only sample/test text. Keep them in the CMS as drafts
-- rather than publishing placeholder articles.
UPDATE blog_posts SET status='draft' WHERE id IN (90007,90011,90012,90015,90022,90023,90025,90026);

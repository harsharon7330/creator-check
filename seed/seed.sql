-- Sample data. The three creators are FICTIONAL (is_sample = 1). Remove them before a public launch:
--   DELETE FROM creators WHERE is_sample = 1;

INSERT INTO sources (id, title, url, publisher, kind, retrieved_on) VALUES
 (1, 'SEBI list of registered Investment Advisers and Research Analysts', 'https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doRecognised=yes', 'SEBI', 'sebi_list', '2026-12-02'),
 (2, 'Creator''s public posts (last 20)', NULL, 'Creator', 'creator_post', '2026-12-02'),
 (3, 'Bio links and paid group page', NULL, 'Creator', 'bio_link', '2026-12-02'),
 (4, 'PaRRVA (registered entities only)', NULL, 'PaRRVA', 'parrva', '2026-12-02');

INSERT INTO creators (id, slug, name, followers, sebi_reg_no, is_sample, status) VALUES
 (1, 'rohan', 'Rohan Invests', '1.2M', NULL, 1, 'published'),
 (2, 'meera', 'Meera Sharma, RA', '240K', 'INH000000000', 1, 'published'),
 (3, 'vikas', 'Chart Guru Vikas', '680K', NULL, 1, 'published');

INSERT INTO creator_handles (creator_id, platform, handle) VALUES
 (1, 'instagram', 'rohan.invests'), (1, 'telegram', 'rohan.invests'),
 (2, 'youtube', 'meera.research'),
 (3, 'youtube', 'chartguru.vikas'), (3, 'x', 'chartguru.vikas');

INSERT INTO facts (creator_id, kind, headline_en, detail_en, short_en, headline_hi, detail_hi, source_id, checked_on) VALUES
 (1, 'registration', 'Not on SEBI adviser or analyst lists', 'They can''t give you personal buy or sell advice. This does not mean they are a scam.', 'Not on SEBI lists', 'सेबी की सलाहकार या एनालिस्ट सूची में नहीं', 'वे आपको निजी खरीद-बिक्री की सलाह नहीं दे सकते। इसका मतलब यह नहीं कि वे धोखेबाज़ हैं।', 1, '2026-12-02'),
 (1, 'paid_posts', '3 of the last 20 posts tagged #ad', 'Brands named: a trading app and a course platform.', '3 of last 20', 'पिछली 20 में से 3 पोस्ट पर #ad टैग', 'ब्रांड: एक ट्रेडिंग ऐप और एक कोर्स प्लेटफ़ॉर्म।', 2, '2026-12-02'),
 (1, 'earnings', 'Paid Telegram group · broker referral link', 'They earn when you join the group or open an account through their link, whether or not the calls work.', 'Paid Telegram group', 'पेड टेलीग्राम ग्रुप · ब्रोकर रेफ़रल लिंक', 'आप ग्रुप जॉइन करें या उनके लिंक से खाता खोलें, तो उन्हें पैसा मिलता है, कॉल सही हो या नहीं।', 3, '2026-12-02'),
 (1, 'past_calls', 'No verified record available', 'Past-call records are only verified for SEBI-registered people. Profit screenshots are not proof.', 'No verified record', 'कोई सत्यापित रिकॉर्ड नहीं', 'पिछली कॉल का रिकॉर्ड सिर्फ़ सेबी-रजिस्टर्ड लोगों का सत्यापित होता है। मुनाफ़े के स्क्रीनशॉट सबूत नहीं हैं।', 4, '2026-12-02'),
 (2, 'registration', 'Registered Research Analyst · INH000000000', 'She may publish research on stocks and must follow SEBI rules. Registration is not a promise of profit.', 'Registered RA', 'रजिस्टर्ड रिसर्च एनालिस्ट · INH000000000', 'वे शेयरों पर रिसर्च प्रकाशित कर सकती हैं और उन्हें सेबी के नियम मानने होंगे। रजिस्ट्रेशन मुनाफ़े का वादा नहीं है।', 1, '2026-12-02'),
 (2, 'paid_posts', 'No paid tags in the last 20 posts', 'We found no sponsored posts in this window.', '0 of last 20', 'पिछली 20 पोस्ट में कोई पेड टैग नहीं', 'इस अवधि में हमें कोई स्पॉन्सर्ड पोस्ट नहीं मिली।', 2, '2026-12-02'),
 (2, 'earnings', 'Paid research subscription', 'She earns from subscribers, not from how often you trade.', 'Paid research subscription', 'पेड रिसर्च सब्सक्रिप्शन', 'उनकी कमाई सब्सक्राइबर से होती है, इस बात से नहीं कि आप कितनी बार ट्रेड करते हैं।', 3, '2026-12-02'),
 (2, 'past_calls', 'Verified record available', 'Shown from PaRRVA once investor access opens. Past results do not predict future ones.', 'Verified record', 'सत्यापित रिकॉर्ड उपलब्ध', 'निवेशकों के लिए PaRRVA खुलने पर यहाँ दिखेगा। पिछले नतीजे भविष्य की गारंटी नहीं हैं।', 4, '2026-12-02'),
 (3, 'registration', 'Not on SEBI adviser or analyst lists', 'His videos say "education only". He should not give you personal stock calls.', 'Not on SEBI lists', 'सेबी की सलाहकार या एनालिस्ट सूची में नहीं', 'उनके वीडियो में लिखा है "सिर्फ़ शिक्षा के लिए"। उन्हें आपको निजी स्टॉक कॉल नहीं देनी चाहिए।', 1, '2026-12-02'),
 (3, 'paid_posts', '1 of the last 20 posts tagged paid partnership', 'Brand named: a broker.', '1 of last 20', 'पिछली 20 में से 1 पोस्ट पर पेड पार्टनरशिप टैग', 'ब्रांड: एक ब्रोकर।', 2, '2026-12-02'),
 (3, 'earnings', 'Online trading course · affiliate links', 'He earns when you buy the course or sign up through his links.', 'Online trading course', 'ऑनलाइन ट्रेडिंग कोर्स · एफ़िलिएट लिंक', 'आप कोर्स खरीदें या उनके लिंक से साइन अप करें, तो उन्हें पैसा मिलता है।', 3, '2026-12-02'),
 (3, 'past_calls', 'No verified record available', 'Track records are only verified for registered people.', 'No verified record', 'कोई सत्यापित रिकॉर्ड नहीं', 'ट्रैक रिकॉर्ड सिर्फ़ रजिस्टर्ड लोगों का सत्यापित होता है।', 4, '2026-12-02');

INSERT INTO glossary (term, term_hi, meaning_en, meaning_hi, aliases, sort) VALUES
 ('Breakout', 'ब्रेकआउट', 'When a price moves above a level it struggled to cross before. A chart pattern, not a guarantee.', 'जब भाव उस स्तर से ऊपर चला जाए जिसे पहले पार नहीं कर पा रहा था। यह चार्ट का एक पैटर्न है, गारंटी नहीं।', 'breakouts,broke out', 10),
 ('Target price', 'टारगेट प्राइस', 'The price someone hopes a stock will reach. It is a guess, and short time frames make it riskier.', 'वह भाव जिस तक किसी को स्टॉक पहुँचने की उम्मीद है। यह अनुमान है, और कम समय में इसका जोखिम ज़्यादा होता है।', 'target,tgt', 20),
 ('Premium group', 'प्रीमियम ग्रुप', 'A paid group. The creator earns your fee whether or not the calls work.', 'एक पेड ग्रुप। कॉल सही हो या नहीं, क्रिएटर को आपकी फ़ीस मिलती है।', 'premium,vip group,paid group,premium channel', 30),
 ('SEBI registered', 'सेबी रजिस्टर्ड', 'Registered with India''s market regulator. Advisers and analysts must follow its rules and can be complained about.', 'भारत के बाज़ार नियामक के पास रजिस्टर्ड। सलाहकारों और एनालिस्ट को इसके नियम मानने होते हैं और इनकी शिकायत की जा सकती है।', 'sebi reg,sebi-registered', 40),
 ('Research Analyst (RA)', 'रिसर्च एनालिस्ट (RA)', 'A SEBI-registered person who may publish research and views on stocks.', 'सेबी-रजिस्टर्ड व्यक्ति जो शेयरों पर रिसर्च और राय प्रकाशित कर सकता है।', 'research analyst', 50),
 ('Investment Adviser (IA)', 'निवेश सलाहकार (IA)', 'A SEBI-registered person who may give you personal advice for a fee.', 'सेबी-रजिस्टर्ड व्यक्ति जो फ़ीस लेकर आपको निजी सलाह दे सकता है।', 'investment adviser,investment advisor,RIA', 60),
 ('P/E ratio', 'P/E अनुपात', 'Share price divided by earnings per share. A rough sense of how pricey a stock is compared with its profits.', 'शेयर का भाव भाग प्रति शेयर कमाई। मुनाफ़े के मुकाबले स्टॉक कितना महँगा है, इसका मोटा अंदाज़ा।', 'pe ratio,p/e,price to earnings', 70),
 ('Stop loss', 'स्टॉप लॉस', 'A price at which you plan to sell to limit a loss.', 'वह भाव जिस पर आप नुकसान सीमित रखने के लिए बेचने की योजना बनाते हैं।', 'stoploss,sl', 80),
 ('Paid partnership / #ad', 'पेड पार्टनरशिप / #ad', 'A tag that shows a brand paid for the post.', 'एक टैग जो बताता है कि किसी ब्रांड ने इस पोस्ट के लिए पैसे दिए।', '#ad,paid partnership,sponsored', 90),
 ('Referral link', 'रेफ़रल लिंक', 'A link that pays the creator when you sign up through it.', 'ऐसा लिंक जिससे आपके साइन अप करने पर क्रिएटर को पैसा मिलता है।', 'referral,affiliate link,ref link', 100),
 ('Multibagger', 'मल्टीबैगर', 'A stock that has grown several times in value. Calling one in advance is a prediction, not a fact.', 'ऐसा स्टॉक जिसका मूल्य कई गुना बढ़ा हो। पहले से ऐसा कहना भविष्यवाणी है, तथ्य नहीं।', 'multi bagger,multi-bagger', 110),
 ('Intraday', 'इंट्राडे', 'Buying and selling within the same trading day. Most beginners who trade this way lose money, according to SEBI studies.', 'एक ही ट्रेडिंग दिन में खरीदना और बेचना। सेबी के अध्ययन के अनुसार इस तरह ट्रेड करने वाले ज़्यादातर नए लोग पैसा गँवाते हैं।', 'intra-day,intra day', 120),
 ('F&O', 'एफ़&ओ', 'Futures and options: contracts that bet on a price moving. Losses can be larger than the money you put in.', 'फ़्यूचर्स और ऑप्शंस: ऐसे कॉन्ट्रैक्ट जो भाव बदलने पर दाँव लगाते हैं। नुकसान आपकी लगाई रकम से ज़्यादा हो सकता है।', 'futures and options,options,futures', 130),
 ('Sure shot', 'श्योर शॉट', 'A claim that a trade cannot fail. No trade is certain; SEBI rules bar registered people from promising returns.', 'दावा कि ट्रेड फ़ेल नहीं हो सकता। कोई ट्रेड पक्का नहीं होता; सेबी के नियम रजिस्टर्ड लोगों को रिटर्न का वादा करने से रोकते हैं।', 'sure-shot,guaranteed,100% profit', 140);

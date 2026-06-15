-- Seed: reference data (wilayas, categories) + demo marketplace data
-- (providers, reviews) transcribed from src/data.js. Idempotent via
-- on conflict do nothing on the natural keys.

-- ---------------------------------------------------------------------------
-- Wilayas
-- ---------------------------------------------------------------------------
insert into public.wilayas (id, name_fr, name_ar, sort_order) values
  ('adrar','Adrar','أدرار',1),
  ('chlef','Chlef','الشلف',2),
  ('laghouat','Laghouat','الأغواط',3),
  ('oum-el-bouaghi','Oum El Bouaghi','أم البواقي',4),
  ('batna','Batna','باتنة',5),
  ('annaba','Annaba','عنابة',6),
  ('tamanrasset','Tamanrasset','تمنراست',7),
  ('tebessa','Tébessa','تبسة',8),
  ('tiaret','Tiaret','تيارت',9),
  ('tizi-ouzou','Tizi Ouzou','تيزي وزو',10),
  ('alger','Alger','الجزائر',11),
  ('djelfa','Djelfa','الجلفة',12),
  ('jijel','Jijel','جيجل',13),
  ('setif','Sétif','سطيف',14),
  ('saida','Saïda','سعيدة',15),
  ('skikda','Skikda','سكيكدة',16),
  ('sidi-bel-abbes','Sidi Bel Abbès','سيدي بلعباس',17),
  ('bechar','Béchar','بشار',18),
  ('blida','Blida','البليدة',19),
  ('bouira','Bouira','البويرة',20),
  ('souk-ahras','Souk Ahras','سوق أهراس',21),
  ('mostaghanem','Mostaganem','مستغانم',22),
  ('mascara','Mascara','معسكر',23),
  ('ouargla','Ouargla','ورقلة',24),
  ('oran','Oran','وهران',25),
  ('el-bayadh','El Bayadh','البيض',26),
  ('illizi','Illizi','إليزي',27),
  ('bordj-bou-arreridj','Bordj Bou Arréridj','برج بوعريريج',28),
  ('boumerdes','Boumerdès','بومرداس',29),
  ('el-taref','El Taref','الطارف',30),
  ('tindouf','Tindouf','تندوف',31),
  ('tissemsilt','Tissemsilt','تيسمسيلت',32),
  ('el-oued','El Oued','الوادي',33),
  ('khenchela','Khenchela','خنشلة',34),
  ('medea','Médéa','المدية',35),
  ('ouled-djellal','Ouled Djellal','أولاد جلال',36),
  ('bejaia','Béjaïa','بجاية',37),
  ('ain-defla','Ain Defla','عين الدفلى',38),
  ('constantine','Constantine','قسنطينة',39),
  ('ain-temouchent','Aïn Temouchent','عين تموشنت',40),
  ('ghardaia','Ghardaïa','غرداية',41),
  ('relizane','Relizane','رليزان',42),
  ('ain-amenas','Aïn Amenas','عين أمناس',43),
  ('borj-el-kiffan','Borj El Kiffan','برج الكيفان',44),
  ('djanet','Djanet','جانت',45),
  ('dar-chioukh','Dar Chioukh','دار الشيوخ',46),
  ('saoura','Saoura','الساورة',47),
  ('in-salah','In Salah','عين صالح',48),
  ('erg-chech','Erg Chech','أرج الشيح',49),
  ('ain-guezzam','Aïn Guezzam','عين الغزال',50)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------------
insert into public.categories (id, icon, color_scheme, name_fr, name_ar, display_count, sort_order) values
  ('plomberie','Wrench','green','Plomberie','السباكة',240,1),
  ('electricite','Zap','amber','Électricité','الكهرباء',215,2),
  ('peinture','Palette','green','Peinture','الدهان',180,3),
  ('climatisation','Wind','amber','Climatisation','التكييف',165,4),
  ('menage','Brush','green','Ménage','التنظيف',310,5),
  ('maconnerie','Building2','amber','Maçonnerie','البناء',195,6),
  ('carrelage','Layers','green','Carrelage','التبليط',140,7),
  ('menuiserie','Hammer','amber','Menuiserie','النجارة',125,8),
  ('jardinage','Leaf','green','Jardinage','البستنة',90,9),
  ('mecanique','Car','amber','Mécanique auto','ميكانيك السيارات',170,10),
  ('informatique','Monitor','green','Informatique','الإعلام الآلي',110,11),
  ('cours','BookOpen','amber','Cours particuliers','دروس خصوصية',260,12)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Providers (demo data) -- stable ids so reviews can reference them
-- ---------------------------------------------------------------------------
insert into public.providers
  (id, name, category_id, wilaya_id, rating, jobs, years, verified, job_fr, job_ar, tags_fr, tags_ar, about_fr, about_ar)
values
  ('00000000-0000-0000-0000-000000000001','Karim Benali','plomberie','alger',4.9,132,12,true,
   'Plombier','سبّاك',
   array['Fuites','Sanitaire','Chauffe-eau'], array['تسربات','صحيّات','سخان الماء'],
   'Plombier professionnel avec 12 ans d''expérience à Alger. Spécialiste des fuites, installations sanitaires et chauffe-eau. Intervention rapide, devis gratuit.',
   'سبّاك محترف بخبرة 12 سنة في الجزائر العاصمة. متخصص في التسربات والتركيبات الصحية وسخانات الماء. تدخل سريع وعرض سعر مجاني.'),
  ('00000000-0000-0000-0000-000000000002','Sofiane Merabet','electricite','oran',4.8,98,9,true,
   'Électricien','كهربائي',
   array['Installation','Dépannage','Tableaux'], array['تركيب','إصلاح','لوحات كهربائية'],
   'Électricien certifié à Oran. Installations complètes, mise aux normes, dépannage d''urgence 7j/7.',
   'كهربائي معتمد في وهران. تركيبات كاملة، مطابقة للمعايير، إصلاحات مستعجلة 7/7.'),
  ('00000000-0000-0000-0000-000000000003','Amina Cherif','menage','alger',5.0,210,7,true,
   'Services de ménage','خدمات التنظيف',
   array['Appartements','Bureaux','Fin de chantier'], array['شقق','مكاتب','ما بعد الأشغال'],
   'Équipe de ménage professionnelle pour particuliers et entreprises à Alger. Produits fournis, résultat garanti.',
   'فريق تنظيف محترف للأفراد والشركات في الجزائر العاصمة. المنتجات متوفرة والنتيجة مضمونة.'),
  ('00000000-0000-0000-0000-000000000004','Yacine Hamidi','climatisation','constantine',4.7,76,8,true,
   'Technicien climatisation','تقني تكييف',
   array['Installation','Entretien','Recharge gaz'], array['تركيب','صيانة','شحن الغاز'],
   'Installation et entretien de climatiseurs toutes marques à Constantine. Diagnostic gratuit.',
   'تركيب وصيانة المكيفات من جميع العلامات في قسنطينة. تشخيص مجاني.'),
  ('00000000-0000-0000-0000-000000000005','Rachid Bouzid','maconnerie','blida',4.8,154,15,true,
   'Maçon','بنّاء',
   array['Construction','Rénovation','Extension'], array['بناء','ترميم','توسعة'],
   'Maçon expérimenté à Blida. Gros œuvre, rénovation complète, extensions de maisons. Travail garanti.',
   'بنّاء ذو خبرة في البليدة. أشغال كبرى، ترميم كامل، توسعة المنازل. عمل مضمون.'),
  ('00000000-0000-0000-0000-000000000006','Nassim Khelifi','peinture','alger',4.9,88,10,false,
   'Peintre en bâtiment','دهّان',
   array['Intérieur','Décoration','Enduits'], array['داخلي','ديكور','تلبيس'],
   'Peintre décorateur à Alger. Peinture intérieure, effets décoratifs, enduits modernes.',
   'دهّان وديكور في الجزائر العاصمة. دهن داخلي، لمسات ديكور، تلبيسات عصرية.'),
  ('00000000-0000-0000-0000-000000000007','Lydia Ait Ahmed','cours','tizi-ouzou',5.0,64,6,true,
   'Professeure de mathématiques','أستاذة رياضيات',
   array['BAC','BEM','En ligne'], array['بكالوريا','شهادة التعليم المتوسط','عن بعد'],
   'Professeure de maths diplômée. Préparation BAC et BEM, cours à domicile ou en ligne. Pédagogie adaptée à chaque élève.',
   'أستاذة رياضيات متخرجة. تحضير البكالوريا وشهادة التعليم المتوسط، دروس في المنزل أو عن بعد.'),
  ('00000000-0000-0000-0000-000000000008','Mohamed Saidi','mecanique','oran',4.6,112,14,true,
   'Mécanicien auto','ميكانيكي سيارات',
   array['Diagnostic','Vidange','Embrayage'], array['تشخيص','تغيير الزيت','القابض'],
   'Mécanicien toutes marques à Oran. Diagnostic électronique, entretien, grosses réparations. Déplacement possible.',
   'ميكانيكي لجميع العلامات في وهران. تشخيص إلكتروني، صيانة، إصلاحات كبرى. إمكانية التنقل.'),
  ('00000000-0000-0000-0000-000000000009','Walid Benmoussa','menuiserie','setif',4.8,71,11,false,
   'Menuisier','نجّار',
   array['Cuisines','Placards','Sur mesure'], array['مطابخ','خزائن','حسب الطلب'],
   'Menuisier ébéniste à Sétif. Cuisines équipées, placards et meubles sur mesure en bois massif ou MDF.',
   'نجّار في سطيف. مطابخ مجهزة، خزائن وأثاث حسب الطلب من الخشب الصلب أو MDF.')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Reviews (demo data)
-- ---------------------------------------------------------------------------
insert into public.reviews (provider_id, author_name, rating, body_fr, body_ar) values
  ('00000000-0000-0000-0000-000000000001','Samir L.',5,'Intervention rapide et travail propre. Je recommande vivement.','تدخل سريع وعمل نظيف. أنصح به بشدة.'),
  ('00000000-0000-0000-0000-000000000001','Nadia K.',5,'Très professionnel, prix honnête. Merci !','محترف جدًا وسعر معقول. شكرًا!'),
  ('00000000-0000-0000-0000-000000000002','Amine B.',5,'Travail soigné et explications claires.','عمل متقن وشروحات واضحة.'),
  ('00000000-0000-0000-0000-000000000002','Houda M.',4,'Bon électricien, ponctuel.','كهربائي جيد ودقيق في المواعيد.'),
  ('00000000-0000-0000-0000-000000000003','Yasmine D.',5,'Appartement impeccable, équipe sérieuse.','شقة نظيفة تمامًا وفريق جاد.'),
  ('00000000-0000-0000-0000-000000000003','Fares T.',5,'Toujours ponctuelle et efficace.','دائمًا في الموعد وفعّالة.'),
  ('00000000-0000-0000-0000-000000000004','Walid C.',5,'Clim installée en une matinée, nickel.','تم تركيب المكيف في صباح واحد، ممتاز.'),
  ('00000000-0000-0000-0000-000000000004','Selma R.',4,'Bon service, je rappellerai.','خدمة جيدة، سأتصل به مجددًا.'),
  ('00000000-0000-0000-0000-000000000005','Omar Z.',5,'Rénovation de notre maison réussie, équipe sérieuse.','ترميم منزلنا كان ناجحًا وفريق جاد.'),
  ('00000000-0000-0000-0000-000000000005','Khaled B.',4,'Bon rapport qualité/prix.','جودة جيدة مقابل السعر.'),
  ('00000000-0000-0000-0000-000000000006','Lina A.',5,'Salon magnifique, finitions parfaites.','صالون رائع ولمسات نهائية مثالية.'),
  ('00000000-0000-0000-0000-000000000006','Riad H.',5,'Propre, rapide, soigné.','نظيف وسريع ومتقن.'),
  ('00000000-0000-0000-0000-000000000007','Karima S.',5,'Mon fils a eu 16 au BAC grâce à elle !','ابني تحصل على 16 في البكالوريا بفضلها!'),
  ('00000000-0000-0000-0000-000000000007','Mourad T.',5,'Excellente pédagogue, très patiente.','بيداغوجية ممتازة وصبورة جدًا.'),
  ('00000000-0000-0000-0000-000000000008','Bilal F.',5,'A trouvé la panne que personne ne trouvait.','وجد العطل الذي لم يجده أحد.'),
  ('00000000-0000-0000-0000-000000000008','Sara M.',4,'Honnête sur les prix, c''est rare.','صادق في الأسعار، وهذا نادر.'),
  ('00000000-0000-0000-0000-000000000009','Hicham G.',5,'Cuisine magnifique, exactement comme prévu.','مطبخ رائع، تمامًا كما هو متفق عليه.'),
  ('00000000-0000-0000-0000-000000000009','Meriem L.',4,'Beau travail, léger retard de livraison.','عمل جميل مع تأخير بسيط في التسليم.');

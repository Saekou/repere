// Chaque entrée : français, anglais, espagnol, arabe.
const LANG = { fr: 'Français', en: 'English', es: 'Español', ar: 'العربية' };
const T = {
  search: ['Rechercher', 'Search', 'Buscar', 'بحث'], map: ['Carte', 'Map', 'Mapa', 'الخريطة'], mine: ['Mes lieux', 'My places', 'Mis lugares', 'أماكني'], profile: ['Profil', 'Profile', 'Perfil', 'الملف'],
  resto: ['Restaurants', 'Restaurants', 'Restaurantes', 'مطاعم'], cafe: ['Cafés', 'Cafés', 'Cafés', 'مقاهي'], shop: ['Magasins', 'Shops', 'Tiendas', 'متاجر'], market: ['Courses', 'Groceries', 'Súper', 'بقالة'], activity: ['Activités', 'Activities', 'Actividades', 'أنشطة'], nature: ['Nature', 'Nature', 'Naturaleza', 'طبيعة'], other: ['Autre', 'Other', 'Otro', 'أخرى'],
  nearby: ['À proximité', 'Nearby', 'Cerca', 'بالقرب منك'], manual: ['Ajouter moi-même', 'Add it myself', 'Añadirlo yo', 'أضفه بنفسي'], none: ['Aucun résultat', 'No results', 'Sin resultados', 'لا نتائج'], loading: ['Chargement…', 'Loading…', 'Cargando…', 'جار التحميل…'],
  name: ['Nom', 'Name', 'Nombre', 'الاسم'], address: ['Adresse', 'Address', 'Dirección', 'العنوان'], category: ['Catégorie', 'Category', 'Categoría', 'الفئة'], rating: ['Ma note', 'My rating', 'Mi nota', 'تقييمي'], note: ['Commentaire', 'Comment', 'Comentario', 'تعليق'], media: ['Photo ou vidéo', 'Photo or video', 'Foto o vídeo', 'صورة أو فيديو'], pick: ['Choisir un fichier', 'Choose a file', 'Elegir un archivo', 'اختر ملفًا'],
  public: ['Public (visible par tous)', 'Public (visible to everyone)', 'Público (visible para todos)', 'عام (مرئي للجميع)'],
  save: ['Enregistrer', 'Save', 'Guardar', 'حفظ'], edit: ['Modifier', 'Edit', 'Editar', 'تعديل'], remove: ['Supprimer', 'Delete', 'Eliminar', 'حذف'], add: ['Ajouter à mes lieux', 'Add to my places', 'Añadir a mis lugares', 'أضف إلى أماكني'], route: ['Itinéraire', 'Directions', 'Cómo llegar', 'الاتجاهات'], report: ['Signaler', 'Report', 'Denunciar', 'إبلاغ'], reported: ['Signalement envoyé', 'Report sent', 'Denuncia enviada', 'تم الإبلاغ'],
  settings: ['Réglages', 'Settings', 'Ajustes', 'الإعدادات'], theme: ['Apparence', 'Appearance', 'Apariencia', 'المظهر'], auto: ['Automatique', 'Automatic', 'Automático', 'تلقائي'], light: ['Clair', 'Light', 'Claro', 'فاتح'], dark: ['Sombre', 'Dark', 'Oscuro', 'داكن'], language: ['Langue', 'Language', 'Idioma', 'اللغة'],
  welcome: ['Gardez vos lieux préférés', 'Keep your favourite places', 'Guarda tus lugares favoritos', 'احفظ أماكنك المفضلة'], with: ['Continuer avec', 'Continue with', 'Continuar con', 'المتابعة عبر'], email: ['E-mail', 'Email', 'Correo', 'البريد الإلكتروني'], password: ['Mot de passe (8 caractères min.)', 'Password (8 characters min.)', 'Contraseña (mín. 8)', 'كلمة المرور (8 أحرف على الأقل)'],
  login: ['Se connecter', 'Log in', 'Iniciar sesión', 'تسجيل الدخول'], signup: ['Créer un compte', 'Sign up', 'Crear cuenta', 'إنشاء حساب'], guest: ['Continuer sans connexion', 'Continue without account', 'Continuar sin cuenta', 'المتابعة بدون حساب'], forgot: ['Mot de passe oublié ?', 'Forgot password?', '¿Olvidaste la contraseña?', 'نسيت كلمة المرور؟'],
  checkMail: ['Vérifiez vos e-mails pour continuer.', 'Check your email to continue.', 'Revisa tu correo para continuar.', 'تحقق من بريدك للمتابعة.'], newPassword: ['Nouveau mot de passe', 'New password', 'Nueva contraseña', 'كلمة مرور جديدة'],
  notReady: ['Les comptes ne sont pas encore activés sur cette version.', 'Accounts are not enabled in this build yet.', 'Las cuentas aún no están activadas.', 'الحسابات غير مفعلة بعد.'],
  invalid: ['Vérifiez les champs', 'Check the fields', 'Revisa los campos', 'تحقق من الحقول'], failed: ['Échec. Vérifiez votre connexion.', 'Failed. Check your connection.', 'Error. Revisa tu conexión.', 'فشل. تحقق من الاتصال.'],
  gate: ['Connectez-vous pour avoir votre profil et vos lieux.', 'Log in to get your profile and places.', 'Inicia sesión para tener tu perfil y lugares.', 'سجّل الدخول للحصول على ملفك وأماكنك.'],
  empty: ['Aucun lieu pour le moment.', 'No places yet.', 'Aún no hay lugares.', 'لا أماكن بعد.'], profiles: ['Profils', 'Profiles', 'Perfiles', 'الملفات'], placesTab: ['Lieux', 'Places', 'Lugares', 'الأماكن'], history: ['Historique', 'History', 'Historial', 'السجل'], clear: ['Effacer', 'Clear', 'Borrar', 'مسح'], suggest: ['Nouveaux membres', 'New members', 'Nuevos miembros', 'أعضاء جدد'], findProfile: ['Nom ou pseudo', 'Name or username', 'Nombre o usuario', 'الاسم أو المعرّف'],
  editProfile: ['Modifier le profil', 'Edit profile', 'Editar perfil', 'تعديل الملف'], username: ['Pseudo', 'Username', 'Usuario', 'المعرّف'], bio: ['Bio', 'Bio', 'Biografía', 'نبذة'], photo: ['Changer la photo', 'Change photo', 'Cambiar foto', 'تغيير الصورة'], taken: ['Pseudo indisponible (3 à 20 : minuscules, chiffres, _)', 'Username unavailable (3-20: lowercase, digits, _)', 'Usuario no disponible (3-20: minúsculas, números, _)', 'المعرّف غير متاح'],
  logout: ['Se déconnecter', 'Log out', 'Cerrar sesión', 'تسجيل الخروج'], deleteAccount: ['Supprimer mon compte', 'Delete my account', 'Eliminar mi cuenta', 'حذف حسابي'], confirm: ['Confirmer la suppression ? C’est définitif.', 'Delete for good?', '¿Eliminar definitivamente?', 'حذف نهائي؟'],
  tooBig: ['Fichier trop lourd (50 Mo maximum).', 'File too large (50 MB max).', 'Archivo demasiado grande (máx. 50 MB).', 'الملف كبير جدًا (50 ميغابايت).'],
  offline: ['Carte indisponible : vérifiez votre connexion internet.', 'Map unavailable: check your connection.', 'Mapa no disponible: revisa tu conexión.', 'الخريطة غير متاحة: تحقق من الاتصال.'], nogps: ['Position indisponible', 'Location unavailable', 'Ubicación no disponible', 'الموقع غير متاح'],
};
const MORE = {
  hello: ['Bienvenue', 'Welcome', 'Bienvenido', 'مرحبًا'], next: ['Suivant', 'Next', 'Siguiente', 'التالي'], saving: ['Enregistrement…', 'Saving…', 'Guardando…', 'جار الحفظ…'], saved: ['Lieu enregistré', 'Place saved', 'Lugar guardado', 'تم حفظ المكان'],
  newPlace: ['Nouveau lieu', 'New place', 'Nuevo lugar', 'مكان جديد'], stepWhere: ['Quel est ce lieu ?', 'What is this place?', '¿Qué lugar es?', 'ما هذا المكان؟'], stepWhereHint: ['Son nom et son adresse.', 'Its name and address.', 'Su nombre y dirección.', 'اسمه وعنوانه.'],
  stepType: ['Quel type de lieu ?', 'What kind of place?', '¿Qué tipo de lugar?', 'ما نوع المكان؟'], stepTypeHint: ['Choisissez une catégorie.', 'Pick a category.', 'Elige una categoría.', 'اختر فئة.'],
  stepRate: ['Votre avis', 'Your opinion', 'Tu opinión', 'رأيك'], stepRateHint: ['Une note et un petit mot, si vous voulez.', 'A rating and a few words, if you like.', 'Una nota y unas palabras, si quieres.', 'تقييم وكلمة صغيرة إن أردت.'],
  stepMedia: ['Un souvenir ?', 'A memory?', '¿Un recuerdo?', 'ذكرى؟'], stepMediaHint: ['Ajoutez une photo ou une vidéo (facultatif).', 'Add a photo or video (optional).', 'Añade una foto o vídeo (opcional).', 'أضف صورة أو فيديو (اختياري).'],
  publicHint: ['Les autres membres pourront le voir.', 'Other members will be able to see it.', 'Otros miembros podrán verlo.', 'سيتمكن الأعضاء الآخرون من رؤيته.'],
  r1: ['Bof', 'Meh', 'Regular', 'عادي'], r2: ['Moyen', 'Okay', 'Normal', 'متوسط'], r3: ['Bien', 'Good', 'Bien', 'جيد'], r4: ['Très bien', 'Great', 'Muy bien', 'ممتاز'], r5: ['Exceptionnel', 'Outstanding', 'Excepcional', 'استثنائي'],
  top: ['Favoris', 'Favourites', 'Favoritos', 'المفضلة'], cats: ['Catégories', 'Categories', 'Categorías', 'الفئات'], emptyHint: ['Touchez la carte pour ajouter votre premier lieu.', 'Tap the map to add your first place.', 'Toca el mapa para añadir tu primer lugar.', 'المس الخريطة لإضافة أول مكان.'],
  mediaPick: ['Choisir une photo ou une vidéo', 'Choose a photo or video', 'Elegir una foto o vídeo', 'اختر صورة أو فيديو'], change: ['Changer', 'Change', 'Cambiar', 'تغيير'], private: ['Privé', 'Private', 'Privado', 'خاص'],
};
Object.assign(T, MORE);
Object.assign(T, { failed: ['Échec', 'Failed', 'Error', 'فشل'] });
Object.assign(T, { finder: ['Pays, ville ou adresse', 'Country, city or address', 'País, ciudad o dirección', 'دولة، مدينة أو عنوان'] });
Object.assign(T, {
  privAcc: ['Ce profil est privé', 'This profile is private', 'Este perfil es privado', 'هذا الملف خاص'], privHint: ['Seul son propriétaire peut voir ses lieux.', 'Only the owner can see these places.', 'Solo su dueño puede ver estos lugares.', 'المالك فقط يمكنه رؤية الأماكن.'],
  privSwitch: ['Profil privé', 'Private profile', 'Perfil privado', 'ملف خاص'], privSwitchHint: ['Personne d’autre ne voit vos lieux, même publics.', 'Nobody else sees your places, even public ones.', 'Nadie más ve tus lugares, ni los públicos.', 'لا أحد يرى أماكنك حتى العامة.'],
  seeMap: ['Voir sa carte', 'See their map', 'Ver su mapa', 'عرض خريطته'], mapOf: ['Carte de', 'Map of', 'Mapa de', 'خريطة'], noPublic: ['Aucun lieu public pour le moment.', 'No public places yet.', 'Aún no hay lugares públicos.', 'لا أماكن عامة بعد.'],
});
Object.assign(T, { done: ['Enregistré', 'Saved', 'Guardado', 'تم الحفظ'] });
Object.assign(T, {
  offlineBar: ['Vous êtes en mode hors connexion', 'You are offline', 'Estás sin conexión', 'أنت في وضع عدم الاتصال'],
  needOnline: ['Indisponible hors connexion', 'Unavailable offline', 'No disponible sin conexión', 'غير متاح بدون اتصال'],
  wishTab: ['Envie d’y aller', 'Want to go', 'Quiero ir', 'أرغب بالذهاب'],
  wishAdd: ['Envie d’y aller', 'Want to go', 'Quiero ir', 'أرغب بالذهاب'],
  wishOn: ['Dans mes envies', 'In my wishlist', 'En mis deseos', 'في قائمتي'],
  wasThere: ['J’y suis allé', 'I’ve been', 'Ya fui', 'زرته'],
  noWishes: ['Touchez « Envie d’y aller » sur un lieu pour le garder ici.', 'Tap “Want to go” on a place to keep it here.', 'Toca «Quiero ir» en un lugar para guardarlo aquí.', 'اضغط «أرغب بالذهاب» على مكان لحفظه هنا.'],
  stepTags: ['Des étiquettes ?', 'Any tags?', '¿Etiquetas?', 'وسوم؟'],
  stepTagsHint: ['Choisissez ou créez les vôtres.', 'Pick or create your own.', 'Elige o crea las tuyas.', 'اختر أو أنشئ وسومك.'],
  tagAdd: ['Nouvelle étiquette', 'New tag', 'Nueva etiqueta', 'وسم جديد'],
  tagList: ['romantique|pas cher|calme|familial|entre amis|vue|terrasse|végétarien|brunch|incontournable', 'romantic|cheap|quiet|family|with friends|view|terrace|vegetarian|brunch|must-see', 'romántico|barato|tranquilo|familiar|con amigos|vistas|terraza|vegetariano|brunch|imprescindible', 'رومانسي|رخيص|هادئ|عائلي|مع الأصدقاء|إطلالة|شرفة|نباتي|برانش|لا يفوت'],
  allTags: ['Tout', 'All', 'Todo', 'الكل'],
});
// Fonctionnalités 3 : français, anglais, espagnol, arabe.
Object.assign(T, {
  accent: ['Couleur d’accent', 'Accent color', 'Color de acento', 'لون التمييز'],
  mapStyle: ['Style de carte', 'Map style', 'Estilo del mapa', 'نمط الخريطة'],
  stClassic: ['Plan', 'Classic', 'Clásico', 'كلاسيكي'], stRelief: ['Relief', 'Relief', 'Relieve', 'تضاريس'], stDark: ['Sombre', 'Dark', 'Oscuro', 'داكن'], stSat: ['Satellite', 'Satellite', 'Satélite', 'قمر صناعي'],
  access: ['Accessibilité', 'Accessibility', 'Accesibilidad', 'إمكانية الوصول'], textSize: ['Taille du texte', 'Text size', 'Tamaño del texto', 'حجم النص'],
  sizeS: ['Petite', 'Small', 'Pequeño', 'صغير'], sizeM: ['Normale', 'Normal', 'Normal', 'عادي'], sizeL: ['Grande', 'Large', 'Grande', 'كبير'], sizeXL: ['Très grande', 'Extra large', 'Muy grande', 'كبير جدا'],
  calm: ['Animations réduites', 'Reduce motion', 'Menos animaciones', 'تقليل الحركة'], calmHint: ['Moins de mouvements dans l’application.', 'Fewer movements in the app.', 'Menos movimiento en la app.', 'حركة أقل في التطبيق.'],
  features: ['Fonctionnalités', 'Features', 'Funciones', 'الميزات'],
  recapOn: ['Bilan de l’année', 'Year in review', 'Resumen del año', 'حصاد السنة'], recapHint: ['Affiche vos cartes à partager dans le profil.', 'Shows shareable cards in your profile.', 'Muestra tarjetas para compartir en tu perfil.', 'يعرض بطاقات للمشاركة في ملفك.'],
  remindOn: ['Rappels de proximité', 'Nearby reminders', 'Avisos de cercanía', 'تنبيهات القرب'], remindHint: ['Une notification quand vous passez près d’un lieu de vos envies.', 'A notification when you pass near a place on your wishlist.', 'Una notificación al pasar cerca de un lugar de tus deseos.', 'إشعار عند المرور قرب مكان في قائمتك.'],
  trash: ['Corbeille', 'Trash', 'Papelera', 'سلة المحذوفات'], trashHint: ['Supprimés depuis moins de 30 jours : restaurez-les.', 'Deleted less than 30 days ago: restore them.', 'Eliminados hace menos de 30 días: restáuralos.', 'محذوفة منذ أقل من 30 يوما: يمكنك استعادتها.'],
  trashEmpty: ['La corbeille est vide.', 'The trash is empty.', 'La papelera está vacía.', 'السلة فارغة.'], restore: ['Restaurer', 'Restore', 'Restaurar', 'استعادة'], purge: ['Supprimer définitivement', 'Delete forever', 'Eliminar para siempre', 'حذف نهائي'],
  trashed: ['Déplacé dans la corbeille', 'Moved to trash', 'Movido a la papelera', 'نُقل إلى السلة'],
  draft: ['Brouillon', 'Draft', 'Borrador', 'مسودة'], saveDraft: ['Garder en brouillon', 'Keep as draft', 'Guardar borrador', 'حفظ كمسودة'], draftSaved: ['Brouillon enregistré', 'Draft saved', 'Borrador guardado', 'تم حفظ المسودة'],
  around: ['Autour de moi', 'Around me', 'Cerca de mí', 'حولي'], aroundHint: ['Vos lieux et envies, du plus proche au plus loin.', 'Your places and wishes, nearest first.', 'Tus lugares y deseos, del más cercano al más lejano.', 'أماكنك ورغباتك من الأقرب إلى الأبعد.'], aroundNone: ['Rien d’enregistré.', 'Nothing saved yet.', 'Nada guardado.', 'لا شيء محفوظ.'],
  trip: ['Voyage', 'Trip', 'Viaje', 'رحلة'], tripPlay: ['Lancer le voyage', 'Play my trip', 'Iniciar viaje', 'ابدأ الرحلة'], tripEdit: ['Ordre et dates', 'Order and dates', 'Orden y fechas', 'الترتيب والتواريخ'],
  tripHint: ['Les lieux sont reliés dans l’ordre de cette liste.', 'Places are linked in the order of this list.', 'Los lugares se unen en el orden de esta lista.', 'تُربط الأماكن بحسب ترتيب هذه القائمة.'], tripNeed: ['Il faut au moins 2 lieux.', 'You need at least 2 places.', 'Hacen falta al menos 2 lugares.', 'تحتاج مكانين على الأقل.'],
  tripDate: ['Date de visite', 'Visit date', 'Fecha de visita', 'تاريخ الزيارة'], stopTrip: ['Arrêter', 'Stop', 'Parar', 'إيقاف'], tripArea: ['Zone du voyage', 'Trip area', 'Zona del viaje', 'منطقة الرحلة'],
  dupTitle: ['Ce lieu existe déjà', 'This place already exists', 'Este lugar ya existe', 'هذا المكان موجود'], dupText: ['Fusionner avec votre lieu « {0} » ?', 'Merge with your place “{0}”?', '¿Fusionar con tu lugar «{0}»?', 'دمجه مع مكانك «{0}»؟'],
  merge: ['Fusionner', 'Merge', 'Fusionar', 'دمج'], anyway: ['Créer quand même', 'Create anyway', 'Crear igualmente', 'إنشاء على أي حال'],
  filters: ['Filtres', 'Filters', 'Filtros', 'عوامل التصفية'], minRating: ['Note minimale', 'Minimum rating', 'Nota mínima', 'أقل تقييم'], distance: ['Distance', 'Distance', 'Distancia', 'المسافة'], reset: ['Réinitialiser', 'Reset', 'Restablecer', 'إعادة ضبط'],
  badges: ['Badges', 'Badges', 'Insignias', 'الشارات'],
  bFirst: ['Premier pas', 'First step', 'Primer paso', 'الخطوة الأولى'], bTen: ['10 lieux', '10 places', '10 lugares', '10 أماكن'], bCafe: ['10 cafés', '10 cafés', '10 cafés', '10 مقاهٍ'], bResto: ['10 restaurants', '10 restaurants', '10 restaurantes', '10 مطاعم'],
  bTop: ['5 coups de cœur', '5 favourites', '5 favoritos', '5 مفضلات'], bPhoto: ['Photographe', 'Photographer', 'Fotógrafo', 'مصور'], bTags: ['Étiqueteur', 'Tagger', 'Etiquetador', 'واسم'], bWish: ['Rêveur', 'Dreamer', 'Soñador', 'حالم'],
  bFive: ['5 destinations', '5 destinations', '5 destinos', '5 وجهات'], bGlobe: ['Globe-trotter', 'Globetrotter', 'Trotamundos', 'جوّال'],
  recap: ['Bilan', 'Recap', 'Resumen', 'حصاد'], recapPlaces: ['lieux ajoutés', 'places added', 'lugares añadidos', 'أماكن أضيفت'], recapCountries: ['destinations', 'destinations', 'destinos', 'وجهات'], recapCities: ['villes', 'cities', 'ciudades', 'مدن'],
  recapFav: ['Catégorie préférée', 'Favourite category', 'Categoría favorita', 'الفئة المفضلة'], recapBest: ['Mieux noté', 'Top rated', 'Mejor valorado', 'الأعلى تقييما'], share: ['Partager', 'Share', 'Compartir', 'مشاركة'], recapEmpty: ['Ajoutez des lieux cette année pour voir votre bilan.', 'Add places this year to see your recap.', 'Añade lugares este año para ver tu resumen.', 'أضف أماكن هذا العام لرؤية الحصاد.'],
  translate: ['Traduire', 'Translate', 'Traducir', 'ترجمة'], original: ['Voir l’original', 'See original', 'Ver original', 'عرض الأصل'], transFail: ['Traduction impossible', 'Translation failed', 'No se pudo traducir', 'تعذرت الترجمة'],
  back: ['Retour', 'Back', 'Volver', 'رجوع'],
  build3d: ['3D', '3D', '3D', '3D'], notifOn: ['Rappels activés', 'Reminders on', 'Avisos activados', 'تم تفعيل التنبيهات'], notifDenied: ['Notifications refusées par le téléphone', 'Notifications refused by the phone', 'Notificaciones denegadas por el teléfono', 'رفض الهاتف الإشعارات'],
  remindBody: ['Vous êtes tout près : ', 'You are very close: ', 'Estás muy cerca: ', 'أنت قريب جدا: '], ago: ['Il y a', 'Ago', 'Hace', 'منذ'], daysLeft: ['j restants', 'd left', 'd restantes', 'يوم متبقٍ'],
});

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

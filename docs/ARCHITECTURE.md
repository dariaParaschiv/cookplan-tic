Decizii arhitecturale — CookPlan
1. Structura proiectului (Monorepo api/ + web/)
Ce s-a ales: Backend-ul (api/) și frontend-ul (web/) stau în același repository GitHub, în directoare separate.
De ce: Permite urmărirea clară a etapelor de dezvoltare într-un singur istoric Git și simplifică rularea locală.
Alternative: Două repository-uri separate (ar fi fragmentat istoricul și documentația).
2. Arhitectura comunicării (Frontend → API Express → Firestore)
Ce s-a ales: Frontend-ul Vue 3 comunică exclusiv cu API-ul Express prin rute REST (/api/...), folosind proxy-ul Vite în dezvoltare. Doar API-ul accesează Cloud Firestore, prin Firebase Admin SDK.
De ce: Cheia contului de serviciu și regulile de validare/autorizare rămân pe server. Regulile Firestore pot rămâne în production mode (blocând accesul direct din browser).
Alternative: Citire directă din Firestore în frontend cu Firebase Client SDK (necesită reguli Firestore complexe și logică duplicată).
3. Modelarea datelor în Cloud Firestore (NoSQL, denormalizare)
Ce s-a ales: Două colecții principale — categories (name, description, icon) și recipes (title, prepMinutes, difficulty, servings, category: { id, name }, nutrition: { calories, costLei }, ingredients, steps, likesCount, createdBy).
De ce: Pagina unei rețete se încarcă dintr-o singură citire Firestore, deoarece numele categoriei și datele nutriționale sunt incluse direct în document. La redenumirea unei categorii, API-ul actualizează rețetele asociate într-un batch. La ștergerea unei categorii care are rețete, API-ul returnează 409 Conflict pentru a evita rețete orfane.
Alternative: Model normalizat (stil SQL), cu doar categoryId în rețetă și tabele separate pentru ingrediente/nutriție (ar necesita citiri multiple pentru fiecare pagină).
4. Autentificare și securitate
Ce s-a ales: Autentificare prin JWT (JSON Web Token) + parole criptate cu bcrypt în API, protejând operațiile de scriere (POST, PUT, DELETE) printr-un middleware dedicat.
De ce: Respectă principiul stateless al API-urilor REST, nu necesită stocarea sesiunilor pe server și se integrează direct cu Pinia și navigation guards din Vue Router.
Alternative: Firebase Authentication (adaugă un SDK suplimentar pe client) sau sesiuni cu cookies (necesită stocare de stare pe server).
5. State management și validări
Ce s-a ales: Pinia pentru starea globală (utilizator autentificat, categorii, rețete) și validări duble: atât în frontend (pentru feedback rapid), cât și obligatoriu în API (sursa de adevăr, returnând coduri HTTP adecvate: 400, 401, 404, 409).
De ce: Validarea doar în frontend poate fi ocolită prin apeluri directe la API.
Alternative: State local doar în componente cu props/emit (devine greu de sincronizat între pagini).
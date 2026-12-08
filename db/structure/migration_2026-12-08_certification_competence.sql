-- Migration : lien de certification sur les compétences (comme pour les langues),
-- renseigné pour OSINT (page de vérification publique du Permis OSINT).
-- Appliquée automatiquement par ./migrate.sh (appelé par ./deploy.sh).

BEGIN;

ALTER TABLE skill ADD COLUMN IF NOT EXISTS certification_url VARCHAR(255);
UPDATE skill
   SET certification_url = 'https://permis-osint.fr/verifier/OZ-2026-K825AX'
 WHERE name = 'OSINT' AND COALESCE(certification_url, '') = '';

COMMIT;

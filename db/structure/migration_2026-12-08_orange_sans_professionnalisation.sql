-- Migration : « Professionnalisation. » retiré de l'expérience chez Orange.
-- Appliquée automatiquement par ./migrate.sh (appelé par ./deploy.sh).

BEGIN;

UPDATE experience
   SET details = regexp_replace(details, '^Professionnalisation\.\s*', '')
 WHERE company = 'Orange';

COMMIT;

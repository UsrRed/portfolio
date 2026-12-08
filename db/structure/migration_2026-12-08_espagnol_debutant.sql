-- Migration : niveau d'espagnol « Débutant » au lieu de « Des notions ».
-- Appliquée automatiquement par ./migrate.sh (appelé par ./deploy.sh).

BEGIN;

UPDATE language SET level = 'Débutant' WHERE level = 'Des notions';

COMMIT;

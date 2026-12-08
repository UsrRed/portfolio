-- Migration : « Conception de réseaux sécurisés » n'est plus réduite à Cisco Packet
-- Tracer (compétence exercée au BUT et en entreprise) : texte et image génériques.
-- Appliquée automatiquement par ./migrate.sh (appelé par ./deploy.sh).

BEGIN;

UPDATE skill
   SET image_url = '/images/reseau-securise.svg',
       details = 'Conception et mise en place de réseaux sécurisés, au BUT Réseaux et Télécommunications comme en entreprise : routeurs, switchs, pare-feu'
 WHERE name = 'Conception de réseaux sécurisés';

COMMIT;

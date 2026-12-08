-- Migration : « Conception de réseaux sécurisés » cite aussi VLAN, VPN et DMZ.
-- Appliquée automatiquement par ./migrate.sh (appelé par ./deploy.sh).

BEGIN;

UPDATE skill
   SET details = 'Conception et mise en place de réseaux sécurisés, au BUT Réseaux et Télécommunications comme en entreprise : VLAN, VPN, DMZ, pare-feu, routeurs et switchs'
 WHERE name = 'Conception de réseaux sécurisés';

COMMIT;

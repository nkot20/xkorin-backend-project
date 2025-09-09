#!/bin/bash

# Variables
KEYCLOAK_ID="7007aab3-79df-4347-bd80-fe36071f0bd3"
ORG_ID="68bfb61055907c9a04ff4679"
DB_NAME="xkorin_db"  # Remplacez par le nom de votre base de données

echo "🔗 Association de l'utilisateur Keycloak à l'organisation..."
echo "Keycloak ID: $KEYCLOAK_ID"
echo "Organization ID: $ORG_ID"
echo ""

mongosh --quiet --eval "
use $DB_NAME;

// Trouvez l'utilisateur par keycloakId
var user = db.users.findOne({keycloakId: '$KEYCLOAK_ID'});
if (!user) {
  print('❌ Utilisateur non trouvé avec keycloakId: $KEYCLOAK_ID');
  quit(1);
}

print('✅ Utilisateur trouvé:');
print('  - ID: ' + user._id);
print('  - Email: ' + user.email);
print('  - Name: ' + user.name);
print('');

// Vérifiez si l'association existe déjà
var existing = db.userorganizations.findOne({
  user_id: user._id,
  organisation_id: ObjectId('$ORG_ID')
});

if (existing) {
  print('⚠️  Association déjà existante:');
  print('  - ID: ' + existing._id);
  print('  - Role: ' + existing.role);
  print('  - Status: ' + existing.status);
} else {
  // Créez l'association
  var result = db.userorganizations.insertOne({
    user_id: user._id,
    organisation_id: ObjectId('$ORG_ID'),
    function: 'Program Creator',
    role: 'admin',
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date()
  });
  
  print('✅ Association créée avec succès:');
  print('  - Association ID: ' + result.insertedId);
  print('  - User ID: ' + user._id);
  print('  - Organization ID: $ORG_ID');
}

print('');
print('🎯 Prêt pour créer des programmes!');
"

echo ""
echo "✅ Script terminé. Vous pouvez maintenant utiliser votre cURL!"

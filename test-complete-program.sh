#!/bin/bash

# Script de test simple pour créer un programme complet
# Usage: ./test-complete-program.sh

echo "🧪 Test de création de programme complet"
echo "========================================"
echo ""

# Test 1: Vérifier que le serveur est accessible
echo "1️⃣ Test de connectivité..."
response=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:4005/xkorin/api/v1/front-office/program-setup" 2>/dev/null)

if [ "$response" = "404" ] || [ "$response" = "200" ]; then
  echo "✅ Serveur accessible (Code: $response)"
else
  echo "❌ Serveur non accessible (Code: $response)"
  echo "Vérifiez que le serveur est démarré sur le port 4005"
  exit 1
fi
echo ""

# Test 2: Créer le programme avec la route de test
echo "2️⃣ Création du programme..."
echo "Endpoint: /create-complete-program-test"
echo ""

# Données du programme (formaté pour curl)
PROGRAM_DATA='{"step1":{"name":"Programme Test","description":"Description du programme","category":"Training","aim":"Support","organizationId":"68bfb61055907c9a04ff4679","currency":"68beb7fe3f1813aee694c104","totalAmountAllocated":50000,"participantCount":100,"location":{"country":"Cameroon","region":"Centre","city":"Yaoundé"}},"step2":{"stakeholders":[{"role":"coordinator","name":"Partner Organization","email":"partner@example.com","phone":"+237123456789"}]},"step3":{"applicantType":"naturalPerson","criteria":[{"fieldName":"dateOfBirth","operator":"<=","value":"2008-01-01","description":"Age must be 16 or older"}]},"step4":{"criteria":[{"title":"Academic Performance","description":"Evaluate academic achievements","optionId":"667813eb4333d59588d42d08"}]},"step5":{"phases":[{"name":"Phase 1","description":"Initial phase","steps":[{"name":"Step 1","description":"First step","startDate":"2024-01-15","endDate":"2024-01-30","duration":15}]}]}}'

# Exécution de la requête
echo "🔧 Exécution de la requête..."
response=$(curl -s -X POST "http://localhost:4005/xkorin/api/v1/front-office/program-setup/create-complete-program-test" \
  -F "programData=$PROGRAM_DATA" \
  -F "logoProgram=@/dev/null" \
  -w "\nHTTP_CODE:%{http_code}")

# Extraction du code de statut HTTP
http_code=$(echo "$response" | grep "HTTP_CODE:" | cut -d: -f2)
response_body=$(echo "$response" | sed '/HTTP_CODE:/d')

echo "📊 Réponse du serveur:"
echo "Code HTTP: $http_code"
echo ""

if [ "$http_code" = "200" ] || [ "$http_code" = "201" ]; then
  echo "✅ Programme créé avec succès!"
  echo "📋 Réponse:"
  echo "$response_body" | jq . 2>/dev/null || echo "$response_body"
else
  echo "❌ Erreur lors de la création du programme"
  echo "📋 Réponse:"
  echo "$response_body" | jq . 2>/dev/null || echo "$response_body"
  
  # Suggestions de débogage
  echo ""
  echo "🔍 Suggestions de débogage:"
  echo "1. Vérifiez les logs du serveur"
  echo "2. Assurez-vous que les données préalables existent:"
  echo "   - Organisation: 68bfb61055907c9a04ff4679"
  echo "   - Devise: 68beb7fe3f1813aee694c104"
  echo "   - Option: 667813eb4333d59588d42d08"
  echo "3. Vérifiez l'association utilisateur-organisation"
  echo "4. Exécutez: node associate-user-org.js"
fi

echo ""
echo "========================================"
echo "🏁 Test terminé"
echo "========================================"


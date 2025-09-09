#!/bin/bash

# Script pour créer toutes les données nécessaires avant de créer un programme complet
# Usage: ./setup-complete-program-data.sh

# Configuration
BASE_URL="http://localhost:3000"
TOKEN="YOUR_JWT_TOKEN_HERE"  # Remplacez par votre token JWT

echo "🚀 Configuration des données pour la création de programme complet..."
echo "📍 Base URL: ${BASE_URL}"
echo ""

# Variables pour stocker les IDs créés
ORGANIZATION_ID=""
CURRENCY_ID=""
STANDARD_FIELD_ID=""
OPTION_ID=""
STEP_ID=""

# ========== 1. CRÉER UNE ORGANISATION ==========
echo "📋 1. Création d'une organisation..."

ORGANIZATION_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/back-office/organizations" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Innovation Hub Cameroon",
    "description": "Centre d'\''innovation technologique pour le développement entrepreneurial au Cameroun",
    "address": {
      "street": "Avenue Charles de Gaulle",
      "city": "Yaoundé",
      "state": "Centre",
      "country": "Cameroon",
      "postalCode": "1234"
    },
    "contactInfo": {
      "email": "contact@innovationhub.cm",
      "phone": "+237123456789",
      "website": "https://innovationhub.cm"
    },
    "type": "government",
    "status": "active",
    "establishedYear": 2020
  }')

echo "Organization Response: ${ORGANIZATION_RESPONSE}"

# Extraire l'ID de l'organisation (vous devrez adapter selon votre format de réponse)
ORGANIZATION_ID=$(echo $ORGANIZATION_RESPONSE | grep -o '"_id":"[^"]*' | cut -d'"' -f4)
echo "✅ Organisation créée avec ID: ${ORGANIZATION_ID}"
echo ""

# ========== 2. CRÉER UN STANDARD FIELD ==========
echo "📋 2. Création d'un standard field (Age)..."

STANDARD_FIELD_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/back-office/standard-fields" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Age",
    "description": "Age du candidat en années",
    "type": "NUMBER",
    "category": "applicant",
    "isRequired": true,
    "isActive": true,
    "validationRules": {
      "min": 0,
      "max": 120,
      "customMessage": "L'\''âge doit être compris entre 0 et 120 ans"
    }
  }')

echo "Standard Field Response: ${STANDARD_FIELD_RESPONSE}"

# Extraire l'ID du standard field
STANDARD_FIELD_ID=$(echo $STANDARD_FIELD_RESPONSE | grep -o '"_id":"[^"]*' | cut -d'"' -f4)
echo "✅ Standard Field créé avec ID: ${STANDARD_FIELD_ID}"
echo ""

# ========== 3. CRÉER UNE CURRENCY ==========
echo "📋 3. Création d'une currency (FCFA)..."

CURRENCY_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/back-office/currencies" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Franc CFA",
    "isoCode": "XAF",
    "USD_value": 0.0017,
    "USD_vale_date": "2024-01-15T00:00:00.000Z"
  }')

echo "Currency Response: ${CURRENCY_RESPONSE}"

# Extraire l'ID de la currency
CURRENCY_ID=$(echo $CURRENCY_RESPONSE | grep -o '"_id":"[^"]*' | cut -d'"' -f4)
echo "✅ Currency créée avec ID: ${CURRENCY_ID}"
echo ""

# ========== 4. CRÉER UNE OPTION D'IMPORTANCE ==========
echo "📋 4. Création d'une option d'importance..."

OPTION_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/back-office/options" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Très Important",
    "description": "Critère d'\''évaluation très important",
    "importance": "very_important",
    "weight": 4,
    "category": "evaluation"
  }')

echo "Option Response: ${OPTION_RESPONSE}"

# Extraire l'ID de l'option
OPTION_ID=$(echo $OPTION_RESPONSE | grep -o '"_id":"[^"]*' | cut -d'"' -f4)
echo "✅ Option créée avec ID: ${OPTION_ID}"
echo ""

# ========== 5. RÉCUPÉRER UN STEP ID EXISTANT ==========
echo "📋 5. Récupération des steps existants..."

STEPS_RESPONSE=$(curl -s -X GET "${BASE_URL}/api/back-office/steps" \
  -H "Authorization: Bearer ${TOKEN}")

echo "Steps disponibles: ${STEPS_RESPONSE}"

# Utiliser un step ID existant (vous devrez l'adapter selon vos données)
STEP_ID="67ee5e43c7ae04ebe100a02d"  # ID d'exemple
echo "✅ Utilisation du Step ID: ${STEP_ID}"
echo ""

# ========== 6. CRÉER LE PROGRAMME COMPLET ==========
echo "🎯 6. Création du programme complet avec les IDs générés..."

if [ -z "$ORGANIZATION_ID" ] || [ -z "$CURRENCY_ID" ] || [ -z "$STANDARD_FIELD_ID" ] || [ -z "$OPTION_ID" ]; then
    echo "❌ Erreur: Certains IDs n'ont pas pu être récupérés. Veuillez vérifier les réponses ci-dessus."
    echo "Organization ID: ${ORGANIZATION_ID}"
    echo "Currency ID: ${CURRENCY_ID}"
    echo "Standard Field ID: ${STANDARD_FIELD_ID}"
    echo "Option ID: ${OPTION_ID}"
    exit 1
fi

# Créer le programme complet
PROGRAM_RESPONSE=$(curl -s -X POST "${BASE_URL}/api/program-setup/create-complete-program" \
  -H "Authorization: Bearer ${TOKEN}" \
  -F "programData={
    \"organizationId\": \"${ORGANIZATION_ID}\",
    \"step1\": {
      \"name\": \"Programme Innovation 2024\",
      \"acronym\": \"INNOV2024\",
      \"category\": \"Financing\",
      \"description\": \"Programme de financement pour l'innovation technologique\",
      \"generalObjective\": \"Soutenir l'innovation technologique au Cameroun\",
      \"specificObjectives\": [\"Financer 50 projets innovants\", \"Former 200 entrepreneurs\"],
      \"totalAmountAllocated\": 1000000,
      \"currency\": \"${CURRENCY_ID}\",
      \"participantCount\": 50,
      \"aim\": \"FINANCING\",
      \"locations\": [\"Yaoundé\", \"Douala\"]
    },
    \"step2\": {
      \"stakeholders\": [
        {
          \"email\": \"coordinator@innovationhub.cm\",
          \"firstName\": \"Jean-Baptiste\",
          \"lastName\": \"Mbarga\",
          \"role\": \"coordinator\",
          \"function\": \"Program Manager\"
        }
      ]
    },
    \"step3\": {
      \"applicantType\": \"naturalPerson\",
      \"criteria\": [
        {
          \"entity\": \"applicant\",
          \"standardFieldId\": \"${STANDARD_FIELD_ID}\",
          \"condition\": \"greater_than_or_equal_to\",
          \"value\": 18,
          \"name\": \"Age minimum\",
          \"description\": \"L'âge du candidat doit être supérieur ou égal à 18 ans\"
        }
      ]
    },
    \"step4\": {
      \"criteria\": [
        {
          \"title\": \"Innovation potentielle du projet\",
          \"optionId\": \"${OPTION_ID}\",
          \"description\": \"Évaluation du potentiel d'innovation et de disruption technologique\"
        }
      ]
    },
    \"step5\": {
      \"startDate\": \"2024-03-01T00:00:00.000Z\",
      \"programSteps\": [
        {
          \"stepId\": \"${STEP_ID}\",
          \"startDate\": \"2024-03-01T00:00:00.000Z\",
          \"endDate\": \"2024-04-01T23:59:59.000Z\",
          \"status\": \"pending\"
        }
      ]
    }
  }"')

echo ""
echo "🎉 PROGRAMME CRÉÉ AVEC SUCCÈS!"
echo "Program Response: ${PROGRAM_RESPONSE}"
echo ""

# ========== RÉSUMÉ ==========
echo "📊 RÉSUMÉ DES IDS CRÉÉS:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Organization ID: ${ORGANIZATION_ID}"
echo "Currency ID: ${CURRENCY_ID}"  
echo "Standard Field ID: ${STANDARD_FIELD_ID}"
echo "Option ID: ${OPTION_ID}"
echo "Step ID: ${STEP_ID}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "💡 Ces IDs peuvent maintenant être utilisés pour créer d'autres programmes!"
echo ""
echo "⚠️  N'oubliez pas de:"
echo "   1. Remplacer YOUR_JWT_TOKEN_HERE par votre vrai token"
echo "   2. Vérifier que toutes les routes back-office existent"
echo "   3. Adapter les formats de réponse selon votre API"

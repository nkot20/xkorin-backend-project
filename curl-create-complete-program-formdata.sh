#!/bin/bash

# Script pour créer un programme complet avec FormData
# Usage: ./curl-create-complete-program-formdata.sh [logo_path]

# Configuration
BASE_URL="http://localhost:3000"
TOKEN="YOUR_JWT_TOKEN_HERE"  # Remplacez par votre token JWT
LOGO_PATH="${1:-}"  # Chemin vers le logo (optionnel)

# Données du programme (JSON)
PROGRAM_DATA='{
  "step1": {
    "name": "Programme Innovation 2024",
    "acronym": "INNOV2024",
    "category": "Financing",
    "description": "Programme de financement pour l'\''innovation technologique au Cameroun",
    "generalObjective": "Soutenir l'\''innovation technologique et l'\''entrepreneuriat au Cameroun",
    "specificObjectives": [
      "Financer 50 projets innovants dans les secteurs prioritaires",
      "Former 200 entrepreneurs aux nouvelles technologies",
      "Créer un écosystème d'\''innovation durable",
      "Développer les partenariats public-privé"
    ],
    "totalAmountAllocated": 2500000,
    "currency": "FCFA",
    "participantCount": 100,
    "aim": "FINANCING",
    "locations": ["Yaoundé", "Douala", "Bafoussam", "Garoua"]
  },
  "step2": {
    "stakeholders": [
      {
        "email": "coordinator@innovation.cm",
        "firstName": "Jean-Baptiste",
        "lastName": "Mbarga",
        "role": "coordinator",
        "function": "Program Manager"
      },
      {
        "email": "evaluator1@innovation.cm",
        "firstName": "Marie-Claire",
        "lastName": "Fotso",
        "role": "evaluator",
        "function": "Senior Technical Evaluator"
      },
      {
        "email": "evaluator2@innovation.cm",
        "firstName": "Paul",
        "lastName": "Nguyen",
        "role": "evaluator",
        "function": "Financial Evaluator"
      },
      {
        "email": "admin@innovation.cm",
        "firstName": "Diane",
        "lastName": "Kouam",
        "role": "admin",
        "function": "Program Administrator"
      }
    ]
  },
  "step3": {
    "applicantType": "naturalPerson",
    "criteria": [
      {
        "entity": "applicant",
        "standardFieldId": "60f7b1b9e1b9c123456789ae",
        "condition": "greater_than_or_equal_to",
        "value": 21,
        "name": "Age minimum",
        "description": "Le candidat doit être âgé d'\''au moins 21 ans"
      },
      {
        "entity": "applicant", 
        "standardFieldId": "60f7b1b9e1b9c123456789af",
        "condition": "equals",
        "value": "Cameroon",
        "name": "Nationalité camerounaise",
        "description": "Le candidat doit être de nationalité camerounaise ou résider au Cameroun depuis au moins 2 ans"
      },
      {
        "entity": "project",
        "standardFieldId": "60f7b1b9e1b9c123456789b0",
        "condition": "greater_than",
        "value": 100000,
        "name": "Budget minimum du projet",
        "description": "Le budget total du projet doit être supérieur à 100 000 FCFA"
      }
    ]
  },
  "step4": {
    "criteria": [
      {
        "title": "Potentiel d'\''innovation technologique",
        "optionId": "60f7b1b9e1b9c123456789b1",
        "description": "Évaluation du caractère innovant de la solution technologique proposée et de son potentiel de disruption du marché"
      },
      {
        "title": "Viabilité économique et financière",
        "optionId": "60f7b1b9e1b9c123456789b2", 
        "description": "Analyse de la solidité du modèle économique, des projections financières et de la capacité de génération de revenus"
      },
      {
        "title": "Impact social et environnemental",
        "optionId": "60f7b1b9e1b9c123456789b3",
        "description": "Évaluation de l'\''impact positif du projet sur la société camerounaise et l'\''environnement"
      },
      {
        "title": "Compétences et expérience de l'\''équipe",
        "optionId": "60f7b1b9e1b9c123456789b4",
        "description": "Évaluation des compétences techniques, managériales et sectorielles de l'\''équipe projet"
      },
      {
        "title": "Scalabilité et potentiel de croissance",
        "optionId": "60f7b1b9e1b9c123456789b5",
        "description": "Capacité du projet à être répliqué et à croître sur le marché régional et international"
      }
    ]
  },
  "step5": {
    "startDate": "2024-03-01T00:00:00.000Z",
    "programSteps": [
      {
        "stepId": "67ee5e43c7ae04ebe100a02d",
        "startDate": "2024-03-01T00:00:00.000Z",
        "endDate": "2024-04-15T23:59:59.000Z",
        "status": "pending"
      },
      {
        "stepId": "67ee5e55c7ae04ebe100a02e",
        "startDate": "2024-04-16T00:00:00.000Z",
        "endDate": "2024-05-15T23:59:59.000Z",
        "status": "pending"
      },
      {
        "stepId": "67ee5e91c7ae04ebe100a031",
        "startDate": "2024-05-16T00:00:00.000Z",
        "endDate": "2024-06-15T23:59:59.000Z",
        "status": "pending"
      },
      {
        "stepId": "67e209fafcaf986a824946ba",
        "startDate": "2024-06-16T00:00:00.000Z",
        "endDate": "2024-08-15T23:59:59.000Z",
        "status": "pending"
      },
      {
        "stepId": "67ee5f0cc7ae04ebe100a036",
        "startDate": "2024-08-16T00:00:00.000Z",
        "endDate": "2024-09-30T23:59:59.000Z",
        "status": "pending"
      },
      {
        "stepId": "67ee5fa2c7ae04ebe100a037",
        "startDate": "2024-10-01T00:00:00.000Z",
        "endDate": "2024-10-31T23:59:59.000Z",
        "status": "pending"
      }
    ]
  }
}'

echo "🚀 Création d'un programme complet avec FormData..."
echo "📍 URL: ${BASE_URL}/api/program-setup/create-complete-program"

# Construction de la commande curl
CURL_CMD="curl -X POST \"${BASE_URL}/api/program-setup/create-complete-program\" \
  -H \"Authorization: Bearer ${TOKEN}\" \
  -F \"programData=${PROGRAM_DATA}\""

# Ajout du logo si fourni
if [ ! -z "$LOGO_PATH" ] && [ -f "$LOGO_PATH" ]; then
    echo "📁 Logo trouvé: ${LOGO_PATH}"
    CURL_CMD="${CURL_CMD} -F \"logoProgram=@${LOGO_PATH}\""
else
    echo "📁 Aucun logo fourni ou fichier introuvable"
fi

echo ""
echo "🔥 Exécution de la requête..."
echo ""

# Exécution de la commande
eval $CURL_CMD

echo ""
echo ""
echo "✅ Requête terminée!"
echo ""
echo "💡 Usage:"
echo "   ./curl-create-complete-program-formdata.sh                    # Sans logo"
echo "   ./curl-create-complete-program-formdata.sh /path/to/logo.png  # Avec logo"
echo ""
echo "⚠️  N'oubliez pas de:"
echo "   1. Remplacer YOUR_JWT_TOKEN_HERE par votre vrai token"
echo "   2. Adapter les IDs (stepId, standardFieldId, optionId) selon votre BDD"
echo "   3. Vérifier que le serveur est démarré sur localhost:3000"

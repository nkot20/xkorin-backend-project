#!/bin/bash

# Script pour créer un programme complet via l'API XKorin
# Usage: ./curl-create-complete-program.sh [test|prod]

MODE=${1:-test}
BASE_URL="http://localhost:4005/xkorin/api/v1/front-office/program-setup"

echo "🚀 Création d'un programme complet via l'API XKorin"
echo "Mode: $MODE"
echo ""

# Données du programme
PROGRAM_DATA='{
  "step1": {
    "name": "Programme Test",
    "description": "Description du programme de test",
    "category": "Training",
    "aim": "Support",
    "organizationId": "68bfb61055907c9a04ff4679",
    "currency": "68beb7fe3f1813aee694c104",
    "totalAmountAllocated": 50000,
    "participantCount": 100,
    "location": {
      "country": "Cameroon",
      "region": "Centre",
      "city": "Yaoundé"
    }
  },
  "step2": {
    "stakeholders": [
      {
        "role": "coordinator",
        "name": "Partner Organization",
        "email": "partner@example.com",
        "phone": "+237123456789"
      }
    ]
  },
  "step3": {
    "applicantType": "naturalPerson",
    "criteria": [
      {
        "fieldName": "dateOfBirth",
        "operator": "<=",
        "value": "2008-01-01",
        "description": "Age must be 16 or older"
      }
    ]
  },
  "step4": {
    "criteria": [
      {
        "title": "Academic Performance",
        "description": "Evaluate academic achievements",
        "optionId": "667813eb4333d59588d42d08"
      }
    ]
  },
  "step5": {
    "phases": [
      {
        "name": "Phase 1",
        "description": "Initial phase",
        "steps": [
          {
            "name": "Step 1",
            "description": "First step",
            "startDate": "2024-01-15",
            "endDate": "2024-01-30",
            "duration": 15
          }
        ]
      }
    ]
  }
}'

# Fonction pour créer le programme
create_program() {
  local endpoint=$1
  local auth_header=$2
  
  echo "📝 Création du programme..."
  echo "Endpoint: $endpoint"
  echo ""
  
  if [ "$MODE" = "prod" ] && [ -z "$auth_header" ]; then
    echo "❌ Mode production nécessite un token d'authentification"
    echo "Usage: ./curl-create-complete-program.sh prod 'Bearer YOUR_TOKEN'"
    exit 1
  fi
  
  # Construction de la commande curl
  local curl_cmd="curl -X POST $endpoint"
  
  if [ -n "$auth_header" ]; then
    curl_cmd="$curl_cmd -H \"Authorization: $auth_header\""
  fi
  
  curl_cmd="$curl_cmd -F \"programData=$PROGRAM_DATA\""
  curl_cmd="$curl_cmd -F \"logoProgram=@/dev/null\""
  curl_cmd="$curl_cmd -w \"\n\nStatus: %{http_code}\nTime: %{time_total}s\n\""
  
  echo "🔧 Commande exécutée:"
  echo "$curl_cmd"
  echo ""
  
  # Exécution de la commande
  eval $curl_cmd
}

# Fonction pour tester la connectivité
test_connectivity() {
  echo "🔍 Test de connectivité..."
  
  local response=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL" 2>/dev/null)
  
  if [ "$response" = "404" ] || [ "$response" = "200" ]; then
    echo "✅ Serveur accessible"
  else
    echo "❌ Serveur non accessible (Code: $response)"
    echo "Vérifiez que le serveur est démarré sur le port 4005"
    exit 1
  fi
  echo ""
}

# Fonction pour afficher les informations de débogage
show_debug_info() {
  echo "🔧 Informations de débogage:"
  echo "  - Base URL: $BASE_URL"
  echo "  - Mode: $MODE"
  echo "  - User ID: 679917d59a6df9f8e491f65c"
  echo "  - Organization ID: 68bfb61055907c9a04ff4679"
  echo "  - Currency ID: 68beb7fe3f1813aee694c104"
  echo "  - Option ID: 667813eb4333d59588d42d08"
  echo ""
}

# Fonction pour afficher l'aide
show_help() {
  echo "Usage: $0 [MODE] [TOKEN]"
  echo ""
  echo "Modes:"
  echo "  test    - Mode test sans authentification (défaut)"
  echo "  prod    - Mode production avec authentification"
  echo ""
  echo "Exemples:"
  echo "  $0 test"
  echo "  $0 prod 'Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...'"
  echo ""
  echo "Prérequis:"
  echo "  - Serveur XKorin démarré sur le port 4005"
  echo "  - Données préalables dans la base de données"
  echo "  - Association utilisateur-organisation créée"
  echo ""
}

# Gestion des arguments
case "$1" in
  -h|--help)
    show_help
    exit 0
    ;;
  prod)
    if [ -z "$2" ]; then
      echo "❌ Mode production nécessite un token d'authentification"
      echo "Usage: $0 prod 'Bearer YOUR_TOKEN'"
      exit 1
    fi
    TOKEN="$2"
    ENDPOINT="$BASE_URL/create-complete-program"
    ;;
  test|"")
    TOKEN=""
    ENDPOINT="$BASE_URL/create-complete-program-test"
    ;;
  *)
    echo "❌ Mode invalide: $1"
    echo "Utilisez 'test' ou 'prod'"
    exit 1
    ;;
esac

# Exécution principale
echo "=========================================="
echo "🚀 CRÉATION DE PROGRAMME XKORIN"
echo "=========================================="
echo ""

show_debug_info
test_connectivity

echo "📋 Données du programme:"
echo "$PROGRAM_DATA" | jq . 2>/dev/null || echo "$PROGRAM_DATA"
echo ""

create_program "$ENDPOINT" "$TOKEN"

echo ""
echo "=========================================="
echo "✅ Script terminé"
echo "=========================================="